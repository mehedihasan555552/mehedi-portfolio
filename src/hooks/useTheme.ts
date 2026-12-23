'use client'
import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

function apply(next: Theme) {
  root().classList.toggle('dark', next === 'dark')
  try {
    localStorage.setItem('theme', next)
  } catch {}
}

/** Dusk falls from the top of the page; daylight rises from the bottom. */
export function toggleTheme() {
  const next: Theme = root().classList.contains('dark') ? 'light' : 'dark'
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !document.startViewTransition) {
    apply(next)
    return
  }
  root().dataset.sky = next
  const transition = document.startViewTransition(() => apply(next))
  transition.finished.finally(() => delete root().dataset.sky)
}

/** The class on <html> is the single source of truth, set before paint by the inline script. */
export function useTheme(): { theme: Theme; toggle: () => void } {
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    () => (root().classList.contains('dark') ? 'dark' : 'light'),
    () => 'light'
  )
  return { theme, toggle: toggleTheme }
}
