'use client'
import { useEffect } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'

/**
 * Full-site Framer Motion scroll-progress ribbon + lightweight .tilt-3d pointer fallback.
 */
export default function SiteEffects() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let pointerQueued = false
    let lastEvent: PointerEvent | null = null
    let activeTiltTarget: HTMLElement | null = null

    const paintPointer = () => {
      pointerQueued = false
      const e = lastEvent
      if (!e) return

      const targetEl = e.target as Element | null
      const tiltTarget = targetEl?.closest?.('.tilt-3d') as HTMLElement | null

      if (activeTiltTarget && activeTiltTarget !== tiltTarget) {
        activeTiltTarget.style.setProperty('--rx', '0deg')
        activeTiltTarget.style.setProperty('--ry', '0deg')
        activeTiltTarget.style.setProperty('--tz', '0px')
      }

      if (tiltTarget) {
        activeTiltTarget = tiltTarget
        const rect = tiltTarget.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        const cx = rect.width * 0.5
        const cy = rect.height * 0.5
        const dx = (px - cx) / Math.max(1, cx)
        const dy = (py - cy) / Math.max(1, cy)

        tiltTarget.style.setProperty('--rx', `${(-dy * 5.5).toFixed(2)}deg`)
        tiltTarget.style.setProperty('--ry', `${(dx * 5.5).toFixed(2)}deg`)
        tiltTarget.style.setProperty('--tz', '6px')
        tiltTarget.style.setProperty('--mx', `${px.toFixed(0)}px`)
        tiltTarget.style.setProperty('--my', `${py.toFixed(0)}px`)
      } else {
        activeTiltTarget = null
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      lastEvent = e
      if (pointerQueued) return
      pointerQueued = true
      requestAnimationFrame(paintPointer)
    }

    const onPointerLeave = () => {
      if (activeTiltTarget) {
        activeTiltTarget.style.setProperty('--rx', '0deg')
        activeTiltTarget.style.setProperty('--ry', '0deg')
        activeTiltTarget.style.setProperty('--tz', '0px')
        activeTiltTarget = null
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <motion.div
      id="scroll-progress"
      className="scroll-progress"
      style={{ scaleX, transformOrigin: 'left' }}
      aria-hidden="true"
    />
  )
}
