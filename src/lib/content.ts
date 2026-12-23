import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'

/** Everything edited in the admin, as one file. The site is built from it. */
export const CONTENT_FILE = 'src/data/local-db.json'
export const LOCAL_DB_PATH = path.join(/*turbopackIgnore: true*/ process.cwd(), 'src', 'data', 'local-db.json')
/** Last resort where the project folder is read-only and no GitHub token is set. Does not last. */
export const TMP_DB_PATH = '/tmp/mehedi-local-db.json'

/** Null when the text is not valid content. */
export function parseDb(json: string): PortfolioDatabase | null {
  try {
    const parsed = JSON.parse(json)
    if (hasPrototypePollutionKey(parsed)) return null
    const checked = validatePortfolioDb(parsed)
    return checked.ok ? checked.data : null
  } catch {
    return null
  }
}

async function readJsonDb(file: string): Promise<PortfolioDatabase | null> {
  const json = await fs.readFile(/*turbopackIgnore: true*/ file, 'utf-8').catch(() => null)
  if (json === null) return null
  const db = parseDb(json)
  // Stops a build rather than publishing the built-in content over the real one.
  if (!db && file === LOCAL_DB_PATH) {
    throw new Error(`${CONTENT_FILE} is damaged. Fix it, or restore an earlier version from Git.`)
  }
  return db
}

const savedAt = (file: string) =>
  fs.stat(/*turbopackIgnore: true*/ file).then(
    s => s.mtimeMs,
    () => 0
  )

/** Both copies can exist on one machine, for example after pulling newer content. The latest wins. */
export async function readPortfolioDb(): Promise<PortfolioDatabase> {
  const [tmp, local] = await Promise.all([savedAt(TMP_DB_PATH), savedAt(LOCAL_DB_PATH)])
  const files = tmp >= local ? [TMP_DB_PATH, LOCAL_DB_PATH] : [LOCAL_DB_PATH, TMP_DB_PATH]
  return (await readJsonDb(files[0])) ?? (await readJsonDb(files[1])) ?? DEFAULT_DB
}

/** Per-request memo, so a page and its metadata read the file once. */
export const getPortfolio = cache(readPortfolioDb)

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** "Oct 2026" becomes "2026-10", which sorts correctly and is valid in <time>. */
export function isoMonth(label: string): string {
  const year = label.match(/(19|20)\d{2}/)?.[0] ?? '1970'
  const month = MONTHS.findIndex(m => label.toLowerCase().includes(m))
  return `${year}-${String(month < 0 ? 1 : month + 1).padStart(2, '0')}`
}

/** Newest first. Posts from the same month keep the order set in the admin. */
export const getPosts = cache(async () => {
  const { blogs } = await getPortfolio()
  return blogs
    .map((post, order) => ({ post, order, iso: isoMonth(post.publishedAt) }))
    .sort((a, b) => b.iso.localeCompare(a.iso) || a.order - b.order)
    .map(({ post, iso }) => ({ ...post, iso, minutes: readingMinutes(post.content) }))
})

export type Post = Awaited<ReturnType<typeof getPosts>>[number]

const readingMinutes = (markdown: string) => Math.max(1, Math.round(markdown.split(/\s+/).length / 220))
