'use client'
import { useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import FooterSocials from '@/components/FooterSocials'
import { openCommandPalette } from '@/components/CommandPalette'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'

const YEAR = 2026
const EASE = [0.16, 1, 0.3, 1] as const

export default function Footer() {
  const pathname = usePathname()
  const router = useRouter()
  const { db } = usePortfolioData()
  const { profile } = db
  const ctaRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: ctaRef,
    offset: ['start end', 'end start'],
  })
  const rawX = useTransform(scrollYProgress, [0, 1], [-42, 42])
  const watermarkX = useSpring(rawX, { stiffness: 120, damping: 26 })

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      try {
        window.history.pushState(null, '', '/')
      } catch {}
    } else {
      router.push('/')
    }
  }

  return (
    <footer className="relative w-full overflow-hidden border-t border-[--hairline]" role="contentinfo">
      {/* Full-Bleed Atmospheric Aurora Get-In-Touch CTA Band */}
      <section ref={ctaRef} className="relative w-full overflow-hidden">
        {/* Multi-Color Aurora Nebula Orbs matching Hero */}
        <div
          className="absolute -top-44 left-1/2 -translate-x-1/2 w-[920px] h-[500px] rounded-full blur-[130px] opacity-35 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, #a855f7 52%, transparent 78%)' }}
          aria-hidden="true"
        />
        <div
          className="absolute top-12 -left-24 w-[480px] h-[380px] rounded-full blur-[120px] opacity-25 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, #34d399 55%, transparent 78%)' }}
          aria-hidden="true"
        />
        <div
          className="absolute top-6 -right-24 w-[460px] h-[380px] rounded-full blur-[120px] opacity-25 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #f472b6 0%, #fb923c 55%, transparent 78%)' }}
          aria-hidden="true"
        />

        {/* Radial-Masked 48x48 Grid Lines */}
        <div
          className="absolute inset-0 cta-grid-bg pointer-events-none opacity-85"
          aria-hidden="true"
        />

        <div className="container-x relative z-10 pt-24 md:pt-32 pb-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, ease: EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full font-mono text-[11px] font-bold uppercase tracking-[0.2em] mb-6"
            style={{
              background: 'rgba(129, 140, 248, 0.14)',
              border: '1px solid rgba(129, 140, 248, 0.36)',
              color: '#818cf8',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" style={{ boxShadow: '0 0 10px #22d3ee' }} aria-hidden="true" />
            GET IN TOUCH
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: 0.06, ease: EASE }}
            className="text-[clamp(2.4rem,6vw,5.4rem)] font-bold leading-[0.96] tracking-[-0.04em] max-w-5xl mx-auto"
          >
            <span className="block text-[--text]">Have an AI system in mind?</span>
            <span className="block gradient-text mt-1">Let&apos;s build it.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
            className="text-[15px] sm:text-[16.5px] text-[--text-muted] max-w-xl mx-auto mt-6 mb-9"
          >
            Open to high-impact roles and technical advisory in multi-agent AI, hybrid RAG, and distributed systems.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <motion.a
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              href={safeHref(`mailto:${profile.email}`, { allowMailto: true })}
              className="btn btn-primary h-12 px-6 text-sm font-semibold"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <span>{profile.email}</span>
            </motion.a>

            <motion.a
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              href={safeHref(profile.linkedin)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost h-12 px-6 text-sm font-medium"
            >
              <span>Connect on LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </motion.a>
          </motion.div>
        </div>

        {/* Giant Outlined Edge-Clipped Watermark with Scroll Parallax */}
        <div
          className="relative z-10 w-full overflow-hidden text-center pointer-events-none select-none mt-4"
          aria-hidden="true"
        >
          <motion.div
            style={{ x: watermarkX }}
            className="cta-watermark-text font-extrabold uppercase text-[18.5vw] leading-[0.80] tracking-[-0.04em] whitespace-nowrap translate-y-[18%]"
          >
            LET&apos;S BUILD
          </motion.div>
        </div>
      </section>

      {/* Luminous Aurora Hairline Divider */}
      <div
        className="h-[1.5px] w-full opacity-55"
        style={{ background: 'linear-gradient(90deg, transparent, #6366f1, #a855f7, #22d3ee, #f472b6, transparent)' }}
        aria-hidden="true"
      />

      {/* Clean Minimal Copyright & Utility Strip */}
      <div className="relative z-10 bg-[--bg]">
        <div className="container-x py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12.5px] text-[--text-dim] order-2 sm:order-1">
            © {YEAR} {profile.name}. All rights reserved.
          </p>

          <div className="order-1 sm:order-2">
            <FooterSocials />
          </div>

          <div className="order-3 flex items-center gap-4 text-[12px] font-mono text-[--text-dim]">
            <button
              type="button"
              onClick={openCommandPalette}
              className="hover:text-[--brand] transition-colors cursor-pointer"
            >
              ⌘K Index
            </button>
            <Link href="/admin" className="hover:text-[--brand] transition-colors">
              Admin
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="hover:text-[--brand] transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              Top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
