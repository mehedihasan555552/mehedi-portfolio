'use client'
import React, { useRef } from 'react'
import {
  motion,
  useSpring,
  useTransform,
  useScroll,
  type HTMLMotionProps,
} from 'framer-motion'

export const ATELIER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

interface SpatialCard3DProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode
  intensity?: number
  lift?: number
  glare?: boolean
  reveal?: boolean
  revealDelay?: number
}

/**
 * SpatialCard3D — Ultra-lightweight Framer Motion 3D card.
 * Uses Framer Motion for GPU-composited viewport reveals & hover springs,
 * and delegates 3D pointer tilt + glare to SiteEffects' single shared rAF listener (.tilt-3d).
 */
export function SpatialCard3D({
  children,
  className = '',
  style,
  intensity: _intensity = 6,
  lift = -4,
  glare = true,
  reveal = false,
  revealDelay = 0,
  ...rest
}: SpatialCard3DProps) {
  return (
    <motion.div
      initial={reveal ? { opacity: 0, y: 20, rotateX: 5 } : undefined}
      whileInView={reveal ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
      viewport={reveal ? { once: true, margin: '-40px' } : undefined}
      whileHover={{ y: lift }}
      transition={{ duration: 0.48, delay: revealDelay, ease: ATELIER_EASE }}
      style={{
        transformPerspective: 1050,
        ...style,
      }}
      className={`relative tilt-3d ${className}`}
      {...rest}
    >
      {glare && <div className="tilt-glare" aria-hidden="true" />}
      {children}
    </motion.div>
  )
}

/**
 * ScrollDepth3D — Subtle scroll-linked 3D depth parallax for floating hero/about badges.
 */
export function ScrollDepth3D({
  children,
  className = '',
  offset = 18,
}: {
  children: React.ReactNode
  className?: string
  offset?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useSpring(useTransform(scrollYProgress, [0, 1], [offset, -offset]), {
    stiffness: 120,
    damping: 26,
  })

  return (
    <div ref={ref} style={{ perspective: 1000 }} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  )
}

/**
 * MotionReveal3D — Fast viewport 3D entrance wrapper powered by Framer Motion.
 */
export function MotionReveal3D({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'right' | 'scale'
}) {
  const initial =
    direction === 'left'
      ? { opacity: 0, x: -22, rotateY: 4 }
      : direction === 'right'
        ? { opacity: 0, x: 22, rotateY: -4 }
        : direction === 'scale'
          ? { opacity: 0, scale: 0.96, rotateX: 4 }
          : { opacity: 0, y: 20, rotateX: 4 }

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.52, delay, ease: ATELIER_EASE }}
      style={{ transformPerspective: 1050 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
