'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { useTheme } from '@/hooks/useTheme'
import { SECTIONS } from '@/lib/site'
import Palette, { type Entry } from './Palette'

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
  const [index, setIndex] = useState<SearchIndex>({ projects: [], posts: [] })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/search-index')
      .then(r => r.json())
      .then(setIndex)
      .catch(() => {}) // Sections and actions still work without it.
  }, [])

  const entries = useMemo<Entry[]>(() => {
    const go = (href: string) => () => {
      onClose()
      router.push(href)
    }
    const visit = (title: string, href: string) => ({
      group: 'Actions',
      title,
      run: () => {
        onClose()
        window.open(href, '_blank', 'noopener,noreferrer')
      },
    })
    return [
      ...SECTIONS.map(s => ({ group: 'Sections', title: s.label, run: go(`/#${s.id}`) })),
      ...index.projects.map(p => ({ group: 'Projects', title: p.title, note: p.tagline, run: go(`/projects/${p.id}`) })),
      ...index.posts.map(p => ({ group: 'Articles', title: p.title, note: p.category, run: go(`/blog/${p.slug}`) })),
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
      ...(linkedin ? [visit('Open LinkedIn', linkedin)] : []),
      ...(github ? [visit('Open GitHub', github)] : []),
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

  return (
    <Palette
      open={open}
      onClose={onClose}
      entries={entries}
      label="Search the site"
      placeholder="Search projects, articles and sections"
    />
  )
}
