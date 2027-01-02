'use client'
import { useSyncExternalStore } from 'react'
import { MONTHS } from '@/lib/posts'

const numbers = new Intl.NumberFormat('en-GB')
export const count = (n: number) => numbers.format(n)
export const plural = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`

export function bytes(size: number) {
  if (size < 1000) return `${size} bytes`
  if (size < 1e6) return `${Math.round(size / 1000)} KB`
  return `${(size / 1e6).toFixed(size < 1e7 ? 1 : 0)} MB`
}

/** "2 min 10 s". From ten minutes on, the seconds say nothing. */
export function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = Math.round(seconds % 60)
  const inHours = [minutes >= 60 && `${Math.floor(minutes / 60)} h`, minutes % 60 > 0 && `${minutes % 60} min`]
  const parts = [...inHours, minutes < 10 && rest > 0 && `${rest} s`].filter(Boolean)
  // A number stays on the same line as what it counts.
  return (parts.join(' ') || '0 s').replaceAll(' ', '\u00a0')
}

export const percent = (share: number) => `${Math.round(share * 100)}%`

/** Browsers do not agree on every name, so what shows one needs suppressHydrationWarning. */
const regions = new Intl.DisplayNames(['en'], { type: 'region' })
export const country = (code: string) => (code ? (regions.of(code) ?? code) : 'Unknown')

const languages = new Intl.DisplayNames(['en'], { type: 'language' })
export const language = (code: string) => (code ? (languages.of(code) ?? code) : 'Unknown')

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** For a calendar day such as "2026-12-26", which is the same day everywhere. */
export function shortDay(date: string) {
  const day = new Date(date)
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`
}
export const longDay = (date: string) => `${WEEKDAYS[new Date(date).getUTCDay()]} ${shortDay(date)}`

const full = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
export const fullDate = (iso: string | number) => full.format(new Date(iso))

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

function ago(iso: string): string {
  const seconds = (Date.now() - Date.parse(iso)) / 1000
  if (seconds < 45) return 'just now'
  if (seconds < 3600) return relative.format(-Math.round(seconds / 60), 'minute')
  if (seconds < 86_400) return relative.format(-Math.round(seconds / 3600), 'hour')
  if (seconds < 7 * 86_400) return relative.format(-Math.round(seconds / 86_400), 'day')
  return full.format(new Date(iso)).split(',')[0]
}

const never = () => () => {}

/** False while React takes over the page from the server, which does not know the reader's time zone. */
const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false
  )

/** "⌘K" on a Mac, "Ctrl+K" elsewhere. */
export function useShortcut() {
  const hydrated = useHydrated()
  const mac = !hydrated || /Mac|iPhone|iPad/.test(navigator.platform)
  return (key: string) => (mac ? `⌘${key}` : `Ctrl+${key}`)
}

/** "3 min", for something that still goes on. */
function lasting(iso: string): string {
  const seconds = (Date.now() - Date.parse(iso)) / 1000
  return seconds < 60 ? 'just came' : `for ${duration(Math.floor(seconds / 60) * 60)}`
}

/** A moment in the reader's own time zone: how long ago, `since` when it lasts, or with `full`, the date and time. */
export function When({ at, full, since }: { at: string; full?: boolean; since?: boolean }) {
  const hydrated = useHydrated()
  return (
    <time dateTime={at} title={hydrated && !full ? fullDate(at) : undefined}>
      {hydrated ? (full ? fullDate(at) : since ? lasting(at) : ago(at)) : '\u00a0'}
    </time>
  )
}
