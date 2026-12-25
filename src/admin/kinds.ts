import type { Kind, Lists } from './types'

/** Where each kind of entry is edited, what one is called, and where it has a page of its own on the site. */
export const KINDS = {
  blogs: { path: 'articles', noun: 'article', page: '/blog/' },
  projects: { path: 'projects', noun: 'project', page: '/projects/' },
  experiences: { path: 'experience', noun: 'role', page: null },
  education: { path: 'degrees', noun: 'degree', page: null },
  certifications: { path: 'certificates', noun: 'certificate', page: null },
  skillCategories: { path: 'skills', noun: 'skill group', page: null },
} satisfies Record<Kind, { path: string; noun: string; page: string | null }>

export const keyOf = (item: Lists[Kind]) => ('slug' in item ? item.slug : String(item.id))

export const titleOf = (item: Lists[Kind]) =>
  'title' in item ? item.title : 'role' in item ? item.role : 'degree' in item ? item.degree : item.name

export const editHref = (kind: Kind, item: Lists[Kind] | null) =>
  `/admin/${KINDS[kind].path}/${item ? keyOf(item) : 'new'}`

/** The same rule as in the backend, which makes the final address. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
