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

  // The old version of these must never show again, least of all to the person who just saved.
  for (const path of changed) revalidatePath(path)
  // The rest may contain a bit of it, such as a title under "Read next". Those keep answering at once and renew
  // in the background, so that a visitor never waits for the backend, even while it is down.
  revalidateTag(CONTENT_TAG, changed.length ? 'max' : { expire: 0 })

  // In development, every page is built when it is opened.
  if (process.env.NODE_ENV === 'production') after(() => rebuild(request.url, changed))
  return Response.json({ ok: true })
}

let latest = 0

/** Opens every page once, so that none of this work is left for a visitor. A newer save takes over. */
async function rebuild(origin: string, changed: string[]) {
  const run = ++latest
  const open = async (path: string) => {
    const response = await fetch(new URL(path, origin), { cache: 'no-store' }).catch(() => null)
    await response?.body?.cancel()
  }
  // The first page also fetches the new content, which the others then share.
  const [first = '/', ...others] = changed
  await open(first)
  await Promise.all(others.map(open))

  const { projects, blogs } = await getPortfolio()
  const all = ['/', '/blog', ...projects.map(p => `/projects/${p.id}`), ...blogs.map(b => `/blog/${b.slug}`), '/search-index', '/sitemap.xml']
  const rest = all.filter(path => path !== first && !others.includes(path))
  while (rest.length && run === latest) await Promise.all(rest.splice(0, 3).map(open))
}
