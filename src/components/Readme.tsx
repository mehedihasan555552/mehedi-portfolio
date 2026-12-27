import { getImageProps } from 'next/image'
import { memo, type ComponentType, type ReactNode } from 'react'
import { pageOf, type Repo } from '@/lib/github'
import { isMoving, type Cell, type Part, type Phrase, type Picture, type ReadReadme } from '@/lib/readme'
import { isOwnImage } from '@/lib/sanitize'
import CodeBlock from './CodeBlock'
import Icon from './Icon'
import MovingPicture from './MovingPicture'

/** What is known about a picture, by its address. With its size, nothing jumps while it arrives. */
export type Sizes = Record<string, [width: number, height: number, mark?: string] | undefined>

export interface ShownReadme extends ReadReadme {
  repo: Repo
  sizes?: Sizes
}

export interface ReadmeProps {
  readme: ShownReadme | null
  /** Draws a diagram. That needs a large library, so the admin's preview goes without. */
  Diagram?: ComponentType<{ code: string; label: string }>
}

/** Set by next.config.js. Pictures from here are made smaller and served by this site, not by GitHub. */
const OWN_FILES = process.env.NEXT_PUBLIC_GITHUB_FILES || null

export function picturePropsFor(src: string, alt: string, sizes: Sizes, room: string) {
  const [width, height, mark] = sizes[src] ?? []
  const known = width && height ? { width, height } : {}
  const isOurs = isOwnImage(src) || (OWN_FILES !== null && src.startsWith(OWN_FILES))
  // The image service leaves drawings alone, so they come straight from GitHub.
  if (!isOurs || !width || !height || /\.svg($|\?)/i.test(src)) return { src, alt, ...known }
  // It keeps its copies for a week. With another address, a picture that was replaced is a new one.
  return getImageProps({ src: mark && !isOwnImage(src) ? `${src}?v=${mark}` : src, alt, width, height, sizes: room }).props
}

const FULL = '(min-width: 90rem) 55rem, (min-width: 60rem) 62vw, 90vw'
const PART = '(min-width: 90rem) 27rem, (min-width: 40rem) 40vw, 90vw'

