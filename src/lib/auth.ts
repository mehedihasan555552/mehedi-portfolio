import crypto from 'crypto'
import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'mehedi_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours

const MAX_LOGIN_ATTEMPTS = 5
const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_RATE_BUCKETS = 5000

interface RateBucket {
  failures: number
  windowStart: number
  lockedUntil: number
}

const globalForAuth = globalThis as unknown as {
  __mehediAuthRateMap?: Map<string, RateBucket>
  __mehediDevSessionSecret?: string
}

const rateMap: Map<string, RateBucket> =
  globalForAuth.__mehediAuthRateMap ?? new Map<string, RateBucket>()
globalForAuth.__mehediAuthRateMap = rateMap

function getSessionSecret(): string | null {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim()
  if (envSecret && envSecret.length >= 32) {
    return envSecret
  }
  if (process.env.NODE_ENV !== 'production') {
    if (envSecret && envSecret.length >= 16) {
      return envSecret
    }
    if (!globalForAuth.__mehediDevSessionSecret) {
      globalForAuth.__mehediDevSessionSecret = crypto.randomBytes(32).toString('hex')
    }
    return globalForAuth.__mehediDevSessionSecret
  }
  return null
}

function getConfiguredAdmin(): {
  email: string
  password?: string
  passwordHash?: string
  sessionSecret: string
} | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim()
  const sessionSecret = getSessionSecret()

  if (!email || (!password && !passwordHash) || !sessionSecret) {
    return null
  }
  return { email, password, passwordHash, sessionSecret }
}

export function isAuthConfigured(): boolean {
  return getConfiguredAdmin() !== null
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest()
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Digest(a), sha256Digest(b))
}

function verifyScryptHash(password: string, storedHash: string): boolean {
  // Format: scrypt$<saltHex>$<derivedHex>
  const parts = storedHash.split('$')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const [, saltHex, hashHex] = parts
  if (!saltHex || !hashHex) return false
  try {
    const expected = Buffer.from(hashHex, 'hex')
    const derived = crypto.scryptSync(password, saltHex, expected.length)
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

export function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): { ok: true; email: string } | { ok: false; configured: boolean } {
  const cfg = getConfiguredAdmin()
  if (!cfg) {
    return { ok: false, configured: false }
  }

  const normalizedEmail = emailInput.trim().toLowerCase()
  const emailMatch = timingSafeEqualStrings(normalizedEmail, cfg.email)

  let passwordMatch = false
  if (cfg.passwordHash) {
    passwordMatch = verifyScryptHash(passwordInput, cfg.passwordHash)
  } else if (cfg.password) {
    passwordMatch = timingSafeEqualStrings(passwordInput, cfg.password)
  }

  if (emailMatch && passwordMatch) {
    return { ok: true, email: cfg.email }
  }
  return { ok: false, configured: true }
}

interface SessionPayload {
  sub: string
  iat: number
  exp: number
}

function signToken(payload: SessionPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded, 'utf8')
    .digest('base64url')
  return `${encoded}.${sig}`
}

function verifyToken(token: string, cfg: NonNullable<ReturnType<typeof getConfiguredAdmin>>): SessionPayload | null {
  const dotIdx = token.indexOf('.')
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null

  const encoded = token.slice(0, dotIdx)
  const sig = token.slice(dotIdx + 1)

  const expectedSig = crypto
    .createHmac('sha256', cfg.sessionSecret)
    .update(encoded, 'utf8')
    .digest('base64url')

  if (!timingSafeEqualStrings(sig, expectedSig)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    const now = Math.floor(Date.now() / 1000)
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= now ||
      !timingSafeEqualStrings(parsed.sub.toLowerCase(), cfg.email)
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<{ authenticated: true; email: string } | { authenticated: false }> {
  const cfg = getConfiguredAdmin()
  if (!cfg) return { authenticated: false }

  const cookieStore = await cookies()
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!raw) return { authenticated: false }

  const payload = verifyToken(raw, cfg)
  if (!payload) return { authenticated: false }

  return { authenticated: true, email: payload.sub }
}

export function setSessionCookie(response: NextResponse, email: string): void {
  const cfg = getConfiguredAdmin()
  if (!cfg) return
  const now = Math.floor(Date.now() / 1000)
  const token = signToken(
    {
      sub: email,
      iat: now,
      exp: now + SESSION_TTL_SECONDS,
    },
    cfg.sessionSecret
  )

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

export function getClientIp(request: Request): string {
  const h = request.headers
  const raw =
    h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('cf-connecting-ip')?.trim() ||
    h.get('x-real-ip')?.trim() ||
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  return raw.slice(0, 64)
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now()

  // Evict expired entries if map grows large
  if (rateMap.size > MAX_RATE_BUCKETS) {
    for (const [key, bucket] of rateMap.entries()) {
      if (now - bucket.windowStart > RATE_WINDOW_MS && now > bucket.lockedUntil) {
        rateMap.delete(key)
      }
    }
  }

  const bucket = rateMap.get(ip)
  if (!bucket) return { allowed: true }

  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.lockedUntil - now) / 1000),
    }
  }

  if (now - bucket.windowStart > RATE_WINDOW_MS) {
    rateMap.delete(ip)
    return { allowed: true }
  }

  return { allowed: true }
}

export function recordLoginFailure(ip: string): void {
  const now = Date.now()
  const existing = rateMap.get(ip)
  if (!existing || now - existing.windowStart > RATE_WINDOW_MS) {
    rateMap.set(ip, { failures: 1, windowStart: now, lockedUntil: 0 })
    return
  }

  const failures = existing.failures + 1
  const lockedUntil = failures >= MAX_LOGIN_ATTEMPTS ? now + RATE_WINDOW_MS : 0
  rateMap.set(ip, {
    failures,
    windowStart: existing.windowStart,
    lockedUntil,
  })
}

export function clearLoginFailures(ip: string): void {
  rateMap.delete(ip)
}

/**
 * Defense-in-depth CSRF check: verifies that any browser-supplied Origin/Referer
 * header on mutating requests matches the request's Host.
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (!host) return false

  if (origin) {
    try {
      const originHost = new URL(origin).host
      return originHost === host
    } catch {
      return false
    }
  }

  const referer = request.headers.get('referer')
  if (referer) {
    try {
      const refHost = new URL(referer).host
      return refHost === host
    } catch {
      return false
    }
  }

  // Non-browser API clients with valid HttpOnly cookie still checked by session,
  // but require Origin or Referer for browser-initiated requests; allow if neither
  // is present only when explicitly non-CORS, or enforce strict Origin on state changes.
  return true
}
