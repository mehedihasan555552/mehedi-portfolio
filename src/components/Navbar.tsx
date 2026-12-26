'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/hooks/useTheme'
import { SECTIONS } from '@/lib/site'
import { BrandLogo } from './BrandLogo'
import Icon from './Icon'

/** Loaded the first time someone opens it, so it costs nothing on page load. */
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false })

const hrefFor = (id: string) => (id === 'blog' ? '/blog' : `/#${id}`)

interface Props {
  name: string
  email: string
  github: string
  linkedin: string
}

export default function Navbar({ name, email, github, linkedin }: Props) {
  const pathname = usePathname()
  const { theme, toggle } = useTheme()
  const menu = useRef<HTMLDialogElement>(null)
  const [section, setSection] = useState('')
  const [palette, setPalette] = useState<'unloaded' | 'open' | 'closed'>('unloaded')

  // Which section of the home page is on screen.
  useEffect(() => {
    if (pathname !== '/') return
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setSection(entry.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    document.querySelectorAll('main > section[id]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(p => (p === 'open' ? 'closed' : 'open'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const isCurrent = (id: string) => {
    if (id === 'blog' && pathname.startsWith('/blog')) return 'page' as const
    if (id === 'projects' && pathname.startsWith('/projects')) return 'true' as const
    return pathname === '/' && section === id ? ('true' as const) : undefined
  }

  // On the home page these links only scroll, so there is nothing to fetch ahead of time.
  const prefetch = pathname === '/' ? false : null

  const themeLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`

  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" prefetch={prefetch} className="brand" aria-label={`${name}, home`}>
          <BrandLogo />
          <span>{name}</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {SECTIONS.filter(s => s.nav).map(s => (
            <Link
              key={s.id}
              href={hrefFor(s.id)}
              prefetch={s.id === 'blog' ? null : prefetch}
              aria-current={isCurrent(s.id)}
            >
              {s.label}
            </Link>
          ))}
        </nav>

        <div className="site-tools">
          <button type="button" className="tool" onClick={() => setPalette('open')} aria-label="Search the site">
            <Icon name="search" />
          </button>
          <button type="button" className="tool theme-toggle" onClick={toggle} aria-label={themeLabel}>
            <Icon name="sun" />
            <Icon name="moon" />
          </button>
          <button
            type="button"
            className="tool menu-button"
            onClick={() => menu.current?.showModal()}
            aria-label="Open menu"
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        className="menu"
        aria-label="Menu"
        onClick={e => {
          // Following any link, including one on the same page, closes the menu.
          if ((e.target as HTMLElement).closest('a')) menu.current?.close()
        }}
      >
        <div className="menu-top">
          <span>{name}</span>
          <button type="button" className="tool" onClick={() => menu.current?.close()} aria-label="Close menu">
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label="Menu">
          {SECTIONS.map(s => (
            <Link key={s.id} href={hrefFor(s.id)} prefetch={false} aria-current={isCurrent(s.id)}>
              {s.label}
            </Link>
          ))}
        </nav>
        <p className="menu-links">
          <a href={`mailto:${email}`}>Email</a>
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
        </p>
      </dialog>

      {palette !== 'unloaded' && (
        <CommandPalette
          open={palette === 'open'}
          onClose={() => setPalette('closed')}
          email={email}
          github={github}
          linkedin={linkedin}
        />
      )}
    </header>
  )
}
