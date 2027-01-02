import type { Media } from './types'

/** Its message can be shown to the person using the admin as it is. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    readonly code = '',
    /** Everything else in the answer, such as how long to wait. */
    readonly details: Record<string, unknown> = {}
  ) {
    super(message)
  }
}

export const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong in the admin. Reload the page and try again.'

const NO_ANSWER = 'The backend did not answer. Check your connection and try again.'

function failure(status: number, reply: ({ error?: string; code?: string } & Record<string, unknown>) | null) {
  const guess = status >= 500 ? NO_ANSWER : status === 413 ? 'This is too large to send.' : `This did not work (error ${status}).`
  return new ApiError(reply?.error ?? guess, status, reply?.code, reply ?? {})
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const options = body !== undefined && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  const response = await fetch(`/api${path}`, { method, ...options }).catch(() => {
    throw new ApiError(NO_ANSWER)
  })
  const reply = await response.json().catch(() => null)
  if (!response.ok) throw failure(response.status, reply)
  return reply
}

export const signIn = (email: string, password: string) =>
  request<{ email: string }>('POST', '/auth/login', { email, password })

// ── A session that ends while the admin is open ──────────────────────────────

let askToSignIn: (() => Promise<void>) | null = null

/** The open admin offers a way to sign in again without leaving the page. */
export function onSessionEnd(ask: typeof askToSignIn) {
  askToSignIn = ask
}

/** Does the work, and once more after signing in again when the session had ended. */
async function withSession<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (!askToSignIn || !(error instanceof ApiError) || error.status !== 401) throw error
    await askToSignIn()
    return work()
  }
}

export const call = <T = { ok: true }>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) =>
  withSession(() => request<T>(method, `/admin${path}`, body))

// ── Uploads ──────────────────────────────────────────────────────────────────

type OnProgress = (share: number) => void

/** fetch cannot tell how much has been sent, so uploads go the older way. */
function send<T>(method: string, url: string, body: Blob | FormData, headers: Record<string, string>, on: OnProgress) {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(method, url)
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value)
    xhr.upload.onprogress = e => e.lengthComputable && on(e.loaded / e.total)
    xhr.onerror = () => reject(new ApiError(NO_ANSWER))
    xhr.onload = () => {
      let reply = null
      try {
        reply = JSON.parse(xhr.responseText)
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(reply)
      else reject(failure(xhr.status, reply))
    }
    xhr.send(body)
  })
}

const READY = /^image\/(png|jpeg|webp|gif|avif)$/
/** Vercel refuses larger requests at 4.5 MB. */
const LARGE = 3.5 * 1024 * 1024
/** The same as in the backend, which would shrink it to this anyway. */
const LONGEST_SIDE = 2000

/** A smaller copy of a large photo, and a WebP of a format that only this device can read, such as HEIC. */
async function prepare(file: File): Promise<Blob> {
  if ((READY.test(file.type) && file.size <= LARGE) || /gif|svg/.test(file.type)) return file
  try {
    const image = await createImageBitmap(file)
    const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale)
    canvas.height = Math.round(image.height * scale)
    const context = canvas.getContext('2d')!
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()
    const encode = (type: string) => new Promise<Blob | null>(done => canvas.toBlob(done, type, 0.92))
    const webp = await encode('image/webp')
    // Safari cannot write WebP and returns a PNG instead.
    return webp?.type === 'image/webp' ? webp : ((await encode('image/jpeg')) ?? file)
  } catch {
    return file // The backend says what is wrong with it.
  }
}

export function upload(file: File, on: OnProgress = () => {}): Promise<Media> {
  return withSession(async () => {
    if (file.type.startsWith('image/')) {
      const form = new FormData()
      form.append('file', await prepare(file), file.name)
      return send<Media>('POST', '/api/admin/images', form, {}, on)
    }
    // Other files can be large, so they go straight to Supabase.
    type Start = { url: string; headers: Record<string, string>; ticket: string }
    const start = await request<Start>('POST', '/admin/uploads', { name: file.name, size: file.size })
    await send('PUT', start.url, file, start.headers, on)
    return request<Media>('POST', '/admin/uploads/finish', { ticket: start.ticket })
  })
}
