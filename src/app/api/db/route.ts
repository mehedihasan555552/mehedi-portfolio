import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { getAdminSession, verifySameOrigin } from '@/lib/auth'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'

const LOCAL_DB_PATH = path.join(
  /*turbopackIgnore: true*/ process.cwd(),
  'src',
  'data',
  'local-db.json'
)
const TMP_DB_PATH = '/tmp/mehedi-local-db.json'
const MAX_DB_PAYLOAD_BYTES = 2 * 1024 * 1024 // 2 MB

async function readDbFromDisk(): Promise<PortfolioDatabase> {
  // 1. Check /tmp first (if written during a Vercel serverless session)
  try {
    const tmpRaw = await fs.readFile(/*turbopackIgnore: true*/ TMP_DB_PATH, 'utf-8')
    const parsed = JSON.parse(tmpRaw)
    if (!hasPrototypePollutionKey(parsed)) {
      const checked = validatePortfolioDb(parsed)
      if (checked.ok) return checked.data
    }
  } catch {}

  // 2. Check src/data/local-db.json in project root
  try {
    const localRaw = await fs.readFile(/*turbopackIgnore: true*/ LOCAL_DB_PATH, 'utf-8')
    const parsed = JSON.parse(localRaw)
    if (!hasPrototypePollutionKey(parsed)) {
      const checked = validatePortfolioDb(parsed)
      if (checked.ok) return checked.data
    }
  } catch {}

  return DEFAULT_DB
}

export async function GET() {
  const data = await readDbFromDisk()
  return NextResponse.json(
    { ok: true, data },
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

  const session = await getAdminSession()
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, error: 'Authentication required.' },
      { status: 401 }
    )
  }

  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_DB_PAYLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Database payload exceeds 2 MB limit.' },
        { status: 413 }
      )
    }

    const body = JSON.parse(rawText)
    if (!body || typeof body !== 'object' || hasPrototypePollutionKey(body)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid request payload.' },
        { status: 400 }
      )
    }

    const { action, data } = body as { action?: unknown; data?: unknown }
    if (action !== 'save' && action !== 'reset') {
      return NextResponse.json(
        { ok: false, error: 'Unsupported database action.' },
        { status: 400 }
      )
    }

    let nextDb: PortfolioDatabase
    if (action === 'reset') {
      nextDb = DEFAULT_DB
    } else {
      const validated = validatePortfolioDb(data)
      if (!validated.ok) {
        return NextResponse.json(
          { ok: false, error: validated.error },
          { status: 400 }
        )
      }
      nextDb = validated.data
    }

    const serialized = JSON.stringify(nextDb, null, 2)
    let savedLocation = 'local-db.json'

    try {
      await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(LOCAL_DB_PATH), {
        recursive: true,
      })
      await fs.writeFile(/*turbopackIgnore: true*/ LOCAL_DB_PATH, serialized, 'utf-8')
    } catch {
      savedLocation = 'vercel-tmp-cache'
    }

    try {
      await fs.writeFile(/*turbopackIgnore: true*/ TMP_DB_PATH, serialized, 'utf-8')
    } catch {}

    return NextResponse.json({
      ok: true,
      savedLocation,
      data: nextDb,
    })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to update database.' },
      { status: 500 }
    )
  }
}
