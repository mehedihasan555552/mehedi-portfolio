import 'server-only'
import { cache } from 'react'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { inOrder } from './posts'

/** Everything built from the content carries this tag. /api/revalidate clears it after a save. */
export const CONTENT_TAG = 'content'

/** Only matters when the call to /api/revalidate gets lost. A change then shows up within this many seconds. */
const RECHECK = 300

/**
 * The content from the backend. Without API_URL the site is built from src/data instead.
 *
 * A failure is thrown on purpose. While the site runs, visitors keep getting the last good page. During a
 * build, it stops the build, which is better than publishing the built-in content over the real one.
 */
async function loadContent(): Promise<PortfolioDatabase> {
  const { API_URL, API_KEY = '' } = process.env
  if (!API_URL) return DEFAULT_DB
  const response = await fetch(new URL('/api/content', API_URL), {
    headers: { 'x-api-key': API_KEY },
    next: { tags: [CONTENT_TAG], revalidate: RECHECK },
  }).catch(cause => {
    // Errors with a digest are how Next talks to itself.
    throw 'digest' in cause ? cause : new Error(`The backend at ${API_URL} did not answer.`, { cause })
  })
  if (!response.ok) {
    const reply = await response.json().catch(() => null)
    const reason = response.status === 401 ? 'API_KEY is not the one that the backend has.' : reply?.error
    throw new Error(`The backend did not return the content (${response.status}). ${reason ?? ''}`)
  }
  return response.json()
}

/** Per-request memo, so a page and its metadata read it once. */
export const getPortfolio = cache(loadContent)

export const getPosts = cache(async () => inOrder((await getPortfolio()).blogs))

/** The number of readers of each article, by its address. A page never fails because of it. */
export const getReaders = cache(async (): Promise<Record<string, number>> => {
  const { API_URL, API_KEY = '' } = process.env
  if (!API_URL) return {}
  const response = await fetch(new URL('/api/readers', API_URL), {
    headers: { 'x-api-key': API_KEY },
    next: { revalidate: RECHECK },
  }).catch(cause => {
    if ('digest' in cause) throw cause
    return null
  })
  return response?.ok ? response.json() : {}
})
