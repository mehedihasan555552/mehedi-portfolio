'use client'
import { useRef, useCallback } from 'react'
import Image from 'next/image'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeImageSrc } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import me from '../../images/professional-mehedi.png'

/**
 * 3D-tilting 4:5 Portrait Card with spinning conic-gradient border, blurred outer aura,
 * dark editorial bottom scrim, and 3 floating glass stat pills at Z-depth.
 */
export default function HeroAvatar3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { db } = usePortfolioData()
  const { profile } = db

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springConfig = { stiffness: 170, damping: 24 }
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [9, -9]), springConfig)
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-11, 11]), springConfig)

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }, [mouseX, mouseY])

  const handlePointerLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
  }, [mouseX, mouseY])

  const customAvatar =
    profile.avatarImage && profile.avatarImage !== '/images/professional-mehedi.png'
      ? safeImageSrc(profile.avatarImage, '/images/professional-mehedi.png')
      : null

  const stat0 = profile.stats?.[0] || { value: '5+', label: 'years shipping' }
  const stat1 = profile.stats?.[1] || { value: '40+', label: 'systems shipped' }
  const stat2 = profile.stats?.[2] || { value: '99%', label: 'client satisfaction' }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.7, ease: ATELIER_EASE }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full max-w-[340px] sm:max-w-[375px] xl:max-w-[405px] mx-auto lg:ml-auto lg:mr-4 select-none py-4"
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative aspect-[4/5] w-full"
      >
        {/* Soft Blurred Conic Outer Glow */}
        <div
          className="absolute -inset-2 rounded-[34px] opacity-40 blur-2xl pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="w-[180%] h-[180%] -ml-[40%] -mt-[40%] animate-conic-spin"
            style={{
              background: 'conic-gradient(from 0deg, #6366f1, #22d3ee, #a855f7, #ec4899, #6366f1)',
            }}
          />
        </div>

        {/* Spinning 1.5px Conic Border Frame */}
        <div
          className="relative w-full h-full rounded-[30px] p-[1.5px] overflow-hidden shadow-2xl"
          style={{
            boxShadow: '0 28px 64px -16px rgba(0, 0, 0, 0.72)',
          }}
        >
          <div
            className="absolute -inset-[60%] animate-conic-spin pointer-events-none"
            style={{
              background: 'conic-gradient(from 0deg, #6366f1, #22d3ee, #a855f7, #ec4899, #6366f1)',
            }}
            aria-hidden="true"
          />

          {/* Inner Portrait Stage */}
          <div
            className="relative w-full h-full rounded-[28.5px] overflow-hidden group"
            style={{
              background:
                'radial-gradient(70% 55% at 20% 10%, #6925e7aa, transparent 60%), radial-gradient(60% 50% at 90% 0%, #22d3ee55, transparent 60%), linear-gradient(180deg, #14142a, #0a0a10)',
            }}
          >
            {customAvatar ? (
              <Image
                src={customAvatar}
                alt={`${profile.name} — ${profile.currentRole}`}
                fill
                priority
                unoptimized
                className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width:640px) 340px, 405px"
              />
            ) : (
              <Image
                src={me}
                alt={`${profile.name} — ${profile.currentRole}`}
                fill
                priority
                fetchPriority="high"
                quality={92}
                className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width:640px) 340px, 405px"
              />
            )}

            {/* Editorial Bottom Scrim + Identity Lockup */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(6, 6, 12, 0.94) 0%, rgba(6, 6, 12, 0.44) 34%, transparent 65%)',
              }}
              aria-hidden="true"
            />

            <div className="absolute bottom-6 left-6 right-6 z-10 text-left">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                {profile.name}
              </div>
              <div className="text-[22px] sm:text-2xl font-bold tracking-tight text-white leading-tight mt-0.5">
                {profile.firstName} {profile.lastName}
              </div>
              <div className="text-[13px] font-medium text-white/75 mt-0.5">
                {profile.currentRole} · {profile.currentCompany}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Glass Stat Pill 1 — Top Left */}
        <motion.div
          initial={{ opacity: 0, x: -20, scale: 0.85 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.25, ease: ATELIER_EASE }}
          className="hidden sm:flex items-center gap-2.5 absolute -left-8 xl:-left-11 top-10 px-4 py-2.5 rounded-2xl animate-wiggle pointer-events-none"
          style={{
            background: 'color-mix(in srgb, var(--bento-bg-solid) 86%, transparent)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(129, 140, 248, 0.42)',
            boxShadow: '0 14px 32px -8px rgba(99, 102, 241, 0.35)',
            transform: 'translateZ(60px)',
          }}
        >
          <span
            className="text-xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent"
            style={{ backgroundImage: 'linear-gradient(135deg, #818cf8, #c084fc)' }}
          >
            {stat0.value}
          </span>
          <span className="text-[11px] leading-[1.2] text-[--text-muted] max-w-[68px]">
            years shipping
          </span>
        </motion.div>

        {/* Floating Glass Stat Pill 2 — Middle Right */}
        <motion.div
          initial={{ opacity: 0, x: 20, scale: 0.85 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.38, ease: ATELIER_EASE }}
          className="hidden sm:flex items-center gap-2.5 absolute -right-6 xl:-right-10 top-[44%] px-4 py-2.5 rounded-2xl animate-wiggle pointer-events-none"
          style={{
            background: 'color-mix(in srgb, var(--bento-bg-solid) 86%, transparent)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(34, 211, 238, 0.42)',
            boxShadow: '0 14px 32px -8px rgba(34, 211, 238, 0.32)',
            transform: 'translateZ(88px)',
            animationDelay: '1.2s',
          }}
        >
          <span
            className="text-xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent"
            style={{ backgroundImage: 'linear-gradient(135deg, #22d3ee, #38bdf8)' }}
          >
            {stat1.value}
          </span>
          <span className="text-[11px] leading-[1.2] text-[--text-muted] max-w-[68px]">
            systems shipped
          </span>
        </motion.div>

        {/* Floating Glass Stat Pill 3 — Bottom Left */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.50, ease: ATELIER_EASE }}
          className="hidden sm:flex items-center gap-2.5 absolute -left-6 xl:-left-9 -bottom-4 px-4 py-2.5 rounded-2xl animate-wiggle pointer-events-none"
          style={{
            background: 'color-mix(in srgb, var(--bento-bg-solid) 86%, transparent)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(52, 211, 153, 0.42)',
            boxShadow: '0 14px 32px -8px rgba(52, 211, 153, 0.30)',
            transform: 'translateZ(72px)',
            animationDelay: '2.2s',
          }}
        >
          <span
            className="text-xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent"
            style={{ backgroundImage: 'linear-gradient(135deg, #34d399, #22d3ee)' }}
          >
            {stat2.value}
          </span>
          <span className="text-[11px] leading-[1.2] text-[--text-muted] max-w-[74px]">
            client satisfaction
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
