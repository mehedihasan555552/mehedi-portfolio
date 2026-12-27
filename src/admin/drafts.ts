'use client'
import { useSyncExternalStore } from 'react'

/** Unsaved work stays in this browser, so a closed tab or a crash costs nothing. */
export interface Kept<T = unknown> {
  draft: T
  /** Which version of the entry the changes were made to. */
  seen?: string
  at: number
  /** What filled it in, when it was not typed. */
  from?: string
}

const PREFIX = 'admin-draft:'
const none: string[] = []
let ids: string[] | null = null
const listeners = new Set<() => void>()

function list(): string[] {
  if (ids) return ids
  try {
    ids = Object.keys(localStorage).flatMap(key => (key.startsWith(PREFIX) ? [key.slice(PREFIX.length)] : []))
  } catch {
    ids = none
  }
  return ids
}

export function readDraft<T>(id: string): Kept<T> | null {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + id) ?? 'null')
  } catch {
    return null
  }
}

export function keepDraft(id: string, kept: Kept | null) {
  try {
    if (kept) localStorage.setItem(PREFIX + id, JSON.stringify(kept))
    else localStorage.removeItem(PREFIX + id)
  } catch {} // Storage is full or switched off. The page itself still has the work.
  if (list().includes(id) === Boolean(kept)) return
  ids = null
  listeners.forEach(tell => tell())
}

/** The entries with unsaved work, such as "blogs/my-article". */
export const useDrafts = () =>
  useSyncExternalStore(
    listener => {
      const elsewhere = () => {
        ids = null
        listener()
      }
      listeners.add(listener)
      addEventListener('storage', elsewhere)
      return () => {
        listeners.delete(listener)
        removeEventListener('storage', elsewhere)
      }
    },
    list,
    () => none
  )
