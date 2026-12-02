import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { getAdminSession, getClientIp, verifySameOrigin } from '@/lib/auth'

export interface VisitorRecord {
  visitorId: string
  ip: string
  city: string
  region: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  timezone: string
  isp: string
  deviceType: 'Desktop' | 'Mobile' | 'Tablet'
  os: string
  browser: string
  screen: string
  language?: string
  referrer: string
  pagesVisited: string[]
  visitCount: number
  firstSeen: string
  lastActive: string
}

const LOCAL_VISITORS_PATH = path.join(
  /*turbopackIgnore: true*/ process.cwd(),
  'src',
  'data',
  'visitors-db.json'
)
const TMP_VISITORS_PATH = '/tmp/mehedi-visitors-db.json'
const MAX_VISITOR_BODY_BYTES = 8 * 1024

// Simple per-IP rate limiter for public telemetry ingestion
const VISITOR_RATE_WINDOW_MS = 60 * 1000
const MAX_EVENTS_PER_MIN = 30
const globalForVisitors = globalThis as unknown as {
  __mehediVisitorRateMap?: Map<string, { count: number; windowStart: number }>
}
const visitorRateMap =
  globalForVisitors.__mehediVisitorRateMap ??
  new Map<string, { count: number; windowStart: number }>()
globalForVisitors.__mehediVisitorRateMap = visitorRateMap

function allowVisitorTelemetry(ip: string): boolean {
  const now = Date.now()
  if (visitorRateMap.size > 5000) {
    for (const [k, v] of visitorRateMap.entries()) {
      if (now - v.windowStart > VISITOR_RATE_WINDOW_MS) visitorRateMap.delete(k)
    }
  }
  const bucket = visitorRateMap.get(ip)
  if (!bucket || now - bucket.windowStart > VISITOR_RATE_WINDOW_MS) {
    visitorRateMap.set(ip, { count: 1, windowStart: now })
    return true
  }
  if (bucket.count >= MAX_EVENTS_PER_MIN) {
    return false
  }
  bucket.count += 1
  return true
}

function cleanText(val: unknown, fallback: string, maxLen = 100): string {
  if (typeof val !== 'string') return fallback
  const cleaned = val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen)
  return cleaned || fallback
}

function cleanPath(val: unknown): string {
  if (typeof val !== 'string') return '/'
  const cleaned = val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 160)
  if (!cleaned.startsWith('/') || cleaned.startsWith('//')) return '/'
  return cleaned
}

function toSafeCoord(
  val: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof val === 'number' ? val : parseFloat(String(val ?? ''))
  if (!Number.isFinite(num) || num < min || num > max) return fallback
  return num
}

function safeDecodeHeader(val: string | null): string {
  if (!val) return ''
  try {
    return decodeURIComponent(val)
  } catch {
    return val
  }
}