const TONES: Record<string, string> = { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution' }

/** The README of a project's repository, in the type and colors of this site. */
function Readme({ readme, Diagram }: ReadmeProps & { readme: ShownReadme }) {
  const { repo, parts, sizes = {} } = readme
  // What can be scrolled needs a name of its own, for people who cannot see it.
  let chapter = repo.name
  const names = new Map<string, number>()
  const nameFor = (kind: string) => {
    const name = `${kind}: ${chapter}`
    const times = (names.get(name) ?? 0) + 1
    names.set(name, times)
    return times > 1 ? `${name}, ${times}` : name
  }

  function picture({ src, dark, alt, href }: Picture, key: number, room: string) {
    const shared = { loading: 'lazy', decoding: 'async' } as const
    if (isMoving(src)) return <MovingPicture key={key} {...picturePropsFor(src, alt, sizes, room)} {...shared} />
    return (
      <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="readme-picture">
        {/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...picturePropsFor(src, alt, sizes, room)} {...shared} className={dark && 'by-day'} />
        {dark && <img {...picturePropsFor(dark, alt, sizes, room)} {...shared} className="by-night" />}
        {/* eslint-enable @next/next/no-img-element, jsx-a11y/alt-text */}
      </a>
    )
  }

  function words(phrases: Phrase[]): ReactNode[] {
    return phrases.map((p, key) => {
      if (typeof p === 'string') return p
      switch (p.type) {
        case 'break':
          return <br key={key} />
        case 'bold':
          return <strong key={key}>{words(p.children)}</strong>
        case 'italic':
          return <em key={key}>{words(p.children)}</em>
        case 'strike':
          return <s key={key}>{words(p.children)}</s>
        case 'code':
          return <code key={key}>{words(p.children)}</code>
        case 'key':
          return <kbd key={key}>{words(p.children)}</kbd>
        case 'raised':
          return <sup key={key}>{words(p.children)}</sup>
        case 'lowered':
          return <sub key={key}>{words(p.children)}</sub>
        case 'link':
          return (
            <a key={key} href={p.href} {...(p.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
              {words(p.children)}
            </a>
          )
      }
    })
  }

  /** Items of a list and cells of a table usually hold one line, which needs no paragraph around it. */
  const inside = ([first, ...rest]: Part[], room = FULL) =>
    first?.type === 'text' ? (
      <>
        {words(first.children)}
        {rest.length > 0 && draw(rest, room)}
      </>
    ) : (
      first && draw([first, ...rest], room)
    )

  const cell = ({ parts, align }: Cell, key: number, isTitle = false) =>
    isTitle && parts.length ? (
      <th key={key} scope="col" data-align={align}>
        {inside(parts)}
      </th>
    ) : (
      <td key={key} data-align={align}>
        {inside(parts)}
      </td>
    )

  function draw(list: Part[], room = FULL): ReactNode {
    return list.map((part, key) => {
      switch (part.type) {
        case 'heading': {
          chapter = part.text
          const Tag = `h${part.level}` as const
          return (
            <Tag key={key} id={part.id}>
              {words(part.children)}
            </Tag>
          )
        }
        case 'text':
          return (
            <p key={key} className={part.note ? 'readme-note' : undefined}>
              {words(part.children)}
            </p>
          )
        case 'pictures':
          return (
            <div key={key} className="readme-pictures" data-many={part.pictures.length > 1 || undefined}>
              {part.pictures.map((p, i) => picture(p, i, part.pictures.length > 1 ? PART : room))}
            </div>
          )
        case 'code':
          return <CodeBlock key={key} code={part.code} lang={part.lang} />
        case 'diagram':
          return Diagram ? <Diagram key={key} code={part.code} label={nameFor('Diagram')} /> : <CodeBlock key={key} code={part.code} lang="mermaid" />
        case 'list': {
          const items = part.items.map((item, i) => <li key={i}>{inside(item)}</li>)
          return part.ordered ? (
            <ol key={key} start={part.start === 1 ? undefined : part.start}>
              {items}
            </ol>
          ) : (
            <ul key={key}>{items}</ul>
          )
        }
        case 'table':
          return (
            <div key={key} className="table" tabIndex={0} role="region" aria-label={nameFor('Table')}>
              <table>
                {part.head.length > 0 && (
                  <thead>
                    <tr>{part.head.map((c, i) => cell(c, i, true))}</tr>
                  </thead>
                )}
                <tbody>
                  {part.rows.map((row, i) => (
                    <tr key={i}>{row.map((c, n) => cell(c, n))}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        case 'grid':
          return (
            <div key={key} className="readme-grid" style={{ '--columns': Math.min(part.columns, 3) } as React.CSSProperties}>
              {part.cells.map((c, i) => (
                <div key={i}>{draw(c, PART)}</div>
              ))}
            </div>
          )
        case 'quote':
          return (
            <blockquote key={key} data-tone={part.tone}>
              {part.tone && <p className="readme-tone">{TONES[part.tone] ?? 'Note'}</p>}
              {draw(part.children)}
            </blockquote>
          )
        case 'more':
          return (
            <details key={key}>
              <summary>
                {words(part.summary)} <Icon name="arrow" size={18} />
              </summary>
              {draw(part.children)}
            </details>
          )
      }
    })
  }

  return (
    <section className="readme" aria-label="README">
      <p className="readme-head">
        <Icon name="github" />
        <strong>README</strong>
        <a href={pageOf(repo)} target="_blank" rel="noopener noreferrer">
          {repo.name}
        </a>
      </p>
      <div className="prose">{draw(parts)}</div>
    </section>
  )
}

/** In the admin's preview, it stays as it is while someone types in the form. */
export default memo(Readme)
