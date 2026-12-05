'use client'
import { useState, useEffect, useCallback, memo } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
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
  { label: 'Home', id: 'hero' },
  { label: 'Experience', id: 'experience' },
  { label: 'Architecture', id: 'architecture' },
  { label: 'Projects', id: 'projects' },
  { label: 'Toolbox', id: 'skills' },
  { label: 'Blog', id: 'blog', path: '/blog' },
  { label: 'Education', id: 'education' },
]

export const MehediLogo = BrandLogo

const ThemeButton = memo(function ThemeButton({
  theme, toggle,
}: { theme: string; toggle: (e?: React.MouseEvent) => void }) {
  const isDark = theme === 'dark'
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      onClick={(e) => toggle(e)}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      className="relative w-9 h-9 rounded-full grid place-items-center text-[--text-muted] hover:text-[--text] hover:bg-[--hairline] transition-colors cursor-pointer"
    >
      <span className="relative block w-[17px] h-[17px] pointer-events-none">
        <svg
          className="absolute inset-0 w-[17px] h-[17px] transition-all duration-300"
          style={{
            opacity: isDark ? 0 : 1,
            transform: isDark ? 'rotate(-90deg) scale(0.3)' : 'rotate(0deg) scale(1)',
          }}
          fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4.5" />
          <path strokeLinecap="round" d="M12 2v2.2M12 19.8V22M4.22 4.22l1.6 1.6M18.18 18.18l1.6 1.6M2 12h2.2M19.8 12H22M4.22 19.78l1.6-1.6M18.18 5.82l1.6-1.6" />
        </svg>
        <svg
          className="absolute inset-0 w-[17px] h-[17px] transition-all duration-300"
          style={{
            opacity: isDark ? 1 : 0,
            transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(90deg) scale(0.3)',
          }}
          fill="none" stroke="currentColor" strokeWidth={1.85} viewBox="0 0 24 24" aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
        </svg>
      </span>
    </motion.button>
  )
})

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('hero')

  const { theme, toggle } = useTheme()
  const { db } = usePortfolioData()
  const { profile } = db
  const pathname = usePathname()
  const router = useRouter()

  const { scrollYProgress } = useScroll()
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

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
        const y = window.scrollY
        setScrolled(y > 32)
        if (y < 240) {
          setActive('hero')
        } else {
          let current = 'hero'
          for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
            const el = document.getElementById(NAV_ITEMS[i].id)
            if (el && y >= el.offsetTop - 180) {
              current = NAV_ITEMS[i].id
              break
            }
          }
          setActive(current)
        }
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
    if (id === 'hero') {
      if (pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setActive('hero')
        return
      }
      router.push('/')
      return
    }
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
      setActive('hero')
    } else {
      router.push('/')
    }
  }, [pathname, router])

  const mobileSocials = [
    { href: safeHref(profile.linkedin), name: 'linkedin' as const, label: 'LinkedIn' },
    { href: safeHref(profile.github), name: 'github' as const, label: 'GitHub' },
    { href: safeHref(profile.twitter), name: 'twitter' as const, label: 'Twitter' },
  ]

  return (
    <>
      {/* Morphing Unscrolled Full-Width Bar -> Centered Floating Glass Pill */}
      <header
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 pointer-events-none"
      >
        <div
          className={`relative mx-auto h-14 rounded-full flex items-center justify-between gap-3 pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
            scrolled
              ? 'max-w-5xl pl-4 pr-2'
              : 'max-w-[100rem] px-2 md:px-4 xl:px-10'
          }`}
          style={{
            background: scrolled ? 'var(--bento-bg)' : 'transparent',
            backdropFilter: scrolled ? 'blur(20px) saturate(150%)' : 'none',
            WebkitBackdropFilter: scrolled ? 'blur(20px) saturate(150%)' : 'none',
            border: scrolled ? '1px solid var(--hairline-strong)' : '1px solid transparent',
            boxShadow: scrolled ? 'var(--sh-2)' : 'none',
          }}
        >
          {/* Left Brand Monogram (+ Name when unscrolled) */}
          <Link
            href="/"
            onClick={scrollToTop}
            className="flex items-center gap-2.5 flex-shrink-0 group cursor-pointer"
            aria-label={`${profile.name} — Home`}
          >
            <BrandLogo size={26} />
            <span
              className={`font-semibold text-[15px] tracking-[-0.015em] whitespace-nowrap transition-all duration-300 overflow-hidden ${
                scrolled ? 'max-w-0 opacity-0' : 'max-w-[180px] opacity-100'
              }`}
              style={{ color: 'var(--text)' }}
            >
              {profile.firstName} {profile.lastName}
            </span>
          </Link>

          {/* Center Floating Navigation Pill */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full"
            style={{
              background: scrolled
                ? 'transparent'
                : 'color-mix(in srgb, var(--bg-2) 55%, transparent)',
              backdropFilter: scrolled ? 'none' : 'blur(16px)',
              WebkitBackdropFilter: scrolled ? 'none' : 'blur(16px)',
              border: scrolled ? '1px solid transparent' : '1px solid var(--hairline)',
            }}
          >
            {NAV_ITEMS.map(item => {
              const isActive = active === item.id
              return (
                <a
                  key={item.id}
                  href={item.id === 'hero' ? '/' : (pathname === '/' ? `#${item.id}` : (item.path || `/#${item.id}`))}
                  onClick={e => { e.preventDefault(); navTo(item.id, item.path) }}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative isolate px-4 py-1.5 text-[14px] font-medium rounded-full transition-colors duration-200 whitespace-nowrap"
                  style={{
                    color: isActive ? 'var(--pill-active-fg)' : 'var(--text-muted)',
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-capsule"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full z-0"
                      style={{
                        background: 'var(--pill-active-bg)',
                        boxShadow: 'var(--pill-active-sh)',
                      }}
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              )
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <a
              href={safeHref(profile.github)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="hidden sm:grid w-9 h-9 rounded-full place-items-center text-[--text-muted] hover:text-[--text] hover:bg-[--hairline] transition-colors"
            >
              <SocialIcon name="github" className="w-[17px] h-[17px]" />
            </a>

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open command palette (Command+K)"
              title="Quick Jump (⌘K)"
              className="hidden sm:grid w-9 h-9 rounded-full place-items-center text-[--text-muted] hover:text-[--text] hover:bg-[--hairline] transition-colors cursor-pointer"
            >
              <svg className="w-[16px] h-[16px]" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <path strokeLinecap="round" d="m20.5 20.5-4.1-4.1" />
              </svg>
            </button>

            <ThemeButton theme={theme} toggle={toggle} />

            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              href="#contact"
              onClick={e => { e.preventDefault(); navTo('contact') }}
              className="hidden lg:inline-flex items-center gap-1.5 h-10 pl-4 pr-3.5 ml-1 btn btn-primary text-[13.5px] font-semibold"
            >
              <span>Let&apos;s talk</span>
              <span aria-hidden="true" className="text-xs">↗</span>
            </motion.a>

            <button
              onClick={() => setMenuOpen(v => !v)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="lg:hidden relative z-[60] w-9 h-9 rounded-full border border-[--hairline-strong] bg-[--bento-bg] flex flex-col items-center justify-center gap-[5px] text-[--text] cursor-pointer"
            >
              <span
                className="block w-[16px] h-[1.5px] rounded-full bg-current origin-center transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(6.5px) rotate(45deg)' : 'none' }}
              />
              <span
                className="block w-[16px] h-[1.5px] rounded-full bg-current transition-opacity duration-200"
                style={{ opacity: menuOpen ? 0 : 1 }}
              />
              <span
                className="block w-[16px] h-[1.5px] rounded-full bg-current origin-center transition-transform duration-300"
                style={{ transform: menuOpen ? 'translateY(-6.5px) rotate(-45deg)' : 'none' }}
              />
            </button>
          </div>

          {/* Razor-Thin Colorful Aurora Scroll Progress Line */}
          <motion.div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] origin-left pointer-events-none transition-opacity duration-300"
            style={{
              scaleX: progressScaleX,
              opacity: scrolled ? 1 : 0,
              background: 'linear-gradient(90deg, #6366f1, #a855f7, #22d3ee, #34d399, #f472b6)',
            }}
          />
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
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
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
              style={{
                background: 'color-mix(in srgb, var(--bg) 94%, transparent)',
                backdropFilter: 'blur(20px)',
              }}
            />

            <div className="relative flex flex-col items-center justify-center h-full px-6">
              {NAV_ITEMS.map((item, i) => (
                <motion.a
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.28, delay: i * 0.035, ease: ATELIER_EASE }}
                  style={{ color: active === item.id ? 'var(--brand)' : 'var(--text)' }}
                  href={item.id === 'hero' ? '/' : (pathname === '/' ? `#${item.id}` : (item.path || `/#${item.id}`))}
                  onClick={e => { e.preventDefault(); navTo(item.id, item.path) }}
                  className="py-2.5 text-[26px] font-bold tracking-tight"
                >
                  <span className="mr-3 text-xs font-mono text-[--text-dim]">
                    0{i}
                  </span>
                  {item.label}
                </motion.a>
              ))}

              <div className="flex items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    openCommandPalette()
                  }}
                  className="btn btn-ghost text-sm px-5 py-2.5"
                >
                  ⌘K Quick Jump
                </button>
                <a
                  href="#contact"
                  onClick={e => { e.preventDefault(); navTo('contact') }}
                  className="btn btn-primary text-sm px-6 py-2.5"
                >
                  Let&apos;s talk ↗
                </a>
              </div>

              <div className="flex gap-3 mt-6">
                {mobileSocials.map(s => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-10 h-10 rounded-full border border-[--hairline-strong] grid place-items-center text-[--text-muted] hover:text-[--text]"
                  >
                    <SocialIcon name={s.name} />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
