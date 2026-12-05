'use client'
import { useEffect } from 'react'

/**
 * Single shared rAF pointer tracker for all cursor-tracked .bento-card, .spotlight, and .tilt-3d cards.
 *
 * Updates CSS custom properties via a dedicated CSSOM stylesheet targeting :hover elements instead of
 * mutating React-managed DOM nodes' inline `style` attributes. This prevents React hydration mismatches
 * on lazy `next/dynamic` or Framer Motion cards while keeping style recalculation scoped strictly to the
 * single currently hovered element.
 */
export default function SiteEffects() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const styleEl = document.createElement('style')
    styleEl.setAttribute('data-site-effects', 'pointer')
    document.head.appendChild(styleEl)

    const sheet = styleEl.sheet
    if (!sheet) {
      styleEl.remove()
      return
    }

    const spotRuleIndex = sheet.insertRule(
      '.bento-card:hover, .spotlight:hover { --mx: 50%; --my: 50%; }',
      sheet.cssRules.length
    )
    const tiltRuleIndex = sheet.insertRule(
      '.tilt-3d:hover { --rx: 0deg; --ry: 0deg; --tz: 0px; --mx: 50%; --my: 50%; }',
      sheet.cssRules.length
    )

    const spotRule = sheet.cssRules[spotRuleIndex] as CSSStyleRule
    const tiltRule = sheet.cssRules[tiltRuleIndex] as CSSStyleRule

    let pointerQueued = false
    let lastEvent: PointerEvent | null = null

    const paintPointer = () => {
      pointerQueued = false
      const e = lastEvent
      if (!e) return

      const targetEl = e.target as Element | null

      // 1. Update cursor spotlight coordinates on closest .bento-card or .spotlight
      const spotTarget = targetEl?.closest?.('.bento-card, .spotlight') as HTMLElement | null
      if (spotTarget) {
        const rect = spotTarget.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        spotRule.style.setProperty('--mx', `${px.toFixed(0)}px`)
        spotRule.style.setProperty('--my', `${py.toFixed(0)}px`)
      }

      // 2. Update 3D tilt on closest .tilt-3d
      const tiltTarget = targetEl?.closest?.('.tilt-3d') as HTMLElement | null
      if (tiltTarget) {
        const rect = tiltTarget.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        const cx = rect.width * 0.5
        const cy = rect.height * 0.5
        const dx = (px - cx) / Math.max(1, cx)
        const dy = (py - cy) / Math.max(1, cy)

        tiltRule.style.setProperty('--rx', `${(-dy * 4.5).toFixed(2)}deg`)
        tiltRule.style.setProperty('--ry', `${(dx * 4.5).toFixed(2)}deg`)
        tiltRule.style.setProperty('--tz', '5px')
        tiltRule.style.setProperty('--mx', `${px.toFixed(0)}px`)
        tiltRule.style.setProperty('--my', `${py.toFixed(0)}px`)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e
      if (pointerQueued) return
      pointerQueued = true
      requestAnimationFrame(paintPointer)
    }

    const onPointerLeave = () => {
      tiltRule.style.setProperty('--rx', '0deg')
      tiltRule.style.setProperty('--ry', '0deg')
      tiltRule.style.setProperty('--tz', '0px')
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      styleEl.remove()
    }
  }, [])

  return null
}
