import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { VisitorRecord } from '@/lib/visitors'

/** Ignored by git, because it describes real people. */
const PROJECT_LOG = path.join(/*turbopackIgnore: true*/ process.cwd(), 'src', 'data', 'visitors-db.json')
/** Used where the project folder is read-only, as on Vercel. It empties whenever the server restarts. */
const TEMPORARY_LOG = '/tmp/mehedi-visitors-db.json'
const MAX_RECORDS = 250
const MAX_PAGES = 15
const THIS_COMPUTER = 'This computer'

/**
 * Drops the part of an address that can point to one person: 203.0.113.7 becomes 203.0.113.x, and
 * 2001:db8:85a3:8d3::7 becomes 2001:db8:85a3::x. Running it on a shortened address changes nothing.
 */
export function shortenIp(raw: unknown): string {
  const ip = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/%.*$/, '')
    .replace(/^::ffff:(?=\d+\.)/, '')
  if (ip === '::1' || ip.startsWith('127.') || ip === THIS_COMPUTER.toLowerCase()) return THIS_COMPUTER

  const v4 = ip.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3})\.(?:\d{1,3}|x)(?::\d+)?$/)
  if (v4) return `${v4[1]}.x`

  if (/^[0-9a-f:]*:[0-9a-f:]*x?$/.test(ip)) {
    // "::" stands for as many zero groups as are missing from the full eight.
    const [start, end] = ip.split('::').map(half => half.split(':').filter(Boolean))
    const groups = end ? [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end] : start
    return `${groups.slice(0, 3).join(':')}::x`
  }
  return ''
}

/** "BD" becomes "Bangladesh". */
function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? ''
  } catch {
    return ''
  }
}

const text = (value: unknown, max = 100) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max) : ''

function coordinate(value: unknown, limit: number): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null
}

export function cleanPath(value: unknown): string {
  const cleaned = text(value, 160)
  return cleaned.startsWith('/') && !cleaned.startsWith('//') ? cleaned : '/'
}

const DEVICES = ['Desktop', 'Mobile', 'Tablet'] as const

/** Every record passes through here on its way in and out, so nothing longer than needed is kept. */
export function cleanRecord(raw: Partial<Record<keyof VisitorRecord, unknown>>, index = 0): VisitorRecord {
  const code = text(raw.countryCode, 2).toUpperCase()
  const countryCode = /^[A-Z]{2}$/.test(code) ? code : ''
  const country = text(raw.country, 80)
  const now = new Date().toISOString()
  return {
    visitorId: /^[a-zA-Z0-9_-]{3,64}$/.test(text(raw.visitorId, 64)) ? text(raw.visitorId, 64) : `unnamed-${index + 1}`,
    ip: shortenIp(raw.ip),
    city: text(raw.city, 80),
    region: text(raw.region, 80),
    country: country.length > 2 ? country : countryName(countryCode),
    countryCode,
    latitude: coordinate(raw.latitude, 90),
    longitude: coordinate(raw.longitude, 180),
    timezone: text(raw.timezone, 64),
    deviceType: DEVICES.find(d => d === raw.deviceType) ?? 'Desktop',
    os: text(raw.os, 60),
    browser: text(raw.browser, 60),
    screen: text(raw.screen, 32),
    language: text(raw.language, 24),
    referrer: text(raw.referrer, 120) || 'Direct',
    pagesVisited: Array.isArray(raw.pagesVisited) && raw.pagesVisited.length
      ? raw.pagesVisited.map(cleanPath).slice(0, MAX_PAGES)
      : ['/'],
    visitCount: Math.min(100000, Math.max(1, Math.round(Number(raw.visitCount)) || 1)),
    firstSeen: text(raw.firstSeen, 40) || now,
    lastActive: text(raw.lastActive, 40) || now,
  }
}

async function read(): Promise<VisitorRecord[]> {
  for (const file of [PROJECT_LOG, TEMPORARY_LOG]) {
    try {
      const saved = JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ file, 'utf-8'))
      if (Array.isArray(saved)) return saved.map(cleanRecord)
    } catch {}
  }
  return []
}

async function write(list: VisitorRecord[]) {
  const json = JSON.stringify(list.slice(0, MAX_RECORDS).map(cleanRecord), null, 2)
  try {
    await fs.writeFile(/*turbopackIgnore: true*/ PROJECT_LOG, json, 'utf-8')
  } catch {
    await fs.writeFile(/*turbopackIgnore: true*/ TEMPORARY_LOG, json, 'utf-8').catch(() => {})
  }
}

/** One thing at a time: a visit that reads the file while another is being written would erase it. */
let queue: Promise<unknown> = Promise.resolve()
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const turn = queue.then(work)
  queue = turn.catch(() => {})
  return turn
}

export const readVisitors = () => inTurn(read)

export const updateVisitors = (change: (list: VisitorRecord[]) => VisitorRecord[]) =>
  inTurn(async () => {
    const next = change(await read())
    await write(next)
    return next
  })
