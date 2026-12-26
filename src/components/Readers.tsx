'use client'
import { useSyncExternalStore } from 'react'

let newest: Record<string, number> = {}
const listeners = new Set<() => void>()

/** The answer to every visit has the newest numbers, with this visit in them. */
export function showReaders(readers: Record<string, number>) {
  newest = readers
  listeners.forEach(tell => tell())
}

function subscribe(tell: () => void) {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

interface Props {
  slug: string
  /** From when the page was built, which is a few minutes ago at most. */
  known?: number
}

/** How many people have read an article. Nothing is there before the first one. */
export default function Readers({ slug, known = 0 }: Props) {
  const count = useSyncExternalStore(
    subscribe,
    () => Math.max(known, newest[slug] ?? 0),
    () => known
  )
  if (!count) return null
  return (
    <span className="readers">
      {' '}
      <span aria-hidden="true">·</span> {count.toLocaleString('en')} {count === 1 ? 'reader' : 'readers'}
    </span>
  )
}