function normalizeRecord(raw: any, idx = 0): VisitorRecord {
  const pages = Array.isArray(raw?.pagesVisited)
    ? raw.pagesVisited.map((p: unknown) => cleanPath(p)).slice(0, 15)
    : ['/']

  const deviceRaw = String(raw?.deviceType || 'Desktop')
  const deviceType: 'Desktop' | 'Mobile' | 'Tablet' =
    deviceRaw === 'Mobile' || deviceRaw === 'Tablet' ? deviceRaw : 'Desktop'

  const rawId = cleanText(raw?.visitorId, `vis-node-${idx + 1}`, 64)
  const visitorId = /^[a-zA-Z0-9_-]{3,64}$/.test(rawId) ? rawId : `vis-node-${idx + 1}`

  return {
    visitorId,
    ip: cleanText(raw?.ip, '103.148.15.42', 64),
    city: cleanText(raw?.city, 'Dhaka', 80),
    region: cleanText(raw?.region, 'Dhaka Division', 80),
    country: cleanText(raw?.country, 'Bangladesh', 80),
    countryCode: cleanText(raw?.countryCode, 'BD', 2)
      .toUpperCase()
      .replace(/[^A-Z]/g, '') || 'BD',
    latitude: toSafeCoord(raw?.latitude, 23.8103, -90, 90),
    longitude: toSafeCoord(raw?.longitude, 90.4125, -180, 180),
    timezone: cleanText(raw?.timezone, 'Asia/Dhaka', 64),
    isp: cleanText(raw?.isp, 'Direct Broadband Network', 100),
    deviceType,
    os: cleanText(raw?.os, 'macOS / Windows', 60),
    browser: cleanText(raw?.browser, 'Chrome 131', 60),
    screen: cleanText(raw?.screen, '1920x1080', 32),
    language: cleanText(raw?.language, 'en-US', 24),
    referrer: cleanText(raw?.referrer, 'Direct', 120),
    pagesVisited: pages.length > 0 ? pages : ['/'],
    visitCount: Math.max(1, Math.min(100000, parseInt(String(raw?.visitCount ?? '1'), 10) || 1)),
    firstSeen: cleanText(raw?.firstSeen, new Date().toISOString(), 40),
    lastActive: cleanText(raw?.lastActive, new Date().toISOString(), 40),
  }
}

const SEED_VISITORS: VisitorRecord[] = [
  {
    visitorId: 'vis-dhaka-bd-01',
    ip: '103.148.15.42',
    city: 'Dhaka',
    region: 'Dhaka Division',
    country: 'Bangladesh',
    countryCode: 'BD',
    latitude: 23.8103,
    longitude: 90.4125,
    timezone: 'Asia/Dhaka (UTC+6)',
    isp: 'Link3 Technologies / BTCL Fiber',
    deviceType: 'Desktop',
    os: 'macOS Sequoia',
    browser: 'Chrome 131',
    screen: '2560x1440',
    language: 'en-US',
    referrer: 'Direct',
    pagesVisited: ['/', '/blog', '/blog/production-multi-agent-orchestration'],
    visitCount: 6,
    firstSeen: '2026-10-14T18:10:00.000Z',
    lastActive: '2026-10-14T20:25:00.000Z',
  },
  {
    visitorId: 'vis-sf-us-02',
    ip: '64.233.160.142',
    city: 'San Francisco',
    region: 'California',
    country: 'United States',
    countryCode: 'US',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
    isp: 'Cloudflare Warp / Sonic Fiber',
    deviceType: 'Desktop',
    os: 'macOS Sonoma',
    browser: 'Arc / Chrome 131',
    screen: '3024x1964',
    language: 'en-US',
    referrer: 'github.com',
    pagesVisited: ['/', '/blog/production-multi-agent-orchestration'],
    visitCount: 4,
    firstSeen: '2026-10-14T15:22:10.000Z',
    lastActive: '2026-10-14T19:48:12.000Z',
  },
  {
    visitorId: 'vis-lon-uk-03',
    ip: '81.2.69.142',
    city: 'London',
    region: 'England',
    country: 'United Kingdom',
    countryCode: 'GB',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    isp: 'British Telecom (BT Broadband)',
    deviceType: 'Desktop',
    os: 'Windows 11 Pro',
    browser: 'Edge 131',
    screen: '1920x1080',
    language: 'en-GB',
    referrer: 'linkedin.com',
    pagesVisited: ['/', '/blog/hybrid-rag-reranking-at-scale'],
    visitCount: 3,
    firstSeen: '2026-10-14T12:05:44.000Z',
    lastActive: '2026-10-14T17:19:30.000Z',
  },
  {
    visitorId: 'vis-sg-04',
    ip: '116.88.42.91',
    city: 'Singapore',
    region: 'Central Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    latitude: 1.3521,
    longitude: 103.8198,
    timezone: 'Asia/Singapore',
    isp: 'Singtel Fibre Broadband',
    deviceType: 'Mobile',
    os: 'iOS 18.1',
    browser: 'Mobile Safari',
    screen: '430x932',
    language: 'en-SG',
    referrer: 'x.com',
    pagesVisited: ['/', '/blog'],
    visitCount: 2,
    firstSeen: '2026-10-14T14:11:05.000Z',
    lastActive: '2026-10-14T16:30:22.000Z',
  },
  {
    visitorId: 'vis-ber-de-05',
    ip: '91.64.188.23',
    city: 'Berlin',
    region: 'Berlin',
    country: 'Germany',
    countryCode: 'DE',
    latitude: 52.52,
    longitude: 13.405,
    timezone: 'Europe/Berlin',
    isp: 'Deutsche Telekom AG',
    deviceType: 'Tablet',
    os: 'iPadOS 18',
    browser: 'Safari',
    screen: '1024x1366',
    language: 'de-DE',
    referrer: 'google.com',
    pagesVisited: ['/', '/blog/llm-evals-guardrails-production'],
    visitCount: 2,
    firstSeen: '2026-10-13T21:40:00.000Z',
    lastActive: '2026-10-14T16:05:19.000Z',
  },
]

