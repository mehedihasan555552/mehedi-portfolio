'use client'
import { country, duration, language, When } from './format'
import { go, To } from './navigation'
import type { Action, Content, Present } from './types'

/** "/blog/my-article" is easier to recognise by its title. */
export function pageName(path: string, { blogs, projects }: Content): string {
  if (path === '/') return 'Home page'
  if (path === '/blog') return 'All articles'
  const [, folder, key] = path.split('/')
  if (folder === 'blog') return blogs.find(b => b.slug === key)?.title ?? path
  if (folder === 'projects') return projects.find(p => p.id === key)?.title ?? path
  return path
}

/** "Dhaka, Bangladesh", but only "Singapore". */
export const placeOf = (v: { city: string; countryCode: string }) =>
  [...new Set([v.city, v.countryCode && country(v.countryCode)])].filter(Boolean).join(', ') || 'Unknown place'

export const deviceOf = (v: { browser: string; os: string }) => [v.browser, v.os].filter(Boolean).join(' on ') || 'Unknown browser'

export const sourceOf = (source: string) => (source === 'Direct' ? 'no link' : source)

/** "Dhaka|BD", as the statistics name a city. */
export function cityName(name: string) {
  const [city, countryCode] = name.split('|')
  return placeOf({ city, countryCode })
}

export const languageName = (code: string) => language(code)

const DONE: Record<Action['kind'], string> = {
  link: 'Opened a link',
  email: 'Wanted to write an email',
  phone: 'Wanted to call',
  file: 'Opened a file',
  copy: 'Copied',
  message: 'Sent you a message',
}

/** What was pressed, in words. */
export function ActionText({ action: { kind, label, target } }: { action: Action }) {
  const [where] = kind === 'link' ? target.replace(/^https?:\/\/(www\.)?/, '').split(/[?#]/) : ['']
  return (
    <>
      {DONE[kind]}
      {kind !== 'message' && (label || target) && (
        <>
          : <b>{label || target}</b>
        </>
      )}
      {where && where !== label && <small>{where.replace(/\/$/, '')}</small>}
    </>
  )
}

/** Who has the site open at this moment. */
export function Here({ present, content }: { present: Present[]; content: Content }) {
  const guests = present.filter(p => p.kind === 'person')
  return (
    <section className="here interior" aria-label="On the site now" data-lit={guests.length > 0 || undefined}>
      <h2>
        <i aria-hidden="true" />
        {guests.length ? `${guests.length} on the site now` : 'Nobody is on the site right now'}
      </h2>
      {present.length > 0 && (
        <ul>
          {present.map(p => (
            <li key={p.id} data-owner={p.kind === 'owner' || undefined}>
              <To href={`/admin/visitors/${p.id}`}>
                <span>{pageName(p.page, content)}</span>
                <When at={p.since} since />
                <small suppressHydrationWarning>
                  {p.kind === 'owner' ? 'You, not counted' : [placeOf(p), p.source !== 'Direct' && `from ${p.source}`, deviceOf(p)].filter(Boolean).join(', ')}
                </small>
                {p.kind !== 'owner' && <small>{p.views > 1 ? `page ${p.views} of this visit` : 'the first page'}</small>}
              </To>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** How long and how far a page was read. */
export const readingOf = ({ path, seconds, depth }: { path: string; seconds: number; depth: number }) =>
  [
    seconds > 0 && duration(seconds),
    seconds > 0 && /^\/(blog|projects)\/./.test(path) && (depth >= 90 ? 'read to the end' : `${depth}% seen`),
  ]
    .filter(Boolean)
    .join(', ')

export const openPerson = (id: number) => go(`/admin/visitors/${id}`)
