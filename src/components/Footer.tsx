'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import FooterSocials from '@/components/FooterSocials'
import { MehediLogo } from '@/components/Navbar'
import { openCommandPalette } from '@/components/CommandPalette'
import { SpatialCard3D, MotionReveal3D } from '@/components/Spatial3D'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'

const YEAR = 2026
const QUICK_LINKS = [
  { label: 'About', href: '/#about' },
  { label: 'System Design', href: '/#architecture' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Skills & 3D', href: '/#skills' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'Education', href: '/#education' },
  { label: 'Contact', href: '/#contact' },
]

export default function Footer() {
  const pathname = usePathname()
  const router = useRouter()
  const { db } = usePortfolioData()
  const { profile } = db

  const contactItems = [
    { value: profile.email,          href: safeHref(`mailto:${profile.email}`, { allowMailto: true }) },
    { value: profile.phoneSecondary, href: safeHref(`tel:${profile.phoneSecondary.replace(/[^+\d]/g, '')}`, { allowTel: true }) },
    { value: profile.location,       href: null },
  ]

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      try {
        window.history.pushState(null, '', '/')
      } catch {}
    } else {
      router.push('/')
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 50)
    }
  }

  return (
    <footer className="relative overflow-hidden" role="contentinfo" style={{ borderTop: '1px solid var(--border)' }}>
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[240px] pointer-events-none opacity-25 blur-[96px]"
        style={{ background: 'radial-gradient(ellipse, var(--accent) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div className="container-x pt-14 pb-10 relative">

        {/* 3D Editorial Colophon CTA Banner */}
        <SpatialCard3D
          reveal
          intensity={4}
          lift={-3}
          className="glass-card border-beam atelier-reticle p-6 sm:p-8 mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[--accent] mb-2">
              23.8103° N, 90.4125° E · ARCHITECTURAL STUDIO
            </div>
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
            >
              Building deterministic{' '}
              <span className="editorial-serif text-[1.15em] gradient-text font-normal">
                intelligence
              </span>{' '}
              at scale.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <motion.a
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href={safeHref(`mailto:${profile.email}`, { allowMailto: true })}
              className="btn btn-primary text-xs sm:text-sm py-2.5 px-5"
            >
              Email Mehedi ↗
            </motion.a>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={openCommandPalette}
              className="btn btn-ghost text-xs sm:text-sm py-2.5 px-4 font-mono"
            >
              ⌘K Command Index
            </motion.button>
          </div>
        </SpatialCard3D>

        <div className="grid md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <MotionReveal3D delay={0.05} className="space-y-4">
            <Link
              href="/"
              onClick={scrollToTop}
              className="inline-flex items-center gap-3.5 group cursor-pointer"
              aria-label={`${profile.name} — Back to top`}
            >
              <MehediLogo size={42} />
              <span>
                <span
                  className="block font-bold text-[19px] tracking-[-0.02em] leading-tight transition-colors duration-200 group-hover:text-[--accent]"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
                >
                  {profile.brandName}
                  <span className="editorial-serif text-[22px] font-normal" style={{ color: 'var(--accent)' }}>
                    {profile.brandHighlight}
                  </span>
                </span>
                <span className="block text-[10.5px] font-mono font-bold tracking-[0.14em] uppercase text-[--text-dim] mt-1">
                  {profile.navTaglines?.[0] || 'AGENTIC AI · LLM ARCHITECT'}
                </span>
              </span>
            </Link>

            <p className="text-[15px] font-normal leading-relaxed text-[--text-muted]">
              Designing deterministic multi-agent workflows, hybrid RAG pipelines, and resilient Python backends.
            </p>

            <div className="announce-badge font-bold">
              <span className="status-dot" aria-hidden="true" />
              {profile.heroBadge}
            </div>
          </MotionReveal3D>

          {/* Quick links */}
          <MotionReveal3D delay={0.12}>
            <nav aria-label="Footer navigation">
              <h3 className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[--text-muted] mb-5">
                <span className="w-1 h-3.5 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                Studio Directory
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {QUICK_LINKS.map(l => (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="group inline-flex items-center gap-2 text-[14.5px] font-semibold text-[--text-muted] hover:text-[--accent] transition-colors duration-200"
                  >
                    <span
                      className="w-1 h-1 rounded-full flex-shrink-0 transition-all duration-300 group-hover:w-3"
                      style={{ background: 'currentColor', opacity: 0.5 }}
                      aria-hidden="true"
                    />
                    {l.label}
                  </Link>
                ))}
              </div>
            </nav>
          </MotionReveal3D>

          {/* Contact */}
          <MotionReveal3D delay={0.18}>
            <h3 className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[--text-muted] mb-5">
              <span className="w-1 h-3.5 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
              Direct Channels
            </h3>
            <address className="not-italic space-y-2.5">
              {contactItems.map(item => (
                <div key={item.value}>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-[14.5px] font-semibold text-[--text-muted] hover:text-[--accent] transition-colors duration-200 break-all"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="text-[14.5px] font-medium text-[--text-muted]">{item.value}</span>
                  )}
                </div>
              ))}
            </address>
          </MotionReveal3D>
        </div>

        <div
          className="h-px w-full mb-8"
          style={{ background: 'linear-gradient(90deg, transparent, var(--border) 18%, var(--border) 82%, transparent)' }}
          aria-hidden="true"
        />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
          <p className="text-[12.5px] font-mono font-semibold text-[--text-dim] order-2 sm:order-1">
            © {YEAR} {profile.name} · All rights reserved.
          </p>

          <div className="order-1 sm:order-2">
            <FooterSocials />
          </div>

          <div className="order-3 flex items-center gap-4">
            <Link
              href="/admin"
              className="text-[12px] font-mono font-bold text-[--text-dim] hover:text-[--accent] transition-colors"
            >
              Admin CMS
            </Link>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-[12px] font-mono font-bold text-[--text-muted] hover:text-[--accent] transition-colors duration-200 group cursor-pointer"
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <svg
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  )
}
