import { escapeCsvCell } from '@/lib/sanitize'

/** One browser on one network. Anything that is not known is an empty string or null. */
export interface VisitorRecord {
  visitorId: string
  /** Already shortened, for example 203.0.113.x. Full addresses are never stored. */
  ip: string
  city: string
  region: string
  country: string
  countryCode: string
  latitude: number | null
  longitude: number | null
  timezone: string
  deviceType: 'Desktop' | 'Mobile' | 'Tablet'
  os: string
  browser: string
  screen: string
  language: string
  referrer: string
  pagesVisited: string[]
  visitCount: number
  firstSeen: string
  lastActive: string
}

export type DeviceFilter = 'All' | VisitorRecord['deviceType']

export const flagOf = (countryCode: string) =>
  /^[a-z]{2}$/i.test(countryCode)
    ? String.fromCodePoint(...[...countryCode.toUpperCase()].map(c => 127397 + c.charCodeAt(0)))
    : '🌐'

export const cityOf = (v: VisitorRecord) => [v.city, v.region].filter(Boolean).join(', ') || 'Place unknown'

export const coordinatesOf = (v: VisitorRecord) =>
  v.latitude === null || v.longitude === null ? '' : `📍 ${v.latitude.toFixed(2)}°, ${v.longitude.toFixed(2)}°`

/** Entries made with the "Add test visitor" button. */
export const isTestVisitor = (v: VisitorRecord) => /^v(is)?-sim-/.test(v.visitorId)

export function filterVisitors(visitors: VisitorRecord[], query: string, device: DeviceFilter) {
  const needle = query.trim().toLowerCase()
  return visitors.filter(
    v =>
      (device === 'All' || v.deviceType === device) &&
      (!needle ||
        [v.ip, v.city, v.region, v.country, v.os, v.browser, ...v.pagesVisited].join('\n').toLowerCase().includes(needle))
  )
}

export function summariseVisitors(visitors: VisitorRecord[]) {
  const countries = new Map<string, { country: string; code: string; count: number }>()
  for (const v of visitors) {
    const entry = countries.get(v.country) ?? { country: v.country || 'Unknown', code: v.countryCode, count: 0 }
    entry.count += 1
    countries.set(v.country, entry)
  }
  const desktop = visitors.filter(v => v.deviceType === 'Desktop').length
  return {
    total: visitors.length,
    visits: visitors.reduce((sum, v) => sum + v.visitCount, 0),
    countries: countries.size - (countries.has('') ? 1 : 0),
    topCountries: [...countries.values()].sort((a, b) => b.count - a.count),
    desktop,
    mobile: visitors.length - desktop,
  }
}

const CSV_COLUMNS: [string, (v: VisitorRecord) => string | number | null][] = [
  ['Visitor ID', v => v.visitorId],
  ['IP address (shortened)', v => v.ip],
  ['City', v => v.city],
  ['Region', v => v.region],
  ['Country', v => v.country],
  ['Latitude', v => v.latitude],
  ['Longitude', v => v.longitude],
  ['Timezone', v => v.timezone],
  ['Device', v => v.deviceType],
  ['OS', v => v.os],
  ['Browser', v => v.browser],
  ['Screen', v => v.screen],
  ['Visits', v => v.visitCount],
  ['Pages visited', v => v.pagesVisited.join(' | ')],
  ['Last active', v => v.lastActive],
]

export function downloadVisitorsCsv(visitors: VisitorRecord[]) {
  const rows = [CSV_COLUMNS.map(([title]) => title), ...visitors.map(v => CSV_COLUMNS.map(([, read]) => read(v) ?? ''))]
  const csv = rows.map(row => row.map(escapeCsvCell).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `visitors-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

/** Addresses in 203.0.113.0/24 are reserved for examples, so they belong to nobody. */
const TEST_VISITORS = [
  {
    city: 'Toronto',
    region: 'Ontario',
    countryCode: 'CA',
    latitude: 43.65,
    longitude: -79.38,
    timezone: 'America/Toronto',
    deviceType: 'Desktop',
    os: 'macOS',
    browser: 'Google Chrome',
    screen: '2560x1440',
    referrer: 'news.ycombinator.com',
    path: '/blog/production-multi-agent-orchestration',
  },
  {
    city: 'Dhaka',
    region: 'Dhaka Division',
    countryCode: 'BD',
    latitude: 23.81,
    longitude: 90.41,
    timezone: 'Asia/Dhaka',
    deviceType: 'Mobile',
    os: 'iOS',
    browser: 'Apple Safari',
    screen: '430x932',
    referrer: 'linkedin.com',
    path: '/',
  },
  {
    city: 'Tokyo',
    region: 'Tokyo',
    countryCode: 'JP',
    latitude: 35.68,
    longitude: 139.65,
    timezone: 'Asia/Tokyo',
    deviceType: 'Desktop',
    os: 'Windows',
    browser: 'Microsoft Edge',
    screen: '1920x1080',
    referrer: 'github.com',
    path: '/',
  },
]

/** Adds one clearly marked test entry, to check that the log works. Admins only. */
export async function addTestVisitor() {
  const pick = TEST_VISITORS[Math.floor(Math.random() * TEST_VISITORS.length)]
  const res = await fetch('/api/visitors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...pick, simulate: true, visitorId: `vis-sim-${Date.now()}`, ip: '203.0.113.20' }),
  })
  const json = await res.json().catch(() => null)
  return {
    signedOut: res.status === 401,
    city: pick.city,
    visitors: json?.ok && Array.isArray(json.visitors) ? (json.visitors as VisitorRecord[]) : null,
  }
}
