'use client'
import type { Content } from './types'

/** The admin before this one kept a copy of everything in the browser. It can hold entries that exist nowhere else. */
const KEY = 'mehedi_portfolio_db_v6'
const SAVED_AT = 'mehedi_portfolio_db_ts_v6'
const DISMISSED = 'admin-old-copy-dismissed'

type Entry = Record<string, unknown>
type OldContent = { profile: Entry } & Record<'blogs' | 'projects', Entry[] | undefined>

export interface OldCopy {
  document: OldContent
  savedAt: number | null
  /** Articles and projects that are only in the old copy. */
  missing: { blogs: Entry[]; projects: Entry[] }
}

export function findOldCopy(content: Content): OldCopy | null {
  try {
    const document = JSON.parse(localStorage.getItem(KEY) ?? 'null') as OldContent | null
    if (!document?.profile) return null
    const slugs = new Set(content.blogs.map(b => b.slug))
    const ids = new Set(content.projects.map(p => p.id))
    return {
      document,
      savedAt: Number(localStorage.getItem(SAVED_AT)) || null,
      missing: {
        blogs: (document.blogs ?? []).filter(b => !slugs.has(String(b.slug))),
        projects: (document.projects ?? []).filter(p => !ids.has(String(p.id))),
      },
    }
  } catch {
    return null
  }
}

/** What is here now, with the missing entries in front. */
export const withMissing = (content: Content, { missing }: OldCopy) => ({
  ...content,
  blogs: [...missing.blogs, ...content.blogs],
  projects: [...missing.projects, ...content.projects],
})

export const wasDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED) !== null
  } catch {
    return true
  }
}

export function dismissOldCopy() {
  try {
    localStorage.setItem(DISMISSED, '1')
  } catch {}
}
