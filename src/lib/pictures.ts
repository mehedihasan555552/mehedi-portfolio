import 'server-only'
import { unstable_cache } from 'next/cache'
import { readSize } from './picture-size'

/** `mark` changes when the file behind an address does. */
export type Measured = [width: number, height: number, mark: string]

const DAY = 24 * 3600

const measure = unstable_cache(
  async (src: string): Promise<Measured> => {
    // The first bytes are enough, so the rest is never loaded.
    const response = await fetch(src, {
      headers: { Range: 'bytes=0-65535' },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    const size = response.ok ? readSize(new Uint8Array(await response.arrayBuffer())) : null
    if (!size) throw new Error(`The size of ${src} could not be read (${response.status}).`) // Tried again next time.
    return [...size, (response.headers.get('etag') ?? '').replace(/\W|^W/g, '').slice(0, 8)]
  },
  ['picture'],
  { revalidate: DAY }
)

/** The size of a picture on another server, or null when it cannot be read. Never fails. */
export const sizeOf = (src: string): Promise<Measured | null> =>
  /^https?:/.test(src) ? measure(src).catch(() => null) : Promise.resolve(null)
