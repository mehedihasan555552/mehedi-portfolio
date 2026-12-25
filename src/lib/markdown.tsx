import { getImageProps } from 'next/image'
import type { ReactNode } from 'react'
import CodeBlock from '@/components/CodeBlock'
import { isOwnImage, safeHref, safeImageSrc } from '@/lib/sanitize'

/**
 * Renders article Markdown on the server, so none of this reaches the browser as JavaScript.
 * Output is React nodes, never raw HTML.
 */
type Block =
  | { type: 'heading'; level: 2 | 3; text: string; id: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'quote'; text: string }
  | { type: 'text'; text: string }

const BULLET = /^[-*]\s+/
const NUMBER = /^\d+\.\s+/
const HEADING = /^(#{1,4})\s+(.+)$/
const TABLE_RULE = /^\|[\s:|-]+\|?$/

const plain = (text: string) => text.replace(/`([^`]+)`/g, '$1').replace(/\*+/g, '')
const cells = (line: string) => line.replace(/^\||\|$/g, '').split('|').map(c => c.trim())

export function parseMarkdown(source: string): Block[] {
  const lines = source.trim().split('\n')
  const blocks: Block[] = []
  const used = new Map<string, number>()
  let i = 0

  const takeWhile = (test: (line: string) => boolean) => {
    const taken: string[] = []
    while (i < lines.length && test(lines[i].trim())) taken.push(lines[i++].trim())
    return taken
  }
  const startsBlock = (line: string) =>
    !line || line.startsWith('```') || line === '---' || line.startsWith('> ') || line.startsWith('|') ||
    HEADING.test(line) || BULLET.test(line) || NUMBER.test(line)

  while (i < lines.length) {
    const line = lines[i].trim()

    if (line.startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++])
      i++
      blocks.push({ type: 'code', lang: line.slice(3).trim() || 'text', code: code.join('\n') })
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      const text = heading[2].trim()
      const slug = plain(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
      const seen = used.get(slug) ?? 0
      used.set(slug, seen + 1)
      blocks.push({
        type: 'heading',
        level: heading[1].length <= 2 ? 2 : 3,
        text,
        id: seen ? `${slug}-${seen + 1}` : slug,
      })
      i++
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const marker = BULLET.test(line) ? BULLET : NUMBER
      blocks.push({
        type: 'list',
        ordered: marker === NUMBER,
        items: takeWhile(l => marker.test(l)).map(l => l.replace(marker, '')),
      })
    } else if (line.startsWith('|') && TABLE_RULE.test(lines[i + 1]?.trim() ?? '')) {
      const [head, , ...rows] = takeWhile(l => l.startsWith('|')).map(cells)
      blocks.push({ type: 'table', head, rows })
    } else if (line.startsWith('> ')) {
      blocks.push({ type: 'quote', text: takeWhile(l => l.startsWith('>')).map(l => l.replace(/^>\s?/, '')).join(' ') })
    } else if (!line || line === '---') {
      // Rules only separated sections that already have headings.
      i++
    } else {
      const text = [lines[i++].trim(), ...takeWhile(l => !startsBlock(l))]
      blocks.push({ type: 'text', text: text.join(' ') })
    }
  }
  return blocks
}

export const contentsOf = (blocks: Block[]) =>
  blocks.flatMap(b => (b.type === 'heading' && b.level === 2 ? [{ id: b.id, text: plain(b.text) }] : []))

/** The admin writes an image's size after its address, as in photo.webp#1600x900. */
const SIZE = /#(\d+)x(\d+)$/

function Picture({ src, alt }: { src: string; alt: string }) {
  const [, width, height] = src.match(SIZE) ?? []
  const sized =
    width && isOwnImage(src)
      ? getImageProps({
          src: src.replace(SIZE, ''),
          alt,
          width: Number(width),
          height: Number(height),
          sizes: '(min-width: 48rem) 44rem, 92vw',
        }).props
      : { src, alt }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...sized} loading="lazy" decoding="async" />
}

/** Code spans come first, so an example like `![img](https://…)` is shown and never loaded. */
const INLINE = /(`[^`]+`)|(!\[[^\]]*\]\([^)\s]+\))|(\[[^\]]+\]\([^)\s]+\))|(\*\*.+?\*\*)|(\*[^*\s][^*]*\*)|(~~[^~]+~~)/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const [token, code, image, link, bold, italic, strike] = match
    if (match.index > last) out.push(text.slice(last, match.index))
    last = match.index + token.length
    const key = match.index

    if (code) out.push(<code key={key}>{code.slice(1, -1)}</code>)
    else if (bold) out.push(<strong key={key}>{inline(bold.slice(2, -2))}</strong>)
    else if (italic) out.push(<em key={key}>{inline(italic.slice(1, -1))}</em>)
    else if (strike) out.push(<s key={key}>{inline(strike.slice(2, -2))}</s>)
    else if (image) {
      const [, alt, url] = image.match(/^!\[([^\]]*)\]\((.+)\)$/)!
      const src = safeImageSrc(url, '')
      out.push(src ? <Picture key={key} src={src} alt={alt} /> : alt)
    } else if (link) {
      const [, label, url] = link.match(/^\[([^\]]+)\]\((.+)\)$/)!
      const href = safeHref(url, { allowHash: true, allowMailto: true })
      const external = /^https?:/.test(href)
      out.push(
        href === '#' ? (
          label
        ) : (
          <a key={key} href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
            {inline(label)}
          </a>
        )
      )
    }
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    switch (b.type) {
      case 'heading': {
        const Tag = b.level === 2 ? 'h2' : 'h3'
        return (
          <Tag key={i} id={b.id}>
            {inline(b.text)}
          </Tag>
        )
      }
      case 'code':
        return <CodeBlock key={i} code={b.code} lang={b.lang} />
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul'
        return (
          <Tag key={i}>
            {b.items.map((item, n) => (
              <li key={n}>{inline(item)}</li>
            ))}
          </Tag>
        )
      }
      case 'table':
        return (
          <div key={i} className="table" tabIndex={0} role="region" aria-label="Table">
            <table>
              <thead>
                <tr>
                  {b.head.map((h, n) => (
                    <th key={n} scope="col">
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, n) => (
                      <td key={n}>{inline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'quote':
        return (
          <blockquote key={i}>
            <p>{inline(b.text)}</p>
          </blockquote>
        )
      default:
        return <p key={i}>{inline(b.text)}</p>
    }
  })
}
