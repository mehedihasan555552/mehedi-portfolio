import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { getAdminSession, verifySameOrigin } from '@/lib/auth'
import { readPortfolioDb } from '@/lib/content'
import { ConflictError, GitHubError } from '@/lib/github'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'
import { loadForAdmin, saveContent } from '@/lib/storage'

const MAX_DB_PAYLOAD_BYTES = 2 * 1024 * 1024 // 2 MB

const refuse = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status })

export async function GET() {
  const headers = { 'Cache-Control': 'no-store, max-age=0' }
  try {
    if ((await getAdminSession()).authenticated) {
      return NextResponse.json({ ok: true, ...(await loadForAdmin()) }, { headers })
    }
    // Anyone else only gets what is already published.
    const data = await readPortfolioDb()
    return NextResponse.json({ ok: true, data, saved: data !== DEFAULT_DB }, { headers })
  } catch (error) {
    return refuse(500, error instanceof Error ? error.message : 'The content could not be read.')
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) return refuse(403, 'Cross-origin request rejected.')
  if (!(await getAdminSession()).authenticated) return refuse(401, 'Authentication required.')

  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_DB_PAYLOAD_BYTES) {
      return refuse(413, 'Database payload exceeds 2 MB limit.')
    }

    const body = JSON.parse(rawText)
    if (!body || typeof body !== 'object' || hasPrototypePollutionKey(body)) {
      return refuse(400, 'Invalid request payload.')
    }

    const { action, data, version } = body as { action?: unknown; data?: unknown; version?: unknown }
    if (action !== 'save' && action !== 'reset') return refuse(400, 'Unsupported database action.')
    if (version !== undefined && version !== null && !(typeof version === 'string' && /^[0-9a-f]{40}$/.test(version))) {
      return refuse(400, 'Invalid content version.')
    }

    let nextDb: PortfolioDatabase = DEFAULT_DB
    if (action === 'save') {
      const validated = validatePortfolioDb(data)
      if (!validated.ok) return refuse(400, validated.error)
      nextDb = validated.data
    }

    const result = await saveContent(nextDb, action === 'reset' ? 'any' : version)

    // Public pages are prerendered. After a commit the rebuilt site brings the change. Everywhere
    // else, each page is made again on its next visit.
    if (result.kind !== 'github') {
      revalidatePath('/', 'layout')
      revalidatePath('/search-index')
      revalidatePath('/sitemap.xml')
    }

    return NextResponse.json({ ok: true, data: nextDb, ...result })
  } catch (error) {
    if (error instanceof ConflictError) return refuse(409, error.message)
    if (error instanceof GitHubError) return refuse(502, error.message)
    return refuse(500, 'Failed to update database.')
  }
}
