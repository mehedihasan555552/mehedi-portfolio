import type { BlogPost } from '@/data/blogs'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 0 for January. -1 when the text names no month. */
export const monthIn = (text: string) => MONTHS.findIndex(m => text.toLowerCase().includes(m.toLowerCase()))

export const yearIn = (text: string) => text.match(/(19|20)\d{2}/)?.[0]

/** "Oct 2026" becomes "2026-10", which sorts correctly and is valid in <time>. */
export function isoMonth(label: string): string {
  const month = monthIn(label)
  return `${yearIn(label) ?? '1970'}-${String(month < 0 ? 1 : month + 1).padStart(2, '0')}`
}

export const readingMinutes = (markdown: string) => Math.max(1, Math.round(markdown.split(/\s+/).length / 220))

/** What the pages need on top of the stored article. */
export const describePost = <T extends BlogPost>(post: T) => ({
  ...post,
  iso: isoMonth(post.publishedAt),
  minutes: readingMinutes(post.content),
})

export type Post = ReturnType<typeof describePost<BlogPost>>

/** Newest first. Posts from the same month keep the order they were added in, last one first. */
export const inOrder = <T extends BlogPost>(posts: T[]) =>
  posts
    .map((post, order) => ({ post: describePost(post), order }))
    .sort((a, b) => b.post.iso.localeCompare(a.post.iso) || a.order - b.order)
    .map(({ post }) => post)