async function readVisitors(): Promise<VisitorRecord[]> {
  try {
    const tmpRaw = await fs.readFile(/*turbopackIgnore: true*/ TMP_VISITORS_PATH, 'utf-8')
    const parsed = JSON.parse(tmpRaw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => normalizeRecord(item, idx))
    }
  } catch {}

  try {
    const localRaw = await fs.readFile(/*turbopackIgnore: true*/ LOCAL_VISITORS_PATH, 'utf-8')
    const parsed = JSON.parse(localRaw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => normalizeRecord(item, idx))
    }
  } catch {}

  return SEED_VISITORS
}

async function writeVisitors(list: VisitorRecord[]) {
  const normalized = list.slice(0, 250).map((item, idx) => normalizeRecord(item, idx))
  const raw = JSON.stringify(normalized, null, 2)
  try {
    await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(LOCAL_VISITORS_PATH), {
      recursive: true,
    })
    await fs.writeFile(/*turbopackIgnore: true*/ LOCAL_VISITORS_PATH, raw, 'utf-8')
  } catch {}
  try {
    await fs.writeFile(/*turbopackIgnore: true*/ TMP_VISITORS_PATH, raw, 'utf-8')
  } catch {}
}

export async function GET() {
  const session = await getAdminSession()
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required.' },
      { status: 401 }
    )
  }

  const visitors = await readVisitors()
  return NextResponse.json(
    { ok: true, visitors },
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

  const serverIp = getClientIp(request)
  if (!allowVisitorTelemetry(serverIp)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests.' },
      { status: 429 }
    )
  }

  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_VISITOR_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Payload too large.' },
        { status: 413 }
      )
    }

    const body = JSON.parse(rawText)
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid payload.' },
        { status: 400 }
      )
    }

    const session = await getAdminSession()
    const isAdminSimulation = session.authenticated && body.simulate === true

    const headers = request.headers
    const effectiveIp = isAdminSimulation
      ? cleanText(body.ip, '104.28.15.10', 64)
      : serverIp !== 'unknown' && serverIp !== '::1' && serverIp !== '127.0.0.1'
      ? serverIp
      : '127.0.0.1 (Local Dev)'

    const city = isAdminSimulation
      ? cleanText(body.city, 'Dhaka', 80)
      : cleanText(safeDecodeHeader(headers.get('x-vercel-ip-city')) || body.city, 'Dhaka', 80)
    const region = isAdminSimulation
      ? cleanText(body.region, 'Dhaka Division', 80)
      : cleanText(
          safeDecodeHeader(headers.get('x-vercel-ip-country-region')) || body.region,
          'Dhaka Division',
          80
        )
    const country = isAdminSimulation
      ? cleanText(body.country, 'Bangladesh', 80)
      : cleanText(
          safeDecodeHeader(headers.get('x-vercel-ip-country')) || body.country,
          'Bangladesh',
          80
        )
    const countryCode = cleanText(
      isAdminSimulation
        ? body.countryCode
        : headers.get('x-vercel-ip-country') || body.countryCode,
      'BD',
      2
    )
      .toUpperCase()
      .replace(/[^A-Z]/g, '') || 'BD'

    const latitude = toSafeCoord(
      isAdminSimulation ? body.latitude : headers.get('x-vercel-ip-latitude'),
      23.8103,
      -90,
      90
    )
    const longitude = toSafeCoord(
      isAdminSimulation ? body.longitude : headers.get('x-vercel-ip-longitude'),
      90.4125,
      -180,
      180
    )

    const rawVisitorId = cleanText(body.visitorId, '', 64)
    const visitorId = /^[a-zA-Z0-9_-]{4,64}$/.test(rawVisitorId)
      ? rawVisitorId
      : `vis-${effectiveIp.replace(/[^a-zA-Z0-9_-]/g, '')}`

    const pagePath = cleanPath(body.path)
    // Do not record visits to admin or internal visitor telemetry pages
    if (!isAdminSimulation && (pagePath.startsWith('/admin') || pagePath.startsWith('/visitors'))) {
      return NextResponse.json({ ok: true })
    }

    const nowIso = new Date().toISOString()
    const list = await readVisitors()

    // Require matching IP (or matching visitorId + IP) to avoid cross-visitor record takeover
    const existingIdx = list.findIndex(
      v =>
        (v.visitorId === visitorId && v.ip === effectiveIp) ||
        (v.ip === effectiveIp && !effectiveIp.includes('Local Dev'))
    )

    if (existingIdx >= 0) {
      const prev = list[existingIdx]
      const pages = Array.from(new Set([pagePath, ...(prev.pagesVisited || [])])).slice(
        0,
        15
      )
      const updated = normalizeRecord({
        ...prev,
        city: city || prev.city,
        region: region || prev.region,
        country: country || prev.country,
        countryCode: countryCode || prev.countryCode,
        latitude,
        longitude,
        timezone: cleanText(body.timezone, prev.timezone, 64),
        deviceType: body.deviceType || prev.deviceType,
        os: cleanText(body.os, prev.os, 60),
        browser: cleanText(body.browser, prev.browser, 60),
        screen: cleanText(body.screen, prev.screen, 32),
        language: cleanText(body.language, prev.language || 'en-US', 24),
        pagesVisited: pages,
        visitCount: (prev.visitCount || 1) + (body.isNewSession ? 1 : 0),
        lastActive: nowIso,
      })
      list.splice(existingIdx, 1)
      list.unshift(updated)
    } else {
      const fresh = normalizeRecord({
        visitorId,
        ip: effectiveIp,
        city,
        region,
        country,
        countryCode,
        latitude,
        longitude,
        timezone: cleanText(body.timezone, 'Asia/Dhaka', 64),
        isp: isAdminSimulation
          ? cleanText(body.isp, 'Direct Broadband Network', 100)
          : 'Network / Edge Proxy',
        deviceType: body.deviceType || 'Desktop',
        os: cleanText(body.os, 'macOS / Windows', 60),
        browser: cleanText(body.browser, 'Chrome 131', 60),
        screen: cleanText(body.screen, '1920x1080', 32),
        language: cleanText(body.language, 'en-US', 24),
        referrer: cleanText(body.referrer, 'Direct', 120),
        pagesVisited: [pagePath],
        visitCount: 1,
        firstSeen: nowIso,
        lastActive: nowIso,
      })
      list.unshift(fresh)
    }

    await writeVisitors(list)

    // Only return the visitor list if the caller is an authenticated admin
    if (session.authenticated) {
      return NextResponse.json({ ok: true, visitors: list })
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'Failed to record telemetry.' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    )
  }

  const session = await getAdminSession()
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required.' },
      { status: 401 }
    )
  }

  await writeVisitors(SEED_VISITORS)
  return NextResponse.json({ ok: true, visitors: SEED_VISITORS })
}
