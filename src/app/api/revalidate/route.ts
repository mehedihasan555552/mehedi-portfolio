import { createHash, timingSafeEqual } from 'node:crypto'
import { revalidatePath, revalidateTag } from 'next/cache'
import { after } from 'next/server'
import { CONTENT_TAG, getPortfolio } from '@/lib/content'

const digest = (text: string) => createHash('sha256').update(text).digest()

const isPath = (value: unknown): value is string => typeof value === 'string' && /^\/(?!\/)/.test(value)

/**
 * The backend calls this after each save, with the pages that changed. Pages are prerendered, so this is what
 * makes a change appear. Without a list, anything may have changed.
 */
export async function POST(request: Request) {
  const key = process.env.API_KEY
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''
  if (!key || !timingSafeEqual(digest(given), digest(key))) {
    return Response.json({ error: 'Not allowed.' }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { pages?: unknown }
  const changed = Array.isArray(body.pages) ? body.pages.filter(isPath) : []

  // What the last rebuild has in hand was read before this save. Stored after it, it would count as new.
  const run = ++latest
  await inHand

  // The old version of these must never show again, least of all to the person who just saved.
  for (const path of changed) revalidatePath(path)
  // The rest may contain a bit of it, such as a title under "Read next". Those keep answering at once and renew
  // in the background, so that a visitor never waits for the backend, even while it is down.
  revalidateTag(CONTENT_TAG, changed.length ? 'max' : { expire: 0 })

  // In development, every page is built when it is opened.
  if (process.env.NODE_ENV === 'production') after(() => rebuild(request.url, changed, run))
  return Response.json({ ok: true })
}

let latest = 0
let inHand: Promise<unknown> = Promise.resolve()

/** Opens every page once, so that none of this work is left for a visitor. A newer save takes over. */
async function rebuild(origin: string, changed: string[], run: number) {
  const open = async (paths: string[]) => {
    if (run !== latest) return
    inHand = Promise.all(paths.map(path => renew(new URL(path, origin))))
    await inHand
  }
  // The first page also fetches the new content, which the others then share.
  const [first = '/', ...others] = changed
  await open([first])
  await open(others)

  const { projects, blogs } = await getPortfolio()
  const all = ['/', '/blog', ...projects.map(p => `/projects/${p.id}`), ...blogs.map(b => `/blog/${b.slug}`), '/search-index', '/sitemap.xml']
  const rest = all.filter(path => path !== first && !others.includes(path))
  while (rest.length && run === latest) await open(rest.splice(0, 3))
}

const isOld = (response: Response) => ['x-nextjs-cache', 'x-vercel-cache'].some(name => response.headers.get(name) === 'STALE')

/** An outdated page answers with its old version once more and is built behind that. This waits for the new one. */
async function renew(url: URL) {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      await response.arrayBuffer() // Cancelling it would never finish: Next.js holds on to a copy.
      if (!isOld(response)) return
    } catch {
      return // The next save must not wait for a page that is stuck.
    }
    await new Promise(done => setTimeout(done, 50))
  }
}
