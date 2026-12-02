import { NextResponse } from 'next/server'
import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { getAdminSession, verifySameOrigin } from '@/lib/auth'

const PROJECT_IMAGES_DIR = path.join(
  /*turbopackIgnore: true*/ process.cwd(),
  'images'
)
const PUBLIC_IMAGES_DIR = path.join(
  /*turbopackIgnore: true*/ process.cwd(),
  'public',
  'images'
)

// SVG is intentionally excluded from uploads to prevent Stored XSS via active SVG scripts.
const ALLOWED_RASTER_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'])
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

interface DetectedImageType {
  ext: '.png' | '.jpg' | '.webp' | '.gif' | '.avif'
  mime: string
}

function detectImageMagicBytes(buf: Buffer): DetectedImageType | null {
  if (buf.length < 12) return null

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' }
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' }
  }

  // GIF: GIF87a or GIF89a
  const header6 = buf.subarray(0, 6).toString('ascii')
  if (header6 === 'GIF87a' || header6 === 'GIF89a') {
    return { ext: '.gif', mime: 'image/gif' }
  }

  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' }
  }

  // AVIF: ISO BMFF ftypavif / ftypavis
  const ftyp = buf.subarray(4, 12).toString('ascii')
  if (ftyp === 'ftypavif' || ftyp === 'ftypavis') {
    return { ext: '.avif', mime: 'image/avif' }
  }

  return null
}

function resolveSafePath(baseDir: string, fileName: string): string | null {
  const resolvedBase = path.resolve(baseDir)
  const resolvedTarget = path.resolve(resolvedBase, fileName)
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null
  }
  return resolvedTarget
}

async function scanDirectory(
  dirPath: string,
  filesMap: Map<string, { name: string; url: string; size: number; updatedAt: string }>
) {
  try {
    const entries = await fs.readdir(/*turbopackIgnore: true*/ dirPath)
    for (const name of entries) {
      if (name.startsWith('.')) continue
      const ext = path.extname(name).toLowerCase()
      if (!ALLOWED_RASTER_EXTS.has(ext)) continue
      const fullPath = resolveSafePath(dirPath, name)
      if (!fullPath) continue
      const stat = await fs.stat(/*turbopackIgnore: true*/ fullPath)
      if (!stat.isFile()) continue
      filesMap.set(name, {
        name,
        url: `/images/${encodeURIComponent(name)}`,
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
      })
    }
  } catch {}
}

export async function GET() {
  const session = await getAdminSession()
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, images: [], error: 'Authentication required.' },
      { status: 401 }
    )
  }

  try {
    const filesMap = new Map<
      string,
      { name: string; url: string; size: number; updatedAt: string }
    >()

    await scanDirectory(PUBLIC_IMAGES_DIR, filesMap)
    await scanDirectory(PROJECT_IMAGES_DIR, filesMap)

    // Ensure public/images has copies of safe raster images in images/
    try {
      await fs.mkdir(/*turbopackIgnore: true*/ PUBLIC_IMAGES_DIR, { recursive: true })
      const projEntries = await fs.readdir(/*turbopackIgnore: true*/ PROJECT_IMAGES_DIR)
      for (const name of projEntries) {
        if (name.startsWith('.')) continue
        const ext = path.extname(name).toLowerCase()
        if (!ALLOWED_RASTER_EXTS.has(ext)) continue
        const srcPath = resolveSafePath(PROJECT_IMAGES_DIR, name)
        const dstPath = resolveSafePath(PUBLIC_IMAGES_DIR, name)
        if (!srcPath || !dstPath) continue
        try {
          await fs.access(/*turbopackIgnore: true*/ dstPath)
        } catch {
          await fs.copyFile(
            /*turbopackIgnore: true*/ srcPath,
            /*turbopackIgnore: true*/ dstPath
          )
        }
      }
    } catch {}

    const images = Array.from(filesMap.values()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    )

    return NextResponse.json(
      { ok: true, images },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  } catch {
    return NextResponse.json(
      { ok: false, images: [], error: 'Failed to list media library.' },
      { status: 500 }
    )
  }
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
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json(
        { ok: false, error: 'No image file provided.' },
        { status: 400 }
      )
    }

    if (file.size === 0) {
      return NextResponse.json(
        { ok: false, error: 'Uploaded file is empty.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'File exceeds the 5 MB upload limit.' },
        { status: 413 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    if (arrayBuffer.byteLength > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'File exceeds the 5 MB upload limit.' },
        { status: 413 }
      )
    }
    const buffer = Buffer.from(arrayBuffer)

    // Verify file content via magic bytes (never trust file.name or file.type)
    const detected = detectImageMagicBytes(buffer)
    if (!detected) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Unsupported or invalid image file. Allowed formats: PNG, JPEG, WEBP, GIF, AVIF.',
        },
        { status: 415 }
      )
    }

    // Verify structural integrity of image with sharp
    try {
      const meta = await sharp(buffer).metadata()
      if (!meta.width || !meta.height || meta.width > 12000 || meta.height > 12000) {
        return NextResponse.json(
          { ok: false, error: 'Invalid image dimensions.' },
          { status: 400 }
        )
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: 'Corrupted or invalid image payload.' },
        { status: 400 }
      )
    }

    const origName = file.name || 'uploaded-image'
    const rawExt = path.extname(origName)
    const base =
      path
        .basename(origName, rawExt)
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 48) || 'image'

    const suffix = crypto.randomBytes(4).toString('hex')
    const uniqueName = `${base}-${suffix}${detected.ext}`

    const projFile = resolveSafePath(PROJECT_IMAGES_DIR, uniqueName)
    const pubFile = resolveSafePath(PUBLIC_IMAGES_DIR, uniqueName)
    if (!projFile || !pubFile) {
      return NextResponse.json(
        { ok: false, error: 'Invalid upload filename.' },
        { status: 400 }
      )
    }

    let savedToDisk = false
    try {
      await fs.mkdir(/*turbopackIgnore: true*/ PROJECT_IMAGES_DIR, { recursive: true })
      await fs.writeFile(/*turbopackIgnore: true*/ projFile, buffer)

      await fs.mkdir(/*turbopackIgnore: true*/ PUBLIC_IMAGES_DIR, { recursive: true })
      await fs.writeFile(/*turbopackIgnore: true*/ pubFile, buffer)
      savedToDisk = true
    } catch {
      savedToDisk = false
    }

    if (savedToDisk) {
      return NextResponse.json({
        ok: true,
        name: uniqueName,
        fileName: uniqueName,
        url: `/images/${uniqueName}`,
        folder: 'images/ & public/images/',
        size: buffer.length,
      })
    }

    const dataUrl = `data:${detected.mime};base64,${buffer.toString('base64')}`
    return NextResponse.json({
      ok: true,
      name: uniqueName,
      fileName: uniqueName,
      url: dataUrl,
      folder: 'serverless-inline',
      size: buffer.length,
    })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Image upload failed.' },
      { status: 500 }
    )
  }
}
