'use client'
import { useCallback, useEffect, useState, useRef, memo } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion'
import SocialIcon from './SocialIcon'
import HeroAvatar3D from './HeroAvatar3D'
import HeroAuroraCanvas from './HeroAuroraCanvas'
import { ATELIER_EASE } from './Spatial3D'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'

const HERO_TITLES = [
  { label: 'Senior AI/ML Engineer', accent: '#67e8f9' },
  { label: 'LLM Engineer', accent: '#f5d0fe' },
  { label: 'System Design', accent: '#fde047' },
  { label: 'Multi-Agent RAG', accent: '#6ee7b7' },
]

const CyclingHeadline = memo(function CyclingHeadline({
  idx,
}: {
  idx: number
}) {
  return (
    <span className="relative block h-[1.28em] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          initial={{ opacity: 0, y: '38%' }}
          animate={{ opacity: 1, y: '0%' }}
          exit={{ opacity: 0, y: '-38%' }}
          transition={{ duration: 0.42, ease: ATELIER_EASE }}
          className="block hero-gradient-text whitespace-nowrap leading-[1.2]"
        >
          {HERO_TITLES[idx].label}
        </motion.span>
      </AnimatePresence>
    </span>
  )
})

const HERO_STAGGER = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
}

const HERO_ITEM = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.56, ease: ATELIER_EASE },
  },
}

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const { db } = usePortfolioData()
  const { profile } = db
  const [titleIdx, setTitleIdx] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setTitleIdx(prev => (prev + 1) % HERO_TITLES.length)
    }, 3000)
    return () => window.clearInterval(id)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const watermarkX = useSpring(useTransform(scrollYProgress, [0, 1], [0, -70]), {
    stiffness: 120,
    damping: 26,
  })
  const portraitY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 36]), {
    stiffness: 120,
    damping: 26,
  })

  const handleScroll = useCallback(
    (id: string) => (e: React.MouseEvent) => {
      e.preventDefault()
      scrollTo(id)
    },
    []
  )

  const socials = [
    { href: safeHref(profile.github), name: 'github' as const, label: 'GitHub', color: '#818cf8' },
    { href: safeHref(profile.linkedin), name: 'linkedin' as const, label: 'LinkedIn', color: '#22d3ee' },
    { href: safeHref(profile.twitter), name: 'twitter' as const, label: 'Twitter / X', color: '#c084fc' },
    { href: safeHref(`mailto:${profile.email}`, { allowMailto: true }), name: 'email' as const, label: 'Email', color: '#34d399' },
  ]

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero section"
      className="relative w-full min-h-[min(calc(100svh-1rem),980px)] flex flex-col justify-between overflow-hidden"
    >
      {/* Interactive WebGL Silky Aurora Fluid Background */}
      <HeroAuroraCanvas />

      {/* Main Full-Width Asymmetric Hero Grid */}
      <div className="container-x relative z-10 flex-1 flex items-center pt-28 pb-10 lg:pt-32 lg:pb-12">
        <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-14 lg:gap-10 items-center">
          {/* LEFT DISPLAY COLUMN with Staggered Framer Motion Choreography */}
          <motion.div
            variants={HERO_STAGGER}
            initial="hidden"
            animate="show"
            className="min-w-0"
          >
            {/* Now Building Glass Pill */}
            <motion.div variants={HERO_ITEM} className="mb-7">
              <motion.a
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                href="#experience"
                onClick={handleScroll('experience')}
                className="announce-badge group hover:border-[--border-hi] transition-colors"
              >
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold"
                  style={{
                    background: 'rgba(16, 185, 129, 0.16)',
                    color: 'var(--emerald)',
                  }}
                >
                  <span className="status-dot" aria-hidden="true" />
                  Now building
                </span>
                <span className="text-[12.5px] text-[--text-muted] group-hover:text-[--text] transition-colors truncate max-w-[230px] sm:max-w-none">
                  {profile.currentCompany}: Human-AI teammates &amp; LLM systems
                </span>
                <span
                  className="text-[--brand] transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  →
                </span>
              </motion.a>
            </motion.div>

            {/* Massive 3-Line Display H1 with High-Contrast Luminous Cycling Roles */}
            <motion.h1
              variants={HERO_ITEM}
              className="font-extrabold tracking-[-0.04em] mb-6"
            >
              <span className="block text-[clamp(2.6rem,5.2vw,5.4rem)] leading-[1.02] text-[--text]">
                {profile.firstName} {profile.lastName}
              </span>
              <span className="block text-[clamp(1.85rem,4.1vw,4.35rem)] mt-1">
                <CyclingHeadline idx={titleIdx} />
              </span>
              <span className="block text-[clamp(1.75rem,3.6vw,3.8rem)] leading-[1.08] hero-stroke-text mt-0.5">
                Building AI that ships.
              </span>
            </motion.h1>

            {/* Interactive Core Title Pills (shows all 4 specialties at once & syncs with headline) */}
            <motion.div variants={HERO_ITEM} className="flex flex-wrap items-center gap-2 mb-6">
              {HERO_TITLES.map((item, i) => {
                const active = titleIdx === i
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setTitleIdx(i)}
                    className="relative isolate inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11.5px] font-mono font-semibold transition-all duration-200 cursor-pointer"
                    style={{
                      color: active ? '#ffffff' : 'var(--text-muted)',
                      border: active ? '1px solid transparent' : '1px solid var(--hairline-strong)',
                      background: active ? 'var(--pill-active-bg)' : 'color-mix(in srgb, var(--bento-bg-solid) 65%, transparent)',
                      boxShadow: active ? 'var(--pill-active-sh)' : 'none',
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{
                        background: active ? '#ffffff' : item.accent,
                        boxShadow: active ? '0 0 8px #ffffff' : `0 0 8px ${item.accent}`,
                      }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </motion.div>

            {/* Crisp Accurate Bio Copy */}
            <motion.p
              variants={HERO_ITEM}
              className="text-[15.5px] sm:text-[17px] leading-[1.7] text-[--text-muted] max-w-xl 2xl:max-w-2xl mb-8 font-normal"
            >
              I&apos;m {profile.firstName}, a Senior AI/ML &amp; LLM Engineer with {profile.yearsExperience} years
              taking AI products from system design to production: Multi-Agent RAG pipelines,
              LangGraph DAGs, fault-tolerant LLM gateways, and high-throughput Python backends.
            </motion.p>

            {/* Vibrant Aurora CTA + Glass CTA + Animated Social Icons */}
            <motion.div variants={HERO_ITEM} className="flex flex-wrap items-center gap-3">
              <motion.a
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                href="#experience"
                onClick={handleScroll('experience')}
                className="btn btn-primary h-12 px-7 text-sm font-semibold"
              >
                <span>View experience</span>
                <span aria-hidden="true">→</span>
              </motion.a>

              <motion.a
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                href="#architecture"
                onClick={handleScroll('architecture')}
                className="btn btn-ghost h-12 px-6 text-sm font-medium"
              >
                <svg className="w-4 h-4 text-[--cyber]" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
                <span>3D Blueprints</span>
              </motion.a>

              <div className="flex items-center gap-1.5 ml-1">
                {socials.map(s => (
                  <motion.a
                    key={s.name}
                    whileHover={{ y: -3, scale: 1.12 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    href={s.href}
                    target={s.name === 'email' ? undefined : '_blank'}
                    rel={s.name === 'email' ? undefined : 'noopener noreferrer'}
                    aria-label={s.label}
                    className="w-10 h-10 rounded-full grid place-items-center text-[--text-muted] hover:text-[--text] border border-transparent hover:border-[--hairline-strong] hover:bg-[--accent-soft] transition-colors"
                  >
                    {s.name === 'email' ? (
                      <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden="true">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    ) : (
                      <SocialIcon name={s.name} className="w-[18px] h-[18px]" />
                    )}
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT 3D PORTRAIT COLUMN with Subtle Scroll Parallax */}
          <motion.div
            style={{ y: portraitY }}
            className="w-full flex justify-center lg:justify-end"
          >
            <HeroAvatar3D />
          </motion.div>
        </div>
      </div>

      {/* Giant Edge-Clipped Signature Watermark with Scroll Parallax */}
      <div
        className="relative z-10 w-full overflow-hidden text-center pointer-events-none select-none mt-2"
        aria-hidden="true"
      >
        <motion.div
          style={{ x: watermarkX }}
          className="hero-watermark-text font-extrabold uppercase text-[13vw] leading-[0.82] tracking-[-0.04em] whitespace-nowrap translate-y-[18%]"
        >
          {profile.firstName} {profile.lastName}
        </motion.div>
      </div>
    </section>
  )
}
