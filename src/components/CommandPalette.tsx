'use client'
import { useRouter } from 'next/navigation'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '@/hooks/useTheme'
import { SECTIONS } from '@/lib/site'
import Icon from './Icon'

interface Entry {
  group: 'Sections' | 'Projects' | 'Articles' | 'Actions'
  title: string
  note?: string
  run: () => void
}

interface SearchIndex {
  projects: { id: string; title: string; tagline: string }[]
  posts: { slug: string; title: string; category: string }[]
}

interface Props {
  open: boolean
  onClose: () => void
  email: string
  github: string
  linkedin: string
}

export default function CommandPalette({ open, onClose, email, github, linkedin }: Props) {
  const router = useRouter()
  const { theme, toggle } = useTheme()
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState<SearchIndex>({ projects: [], posts: [] })
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const needle = useDeferredValue(query.trim().toLowerCase())

  useEffect(() => {
    fetch('/search-index')
      .then(r => r.json())
      .then(setIndex)
      .catch(() => {}) // Sections and actions still work without it.
  }, [])

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    if (!open && dialog.current?.open) dialog.current.close()
  }, [open])

  const entries = useMemo<Entry[]>(() => {
    const go = (href: string) => () => {
      onClose()
      router.push(href)
    }
    const visit = (href: string) => () => {
      onClose()
      window.open(href, '_blank', 'noopener,noreferrer')
    }
    return [
      ...SECTIONS.map(s => ({ group: 'Sections' as const, title: s.label, run: go(`/#${s.id}`) })),
      ...index.projects.map(p => ({
        group: 'Projects' as const,
        title: p.title,
        note: p.tagline,
        run: go(`/projects/${p.id}`),
      })),
      ...index.posts.map(p => ({
        group: 'Articles' as const,
        title: p.title,
        note: p.category,
        run: go(`/blog/${p.slug}`),
      })),
      {
        group: 'Actions',
        title: copied ? 'Email address copied' : 'Copy email address',
        note: email,
        run: () => {
          navigator.clipboard.writeText(email).then(
            () => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1800)
            },
            () => {}
          )
        },
      },
      { group: 'Actions', title: 'Open LinkedIn', run: visit(linkedin) },
      { group: 'Actions', title: 'Open GitHub', run: visit(github) },
      {
        group: 'Actions',
        title: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`,
        run: () => {
          onClose()
          toggle()
        },
      },
      { group: 'Actions', title: 'Open the admin', run: go('/admin') },
    ]
  }, [index, email, github, linkedin, theme, toggle, copied, onClose, router])

  const results = useMemo(
    () =>
      needle
        ? entries.filter(e => `${e.title} ${e.note ?? ''} ${e.group}`.toLowerCase().includes(needle))
        : entries,
    [entries, needle]
  )
  const current = Math.min(active, results.length - 1)

  const move = (to: number) => {
    const next = (to + results.length) % results.length
    setActive(next)
    list.current?.querySelector(`#cmd-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') move(current + 1)
    else if (e.key === 'ArrowUp') move(current - 1)
    else if (e.key === 'Enter') results[current].run()
    else return
    e.preventDefault()
  }

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search the site"
      onClose={() => {
        setQuery('')
        setActive(0)
        onClose()
      }}
      onClick={e => {
        if (e.target === dialog.current) onClose()
      }}
    >
      <div className="palette-field">
        <Icon name="search" />
        <input
          type="search"
          role="combobox"
          aria-label="Search projects, articles and sections"
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={results.length ? `cmd-${current}` : undefined}
          placeholder="Search projects, articles and sections"
          value={query}
          onChange={e => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          autoFocus
        />
        <button type="button" className="tool" onClick={onClose} aria-label="Close search">
          <Icon name="close" />
        </button>
      </div>
      <ul ref={list} id="cmd-list" role="listbox" aria-label="Results">
        {results.map((entry, i) => (
          <li key={`${entry.group}-${entry.title}`} role="presentation">
            {entry.group !== results[i - 1]?.group && <p className="palette-group">{entry.group}</p>}
            <div
              id={`cmd-${i}`}
              role="option"
              aria-selected={i === current}
              className="palette-item"
              onMouseMove={() => setActive(i)}
              onClick={entry.run}
            >
              <span>{entry.title}</span>
              {entry.note && <small>{entry.note}</small>}
            </div>
          </li>
        ))}
        {!results.length && <li className="palette-empty">Nothing matches “{query}”.</li>}
      </ul>
    </dialog>
  )
}
