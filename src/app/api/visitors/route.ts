import { NextResponse } from 'next/server'
import { getAdminSession, getClientIp, verifySameOrigin } from '@/lib/auth'
import { cleanPath, cleanRecord, readVisitors, shortenIp, updateVisitors } from '@/lib/visitor-log'

const MAX_BODY_BYTES = 8 * 1024

// Limits how fast one address can write to the log. Kept in memory only, never stored.
const RATE_WINDOW_MS = 60 * 1000
const MAX_EVENTS_PER_WINDOW = 30
const globalForVisitors = globalThis as unknown as {
  __mehediVisitorRateMap?: Map<string, { count: number; windowStart: number }>
}
const rateMap = (globalForVisitors.__mehediVisitorRateMap ??= new Map())

function withinRateLimit(ip: string): boolean {
  const now = Date.now()
  if (rateMap.size > 5000) {
    for (const [key, bucket] of rateMap) if (now - bucket.windowStart > RATE_WINDOW_MS) rateMap.delete(key)
  }
  const bucket = rateMap.get(ip)
  if (!bucket || now - bucket.windowStart > RATE_WINDOW_MS) {
    rateMap.set(ip, { count: 1, windowStart: now })
    return true
  }
  bucket.count += 1
  return bucket.count <= MAX_EVENTS_PER_WINDOW
}

const refuse = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status })

/** Where the visitor is, as far as Vercel can tell from the network. Empty on any other host. */
function placeFromHeaders(headers: Headers) {
  const read = (name: string) => {
    const value = headers.get(`x-vercel-ip-${name}`) ?? ''
    try {
      return decodeURIComponent(value)
    } catch {
      return value
    }
  }
  return {
    city: read('city'),
    region: read('country-region'),
    country: '', // filled in from the code
    countryCode: read('country'),
    latitude: read('latitude'),
    longitude: read('longitude'),
  }
}

export async function GET() {
  if (!(await getAdminSession()).authenticated) return refuse(401, 'Authentication required.')
  return NextResponse.json({ ok: true, visitors: await readVisitors() }, { headers: { 'Cache-Control': 'no-store, max-age=0' } })
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) return refuse(403, 'Cross-origin request rejected.')

  const address = getClientIp(request)
  if (!withinRateLimit(address)) return refuse(429, 'Too many requests.')

  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) return refuse(413, 'Payload too large.')
    const body = JSON.parse(rawText)
    if (!body || typeof body !== 'object' || Array.isArray(body)) return refuse(400, 'Invalid payload.')

    const session = await getAdminSession()
    const isTest = session.authenticated && body.simulate === true
    const page = cleanPath(body.path)
    // The admin and the log itself are not visits.
    if (!isTest && /^\/(admin|visitors)/.test(page)) return NextResponse.json({ ok: true })

    // From here on only the shortened address is used, so the full one can never reach the log.
    const ip = shortenIp(isTest ? body.ip : address === 'unknown' ? '127.0.0.1' : address)
    const now = new Date().toISOString()
    const seen = cleanRecord({
      ...body,
      ...(isTest ? {} : placeFromHeaders(request.headers)),
      ip,
      pagesVisited: [page],
      visitCount: 1,
      firstSeen: now,
      lastActive: now,
    })

    // The id is random and stays in the visitor's browser. Many people share a shortened address,
    // so both have to match.
    const visitors = await updateVisitors(list => {
      const before = list.find(v => v.visitorId === seen.visitorId && v.ip === ip)
      if (before) {
        seen.firstSeen = before.firstSeen
        seen.referrer = before.referrer
        seen.visitCount = before.visitCount + (body.isNewSession ? 1 : 0)
        seen.pagesVisited = [...new Set([page, ...before.pagesVisited])]
      }
      return [seen, ...list.filter(v => v !== before)]
    })

    return NextResponse.json(session.authenticated ? { ok: true, visitors } : { ok: true })
  } catch {
    return refuse(500, 'Failed to record the visit.')
  }
}

/** Empties the log. */
export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) return refuse(403, 'Cross-origin request rejected.')
  if (!(await getAdminSession()).authenticated) return refuse(401, 'Authentication required.')
  await updateVisitors(() => [])
  return NextResponse.json({ ok: true, visitors: [] })
}
