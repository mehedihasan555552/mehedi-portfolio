import { NextResponse } from 'next/server'
import {
  getAdminSession,
  verifyAdminCredentials,
  setSessionCookie,
  clearSessionCookie,
  getClientIp,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginFailures,
  isAuthConfigured,
  verifySameOrigin,
} from '@/lib/auth'

export async function GET() {
  const session = await getAdminSession()
  return NextResponse.json(
    {
      ok: true,
      authenticated: session.authenticated,
      email: session.authenticated ? session.email : null,
      configured: isAuthConfigured(),
    },
    {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    }
  )
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    )
  }

  const ip = getClientIp(request)
  const limit = checkLoginRateLimit(ip)
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many login attempts. Try again in ${limit.retryAfterSeconds ?? 900} seconds.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfterSeconds ?? 900) },
      }
    )
  }

  try {
    const body = await request.json()
    const email = typeof body?.email === 'string' ? body.email : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!email.trim() || !password) {
      return NextResponse.json(
        { ok: false, error: 'Email and password are required.' },
        { status: 400 }
      )
    }

    const result = verifyAdminCredentials(email, password)
    if (!result.ok) {
      if (!result.configured) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Admin authentication is not configured on the server. Set ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and ADMIN_SESSION_SECRET.',
          },
          { status: 503 }
        )
      }
      recordLoginFailure(ip)
      return NextResponse.json(
        { ok: false, error: 'Invalid admin email or password.' },
        { status: 401 }
      )
    }

    clearLoginFailures(ip)
    const response = NextResponse.json({
      ok: true,
      authenticated: true,
      email: result.email,
    })
    setSessionCookie(response, result.email)
    return response
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request payload.' },
      { status: 400 }
    )
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    )
  }
  const response = NextResponse.json({ ok: true, authenticated: false })
  clearSessionCookie(response)
  return response
}
