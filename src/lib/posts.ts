import type { BlogPost } from '@/data/blogs'
import { beginningOf, parseMarkdown, wordsIn } from './blocks'
import { TIME_ZONE } from './site'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 0 for January. -1 when the text names no month. */
export const monthIn = (text: string) => MONTHS.findIndex(m => text.toLowerCase().includes(m.toLowerCase()))

export const yearIn = (text: string) => text.match(/(19|20)\d{2}/)?.[0]

/**
 * When an article came out. Older ones and older exports only have a month: "Oct 2026" is then the first of October,
 * nine in the morning in Dhaka, as in the backend. Without a date, it is now.
 */
export function momentOf(published: string): Date {
  if (/^\d{4}-\d\d-\d\dT/.test(published)) return new Date(published)
  const year = yearIn(published)
  return year ? new Date(Date.UTC(Number(year), Math.max(0, monthIn(published)), 1, 3)) : new Date()
}

const parts = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** "26 Dec 2026" and "15:51", in the time of Dhaka, so that every visitor and the server show the same. */
export function dayAndTime(moment: Date) {
  const { day, month, year, hour, minute } = Object.fromEntries(parts.formatToParts(moment).map(p => [p.type, p.value]))
  return { day: `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`, time: `${hour}:${minute}` }
}

/** At 220 words a minute. Nobody reads how a diagram is described, or the address of a link. */
export const readingMinutes = (markdown: string) => Math.max(1, Math.round(wordsIn(parseMarkdown(markdown)) / 220))

/** What the pages need on top of the stored article. */
export function describePost<T extends BlogPost>(post: T) {
  const moment = momentOf(post.publishedAt)
  return {
    ...post,
    iso: moment.toISOString(),
    ...dayAndTime(moment),
    minutes: readingMinutes(post.content),
    /** For lists and search engines. Without a summary, the text speaks for itself. */
    summary: beginningOf(post.excerpt || post.content, 320, post.title),
  }
}

export type Post = ReturnType<typeof describePost<BlogPost>>

/** Newest first. Articles from the same moment keep the order they were added in, last one first. */
export const inOrder = <T extends BlogPost>(posts: T[]) =>
  posts
    .map((post, order) => ({ post: describePost(post), order }))
    .sort((a, b) => b.post.iso.localeCompare(a.post.iso) || a.order - b.order)
    .map(({ post }) => post)
