'use client'
import { useState, useEffect, useCallback, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from '@/context/ThemeContext'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'
import SocialIcon from './SocialIcon'
import { BrandLogo } from './BrandLogo'
import { openCommandPalette } from './CommandPalette'
import { ATELIER_EASE } from './Spatial3D'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'

const NAV_ITEMS = [
  { label: 'About', id: 'about' },
  { label: 'Architecture', id: 'architecture' },
  { label: 'Experience', id: 'experience' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Blog', id: 'blog', path: '/blog' },
  { label: 'Contact', id: 'contact' },
]

export const MehediLogo = BrandLogo

const ThemeButton = memo(function ThemeButton({
  theme, toggle,
}: { theme: string; toggle: (e?: React.MouseEvent) => void }) {
  const isDark = theme === 'dark'
  return (
    <motion.button
      whileHover={{ scale: 1.06, rotate: isDark ? 12 : -12 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      onClick={(e) => toggle(e)}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="relative w-9 h-9 rounded-xl glass-card grid place-items-center text-[--text-muted] hover:text-[--accent] overflow-hidden cursor-pointer"
    >
      <span className="relative block w-4 h-4 pointer-events-none">
        <svg
          className="absolute inset-0 w-4 h-4 transition-all duration-300"
          style={{
            opacity: isDark ? 1 : 0,
            transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.3)',
          }}
          fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4.5" />
          <path strokeLinecap="round" d="M12 2v2.4M12 19.6V22M4.22 4.22l1.7 1.7M18.08 18.08l1.7 1.7M2 12h2.4M19.6 12H22M4.22 19.78l1.7-1.7M18.08 5.92l1.7-1.7" />
        </svg>
        <svg
          className="absolute inset-0 w-4 h-4 transition-all duration-300"
          style={{
            opacity: isDark ? 0 : 1,
            transform: isDark ? 'rotate(90deg) scale(0.3)' : 'rotate(0deg) scale(1)',
          }}
          fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
      </span>
    </motion.button>
  )
})

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('')
  const [hovered, setHovered] = useState<string | null>(null)
  const [taglineIdx, setTaglineIdx] = useState(0)

  const { theme, toggle } = useTheme()
  const { db } = usePortfolioData()
  const { profile } = db
  const pathname = usePathname()
  const router = useRouter()

  const taglines = profile.navTaglines?.length
    ? profile.navTaglines
    : ['AGENTIC AI · LLM ARCHITECT']

  useEffect(() => {
    const id = window.setInterval(() => {
      setTaglineIdx(i => (i + 1) % taglines.length)
    }, 4500)
    return () => window.clearInterval(id)
  }, [taglines.length])

  useEffect(() => {
    if (pathname.startsWith('/blog')) {
      setActive('blog')
      setScrolled(true)
      return
    }
    if (pathname.startsWith('/projects')) {
      setActive('projects')
      setScrolled(true)
      return
    }

    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24)
        let current = ''
        for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
          const el = document.getElementById(NAV_ITEMS[i].id)
          if (el && window.scrollY >= el.offsetTop - 160) {
            current = NAV_ITEMS[i].id
            break
          }
        }
        setActive(current)
        ticking = false
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const navTo = useCallback((id: string, path?: string) => {
    setMenuOpen(false)
    if (pathname === '/') {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    if (path && (pathname.startsWith('/blog') || pathname.startsWith('/projects'))) {
      router.push(path)
    } else {
      router.push(`/#${id}`)
    }
  }, [pathname, router])

  const scrollToTop = useCallback((e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    setMenuOpen(false)
    if (pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      try {
        window.history.pushState(null, '', '/')
      } catch {}
      setActive('')
    } else {
      router.push('/')
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 50)
    }
  }, [pathname, router])

  const mobileSocials = [
    { href: safeHref(profile.linkedin), name: 'linkedin' as const, label: 'LinkedIn' },
    { href: safeHref(profile.github), name: 'github' as const, label: 'GitHub' },
    { href: safeHref(profile.twitter), name: 'twitter' as const, label: 'Twitter' },
  ]

  const currentIndicator = hovered || active

  return (
    <>
      {/* Floating Architectural Command Dock */}
      <motion.nav
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: ATELIER_EASE }}
        role="navigation"
        aria-label="Main navigation"
        className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none"
      >
        <div
          className="max-w-[1260px] mx-auto h-[64px] px-4 sm:px-5 rounded-2xl flex items-center justify-between gap-3 pointer-events-auto transition-all duration-300"
          style={{
            background: scrolled
              ? 'color-mix(in srgb, var(--surface) 88%, transparent)'
              : 'color-mix(in srgb, var(--surface) 68%, transparent)',
            backdropFilter: 'blur(18px) saturate(160%)',
            WebkitBackdropFilter: 'blur(18px) saturate(160%)',
            border: `1px solid ${scrolled ? 'var(--border-hi)' : 'var(--border)'}`,
            boxShadow: scrolled ? 'var(--sh-3), var(--ring-inset)' : 'var(--sh-1), var(--ring-inset)',
          }}
        >
          {/* Brand Lockup */}
          <Link
            href="/"
            onClick={scrollToTop}
            className="flex items-center gap-3 flex-shrink-0 group cursor-pointer"
            aria-label={`${profile.name} — Home`}
          >
            <MehediLogo size={40} />

            <div className="flex flex-col justify-center leading-none min-w-[172px] sm:min-w-[230px]">
              <span
                className="font-bold text-[18px] sm:text-[19.5px] tracking-[-0.025em]"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
              >
                {profile.brandName}
                <span className="editorial-serif text-[21px] sm:text-[22px] font-normal ml-[1px]" style={{ color: 'var(--accent)' }}>
                  {profile.brandHighlight}
                </span>
              </span>

              <div className="mt-1 flex items-center gap-1.5 h-[14px] overflow-hidden">
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: 'var(--emerald)' }}
                  aria-hidden="true"
                />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={taglineIdx}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.22 }}
                    className="text-[10px] sm:text-[10.5px] font-mono font-bold tracking-[0.14em] uppercase whitespace-nowrap text-[--text-dim]"
                  >
                    {taglines[taglineIdx % taglines.length]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </Link>

          {/* Desktop Center Navigation Rail with Spring layoutId Indicator */}
          <div
            className="hidden lg:flex items-center gap-0.5 relative px-1.5 py-1 rounded-xl"
            style={{
              background: 'var(--bg-2)',
              border: '1px solid var(--border)',
            }}
            onMouseLeave={() => setHovered(null)}
          >
            {NAV_ITEMS.map(item => {
              const isHighlighted = currentIndicator === item.id
              const isActive = active === item.id
              return (
                <a
                  key={item.id}
                  href={pathname === '/' ? `#${item.id}` : (item.path || `/#${item.id}`)}
                  onClick={e => { e.preventDefault(); navTo(item.id, item.path) }}
                  onMouseEnter={() => setHovered(item.id)}
                  onFocus={() => setHovered(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative z-10 px-3.5 py-1.5 text-[14px] font-semibold rounded-lg transition-colors duration-200"
                  style={{ color: isActive || isHighlighted ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="nav-active-capsule"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg -z-10"
                      style={{
                        background: 'var(--accent-soft)',
                        border: '1px solid var(--accent-line)',
                      }}
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                    />
                  )}
                  {item.label}
                </a>
              )
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={openCommandPalette}
              aria-label="Open quick command palette (Command+K)"
              className="hidden sm:inline-flex items-center gap-2 h-9 px-3 rounded-xl text-[12px] font-mono font-bold text-[--text-muted] hover:text-[--accent] transition-colors cursor-pointer"
              style={{
                background: 'var(--bg-2)',
                border: '1px solid var(--border)',
              }}
            >
              <svg className="w-3.5 h-3.5 opacity-80" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" d="m21 21-4.35-4.35" />
              </svg>
              <span className="hidden xl:inline">Index</span>
              <kbd
                className="px-1.5 py-0.5 rounded text-[10px]"
                style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
              >
                ⌘K
              </kbd>
            </motion.button>

            <ThemeButton theme={theme} toggle={toggle} />

            <motion.a
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="#contact"
              onClick={e => { e.preventDefault(); navTo('contact') }}
              className="hidden lg:inline-flex btn btn-primary text-[13.5px] font-bold py-2 px-4.5"
            >
              Collaborate ↗
            </motion.a>

            <button
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="lg:hidden relative z-[60] w-9 h-9 rounded-xl glass-card flex flex-col items-center justify-center gap-[5px] text-[--text] cursor-pointer"
            >
              <span
                className="block w-[17px] h-[1.5px] rounded-full bg-current origin-center transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(6.5px) rotate(45deg)' : 'none' }}
              />
              <span
                className="block w-[17px] h-[1.5px] rounded-full bg-current transition-opacity duration-200"
                style={{ opacity: menuOpen ? 0 : 1 }}
              />
              <span
                className="block w-[17px] h-[1.5px] rounded-full bg-current origin-center transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none' }}
              />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Staggered Framer Motion Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
              style={{
                background: 'color-mix(in srgb, var(--bg) 94%, transparent)',
                backdropFilter: 'blur(18px)',
              }}
            />

            <div className="relative flex flex-col items-center justify-center h-full px-6">
              {NAV_ITEMS.map((item, i) => (
                <motion.a
                  key={item.id}
                  initial={{ opacity: 0, y: 18, rotateX: 12 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.32, delay: i * 0.04, ease: ATELIER_EASE }}
                  style={{
                    transformPerspective: 900,
                    fontFamily: 'var(--font-display)',
                    color: active === item.id ? 'var(--accent)' : 'var(--text)',
                  }}
                  href={pathname === '/' ? `#${item.id}` : (item.path || `/#${item.id}`)}
                  onClick={e => { e.preventDefault(); navTo(item.id, item.path) }}
                  className="relative py-2.5 text-[28px] font-bold tracking-tight"
                >
                  <span className="mr-3 text-xs font-mono font-bold align-middle text-[--text-dim]">
                    0{i + 1}
                  </span>
                  {item.label}
                </motion.a>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.32 }}
                className="flex items-center gap-3 mt-7"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    openCommandPalette()
                  }}
                  className="btn btn-ghost text-sm px-5 py-3 font-mono"
                >
                  ⌘K Quick Jump
                </button>
                <a
                  href="#contact"
                  onClick={e => { e.preventDefault(); navTo('contact') }}
                  className="btn btn-primary text-sm font-bold px-7 py-3"
                >
                  Collaborate
                </a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.38 }}
                className="flex gap-3 mt-6"
              >
                {mobileSocials.map(s => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-11 h-11 rounded-xl glass-card grid place-items-center text-[--text-muted] hover:text-[--accent]"
                  >
                    <SocialIcon name={s.name} />
                  </a>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
