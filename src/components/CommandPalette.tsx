'use client'
import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePathname, useRouter } from 'next/navigation'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { useTheme } from '@/context/ThemeContext'
import { safeHref } from '@/lib/sanitize'

interface CommandItem {
  id: string
  group: 'Sections' | 'Actions' | 'Projects' | 'Playbooks'
  title: string
  subtitle?: string
  shortcut?: string
  run: () => void
}

export function openCommandPalette() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mehedi:open-cmd'))
  }
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const [copiedNotice, setCopiedNotice] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const pathname = usePathname()
  const router = useRouter()
  const { db } = usePortfolioData()
  const { theme, toggle } = useTheme()

  const isPrivilegedRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/visitors')

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActiveIdx(0)
  }, [])

  const navigateSection = useCallback(
    (id: string, path?: string) => {
      close()
      if (pathname === '/') {
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
          return
        }
      }
      if (path) {
        router.push(path)
      } else {
        router.push(`/#${id}`)
      }
    },
    [close, pathname, router]
  )

  const items = useMemo<CommandItem[]>(() => {
    const sections: CommandItem[] = [
      { id: 'sec-hero', title: 'Top / Hero Overview', subtitle: 'Spatial portrait & live telemetry console', group: 'Sections', shortcut: '00', run: () => navigateSection('hero') },
      { id: 'sec-about', title: 'Who I Am & 3D Holodeck', subtitle: 'Background, stats & multi-agent topology', group: 'Sections', shortcut: '01', run: () => navigateSection('about') },
      { id: 'sec-arch', title: 'System Design & AI Architecture', subtitle: 'Interactive 3D production blueprints', group: 'Sections', shortcut: '02', run: () => navigateSection('architecture') },
      { id: 'sec-exp', title: 'Professional Experience', subtitle: 'Career dossier & engineering impact', group: 'Sections', shortcut: '03', run: () => navigateSection('experience') },
      { id: 'sec-skills', title: 'Skills & 3D Constellation Sphere', subtitle: 'Core proficiencies & full tech matrix', group: 'Sections', shortcut: '04', run: () => navigateSection('skills') },
      { id: 'sec-proj', title: 'Featured Projects & Systems', subtitle: 'Production case studies & benchmarks', group: 'Sections', shortcut: '05', run: () => navigateSection('projects') },
      { id: 'sec-blog', title: 'Engineering Insights & Blog', subtitle: 'Deep technical playbooks', group: 'Sections', shortcut: '06', run: () => navigateSection('blog', '/blog') },
      { id: 'sec-edu', title: 'Education & Certifications', subtitle: 'Academic journey & credentials', group: 'Sections', shortcut: '07', run: () => navigateSection('education') },
      { id: 'sec-contact', title: 'Get In Touch', subtitle: 'Direct inquiry console & global beacon', group: 'Sections', shortcut: '08', run: () => navigateSection('contact') },
    ]

    const actions: CommandItem[] = [
      {
        id: 'act-theme',
        title: `Switch to ${theme === 'dark' ? 'Alabaster Light' : 'Celestial Midnight'} Mode`,
        subtitle: 'Toggle studio visual theme',
        group: 'Actions',
        shortcut: 'Theme',
        run: () => {
          toggle()
          close()
        },
      },
      {
        id: 'act-email',
        title: `Copy Email (${db.profile.email})`,
        subtitle: 'Copy direct contact email to clipboard',
        group: 'Actions',
        shortcut: 'Copy',
        run: async () => {
          try {
            await navigator.clipboard.writeText(db.profile.email)
            setCopiedNotice(true)
            setTimeout(() => setCopiedNotice(false), 2000)
          } catch {}
          close()
        },
      },
      {
        id: 'act-github',
        title: 'Open GitHub Profile',
        subtitle: db.profile.github,
        group: 'Actions',
        shortcut: 'Ext ↗',
        run: () => {
          window.open(safeHref(db.profile.github), '_blank', 'noopener,noreferrer')
          close()
        },
      },
      {
        id: 'act-linkedin',
        title: 'Open LinkedIn Profile',
        subtitle: db.profile.linkedin,
        group: 'Actions',
        shortcut: 'Ext ↗',
        run: () => {
          window.open(safeHref(db.profile.linkedin), '_blank', 'noopener,noreferrer')
          close()
        },
      },
      {
        id: 'act-admin',
        title: 'Open Admin CMS Studio',
        subtitle: 'Manage portfolio data, blogs & telemetry',
        group: 'Actions',
        shortcut: 'CMS',
        run: () => {
          close()
          router.push('/admin')
        },
      },
    ]

    const projects: CommandItem[] = db.projects.map(p => ({
      id: `proj-${p.id}`,
      title: p.title,
      subtitle: `${p.category} · ${p.tagline}`,
      group: 'Projects',
      shortcut: p.year,
      run: () => {
        close()
        router.push(`/projects/${p.id}`)
      },
    }))

    const playbooks: CommandItem[] = db.blogs.map(b => ({
      id: `blog-${b.slug}`,
      title: b.title,
      subtitle: `${b.category} · ${b.readingTime}`,
      group: 'Playbooks',
      shortcut: 'Read',
      run: () => {
        close()
        router.push(`/blog/${b.slug}`)
      },
    }))

    return [...sections, ...actions, ...projects, ...playbooks]
  }, [db.blogs, db.profile.email, db.profile.github, db.profile.linkedin, db.projects, close, navigateSection, router, theme, toggle])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 14)
    return items.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    )
  }, [items, query])

  useEffect(() => {
    setActiveIdx(0)
  }, [query, open])

  useEffect(() => {
    if (isPrivilegedRoute) return

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(v => !v)
        return
      }
      if (!open) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx(i => (filtered.length ? (i + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault()
        filtered[activeIdx].run()
      }
    }

    const onOpenCmd = () => setOpen(true)

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mehedi:open-cmd', onOpenCmd)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mehedi:open-cmd', onOpenCmd)
    }
  }, [activeIdx, close, filtered, isPrivilegedRoute, open])

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 40)
      return () => window.clearTimeout(id)
    }
  }, [open])

  if (isPrivilegedRoute) return null

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={close}
            className="fixed inset-0 z-[95] flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="glass-card border-beam w-full max-w-2xl overflow-hidden shadow-2xl"
              style={{ borderRadius: '18px' }}
            >
              {/* Search Header */}
              <div
                className="flex items-center gap-3 px-4 py-3.5 border-b"
                style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
              >
                <svg
                  className="w-4 h-4 text-[--accent] flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path strokeLinecap="round" d="m21 21-4.35-4.35" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Jump to sections, 3D blueprints, projects, or playbooks..."
                  className="cmd-input flex-1 bg-transparent outline-none text-[14.5px] font-medium text-[--text] placeholder:text-[--text-dim] border-0 !shadow-none"
                />
                <button
                  type="button"
                  onClick={close}
                  className="px-2 py-1 rounded text-[11px] font-mono font-bold text-[--text-dim] hover:text-[--text] border border-[--border] cursor-pointer"
                >
                  ESC
                </button>
              </div>

              {/* Command List */}
              <div className="max-h-[54vh] overflow-y-auto p-2 space-y-1">
                {filtered.length > 0 ? (
                  filtered.map((item, idx) => {
                    const selected = idx === activeIdx
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => item.run()}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer"
                        style={{
                          background: selected ? 'var(--accent-soft)' : 'transparent',
                          border: selected ? '1px solid var(--accent-line)' : '1px solid transparent',
                        }}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                              style={{
                                background: 'var(--bg-2)',
                                color: selected ? 'var(--accent)' : 'var(--text-dim)',
                                border: '1px solid var(--border)',
                              }}
                            >
                              {item.group}
                            </span>
                            <span
                              className="text-[14px] font-bold truncate"
                              style={{ color: selected ? 'var(--accent)' : 'var(--text)' }}
                            >
                              {item.title}
                            </span>
                          </div>
                          {item.subtitle && (
                            <div className="text-[12px] text-[--text-dim] truncate mt-0.5 pl-1">
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                        {item.shortcut && (
                          <span className="text-[11px] font-mono font-bold text-[--text-dim] flex-shrink-0">
                            {item.shortcut}
                          </span>
                        )}
                      </button>
                    )
                  })
                ) : (
                  <div className="py-10 text-center text-sm font-mono text-[--text-dim]">
                    No matching commands for &quot;{query}&quot;
                  </div>
                )}
              </div>

              {/* Footer Hints */}
              <div
                className="flex items-center justify-between px-4 py-2.5 border-t text-[11px] font-mono text-[--text-dim]"
                style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
              >
                <div className="flex items-center gap-3">
                  <span>↑↓ navigate</span>
                  <span>↵ open</span>
                </div>
                <span style={{ color: 'var(--accent)' }}>STUDIO COMMAND INDEX</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clipboard Toast */}
      <AnimatePresence>
        {copiedNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 right-6 z-[96] px-4 py-2.5 rounded-xl glass-card border-beam text-xs font-mono font-bold"
            style={{ color: 'var(--accent)' }}
          >
            ✓ Copied {db.profile.email} to clipboard
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
