import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/lib/site'

/**
 * Sends API requests on to the Django backend. The browser only ever talks to this site, so the session
 * cookie belongs to it and no other origin has to be allowed.
 */

/** Only what the backend needs. The visitor's other cookies stay here. */
const PASSED_ON = ['accept', 'accept-encoding', 'content-length', 'content-type', 'origin', 'sec-fetch-site']

/** Where the visitor is, as far as Vercel can tell from the network. Missing on any other host. */
const PLACE = ['country', 'city', 'latitude', 'longitude']

/** The first header that is there wins. The hosts that set these replace whatever a visitor sent. */
const ADDRESS = ['x-vercel-forwarded-for', 'cf-connecting-ip', 'x-real-ip', 'x-forwarded-for']

export function proxy(request: NextRequest) {
  const { API_URL, API_KEY } = process.env
  if (!API_URL || !API_KEY) {
    const error = 'The backend is not connected yet. Set API_URL and API_KEY in the environment of this site.'
    return NextResponse.json({ error, code: 'not_connected' }, { status: 503 })
  }

  const headers = new Headers({ 'x-api-key': API_KEY })
  const pass = (name: string, value: string | null | undefined) => value && headers.set(name, value)

  for (const name of PASSED_ON) pass(name, request.headers.get(name))
  for (const name of PLACE) pass(`x-client-${name}`, request.headers.get(`x-vercel-ip-${name}`))
  pass('x-client-region', request.headers.get('x-vercel-ip-country-region'))

  const address = ADDRESS.map(name => request.headers.get(name)).find(Boolean)
  pass('x-client-ip', address?.split(',')[0].trim())

  const session = request.cookies.get(SESSION_COOKIE)?.value
  pass('cookie', session && `${SESSION_COOKIE}=${session}`)

  const { pathname, search } = request.nextUrl
  return NextResponse.rewrite(new URL(pathname + search, API_URL), { request: { headers } })
}

export const config = {
  // /media only exists while developing without Supabase.
  matcher: ['/api/auth/:path*', '/api/admin/:path*', '/api/visits', '/api/contact', '/media/:path*'],
}
