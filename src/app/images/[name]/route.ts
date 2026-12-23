import { getAdminSession } from '@/lib/auth'
import { contentRepo, readRepoFile } from '@/lib/github'

const TYPES: Record<string, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  avif: 'image/avif',
}

const missing = () => new Response(null, { status: 404 })

/**
 * Files in public/images are served before this runs. It only answers for an image that was just
 * committed and is not in the running build yet, so the admin can preview it. Signed-in admins only,
 * because every answer uses up some of the GitHub token's hourly limit.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const type = TYPES[name.match(/^[\w-]+\.(\w+)$/)?.[1].toLowerCase() ?? '']
  if (!type || !(await getAdminSession()).authenticated) return missing()
  try {
    const repo = contentRepo()
    const { file } = repo ? await readRepoFile(repo, `public/images/${name}`) : { file: null }
    if (!file) return missing()
    return new Response(new Uint8Array(file.data), {
      headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=3600' },
    })
  } catch {
    return missing()
  }
}
