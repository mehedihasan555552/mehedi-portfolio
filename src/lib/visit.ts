/**
 * Follows how the site is read: which pages, for how long, how far, and what is pressed on them. The backend shortens
 * the address, and tells people from robots. See "Visitors" in the README for everything that is sent.
 */

const NUMBER = 'mehedi_unique_visitor_id_v1'
/** What the backend counts by network, because the browser keeps nothing or asks not to be followed. */
const NOBODY = 'vis-anon'

/** The first sign of life comes early: who is still here then is really looking. */
const FIRST = 4000
const NEXT = 30_000
/** Without any movement for this long, nobody reads. */
const STILL = 60_000
/** Then the page was only forgotten, and the signs of life stop. */
const FORGOTTEN = 10 * 60_000

/** The number of this browser. The admin reads it too, so the owner does not count as a visitor. */
export function visitorNumber(): string {
  if ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl) return NOBODY
  try {
    const known = localStorage.getItem(NUMBER) ?? ''
    if (/^[\w-]{4,64}$/.test(known)) return known
    const made = `vis-${id().slice(0, 18)}`
    localStorage.setItem(NUMBER, made)
    return made
  } catch {
    return NOBODY
  }
}

/** randomUUID only exists on https. */
function id(): string {
  if (crypto.randomUUID) return crypto.randomUUID()
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')
}

/** Links in apps and ads often carry a mark of where they were opened. */
const MARKS: Record<string, string> = {
  fbclid: 'facebook', igsh: 'instagram', igshid: 'instagram', li_fat_id: 'linkedin', gclid: 'google', twclid: 'x', ttclid: 'tiktok',
}

/** Where somebody came from. Only the first page of a tab knows. */
function origin() {
  const query = new URLSearchParams(location.search)
  const mark = Object.keys(MARKS).find(name => query.has(name))
  let referrer = ''
  try {
    const { hostname, host } = new URL(document.referrer)
    if (host !== location.host) referrer = hostname
  } catch {}
  return {
    referrer,
    tag: query.get('utm_source') ?? query.get('ref') ?? (mark && !referrer ? MARKS[mark] : ''),
    campaign: query.get('utm_campaign') ?? '',
  }
}

interface Action {
  kind: 'link' | 'email' | 'phone' | 'file' | 'copy' | 'message'
  label: string
  target: string
}

/** What a click was about, unless it only leads to another page of this site. */
function actionOf(element: Element): Action | null {
  const button = element.closest<HTMLElement>('[data-tell]')
  if (button) return { kind: 'copy', label: button.dataset.tell!, target: '' }
  const link = element.closest<HTMLAnchorElement>('a[href]')
  if (!link) return null
  const label = (link.getAttribute('aria-label') || link.textContent || link.querySelector('img')?.alt || '').trim().slice(0, 120)
  const target = link.href.slice(0, 300)
  if (link.protocol === 'mailto:') return { kind: 'email', label, target }
  if (link.protocol === 'tel:') return { kind: 'phone', label, target }
  if (/\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(link.pathname)) return { kind: 'file', label, target }
  return /^https?:$/.test(link.protocol) && link.host !== location.host ? { kind: 'link', label, target } : null
}

let isFirst = true
let tellNow: ((action: Action) => void) | null = null

/** For what is not a click, such as a message that was sent. */
export const tell = (action: Action) => tellNow?.(action)

/** Follows one page until the function that it returns is called. */
export function follow(path: string, onReaders: (readers: Record<string, number>) => void): () => void {
  const view = id()
  const stop = new AbortController()
  const on = (target: EventTarget, names: string[], run: (e: Event) => void) =>
    names.forEach(name => target.addEventListener(name, run, { passive: true, capture: true, signal: stop.signal }))

  let time = 0
  let since = performance.now()
  let moved = since
  let depth = 0
  let acted = false
  let isHere = !document.hidden
  let isKnown = false
  let actions: Action[] = []
  let timer = 0
  let looking = 0

  /** Adds the time since the last call, without what came after the last movement. */
  const count = () => {
    const now = performance.now()
    if (isHere) time += Math.max(0, Math.min(now, moved + STILL) - since)
    since = now
  }

  /** How far down somebody has come, in percent of the text. */
  const look = () => {
    looking = 0
    const { top, height } = (document.querySelector('.article .prose, .case') ?? document.body).getBoundingClientRect()
    if (height) depth = Math.max(depth, Math.min(100, Math.round(((innerHeight - top) / height) * 100)))
  }

  const send = (left = false) => {
    if (!isKnown) return
    count()
    const body = JSON.stringify({ view, seconds: Math.round(time / 1000), depth, acted, left, actions })
    actions = []
    // Plain text on purpose: Safari reads a Blob too late when the page goes away, and then sends nothing.
    navigator.sendBeacon('/api/visits/progress', body)
  }

  const beat = () => {
    if (isHere && performance.now() - moved < FORGOTTEN) send()
    timer = window.setTimeout(beat, NEXT)
  }

  const onMove = () => {
    count()
    moved = performance.now()
  }
  // A page can scroll by itself, to the heading in its address. The rest only happens when somebody is there.
  on(window, ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'], e => {
    if (e.isTrusted) acted = true
    onMove()
  })
  on(window, ['scroll'], () => {
    onMove()
    looking ||= window.setTimeout(look, 200)
  })
  /** Browsers announce twice that somebody leaves, in no fixed order. It is reported once. */
  const onView = (isSeen: boolean) => {
    if (isSeen === isHere) return
    count()
    isHere = isSeen
    if (isSeen) onMove()
    send(!isSeen)
  }
  on(document, ['visibilitychange'], () => onView(!document.hidden))
  on(window, ['pagehide'], () => onView(false))
  on(window, ['pageshow'], () => onView(!document.hidden))
  const press = (action: Action | null) => {
    if (!action) return
    actions.push(action)
    send()
  }
  on(document, ['click'], e => press(e.target instanceof Element ? actionOf(e.target) : null))
  tellNow = press

  const record = async () => {
    const body = {
      visitorId: visitorNumber(),
      view,
      path,
      ...(isFirst && origin()),
      screen: `${screen.width}x${screen.height}`,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      touch: navigator.maxTouchPoints > 1,
    }
    isFirst = false
    try {
      const headers = { 'Content-Type': 'application/json' }
      const response = await fetch('/api/visits', { method: 'POST', headers, body: JSON.stringify(body), keepalive: true })
      const { readers } = await response.json()
      isKnown = response.ok
      if (stop.signal.aborted) return send() // The next page was faster than this answer.
      if (readers) onReaders(readers)
      look()
      timer = window.setTimeout(beat, FIRST)
    } catch {} // The page works without being counted.
  }

  // The browser does this when it has nothing else to do. Not every one knows how to say that.
  const wait = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1200))
  const cancel = window.cancelIdleCallback ?? window.clearTimeout
  const waiting = wait(record, { timeout: 3000 })

  return () => {
    cancel(waiting)
    clearTimeout(timer)
    clearTimeout(looking)
    count()
    isHere = false
    send(document.hidden)
    stop.abort()
  }
}
