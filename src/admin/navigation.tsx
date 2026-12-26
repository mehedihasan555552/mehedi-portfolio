'use client'
import { usePathname } from 'next/navigation'
import { useLayoutEffect } from 'react'

let moved = false

/** Opens another part of the admin. Everything is already here, so this needs no request. */
export function go(href: string, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', href)
  moved = !replace
}

/** After a move, the new part starts at its top and screen readers announce its heading. */
export function useArrival() {
  const path = usePathname()
  useLayoutEffect(() => {
    if (!moved) return
    moved = false
    scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('.admin h1')?.focus({ preventScroll: true })
  }, [path])
  return path
}

export function To({ href, onClick, ...props }: React.ComponentProps<'a'> & { href: string }) {
  return (
    <a
      {...props}
      href={href}
      onClick={e => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        go(href)
      }}
    />
  )
}
