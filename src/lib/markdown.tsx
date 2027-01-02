import { getImageProps } from 'next/image'
import { Fragment, type ComponentType, type ReactNode } from 'react'
import CodeBlock from '@/components/CodeBlock'
import type { DiagramProps } from '@/components/Diagram'
import { DIAGRAM, wordsOf, type Block, type Inline } from '@/lib/blocks'
import { names } from '@/lib/names'
import { isOwnImage, safeHref, safeImageSrc } from '@/lib/sanitize'

/**
 * Draws a text on the server, so none of this reaches the browser as JavaScript.
 * Output is React nodes, never raw HTML.
 */

/** The address of each heading. Two headings with the same words get different ones. */
function headingIds(blocks: Block[]) {
  const ids = new Map<Block, string>()
  const used = new Map<string, number>()
  for (const block of blocks) {
    if (block.type !== 'heading') continue
    const slug = wordsOf(block.children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
    const seen = used.get(slug) ?? 0
    used.set(slug, seen + 1)
    ids.set(block, seen ? `${slug}-${seen + 1}` : slug)
  }
  return ids
}

export const contentsOf = (blocks: Block[]) =>
  [...headingIds(blocks)].flatMap(([block, id]) =>
    block.type === 'heading' && block.level === 2 ? [{ id, text: wordsOf(block.children) }] : []
  )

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

/** Long names may break after a dot, a line or a slash. Without that, one of them makes a table too wide for a phone. */
const breakable = (name: string): ReactNode =>
  name.length <= 10 ? name : name.replace(/(\w[._/:]|\/\/)(?=\w)/g, '$1\n').split('\n').flatMap((part, i) => (i ? [<wbr key={i} />, part] : part))

function draw(children: Inline[]): ReactNode[] {
  return children.map((part, key) => {
    switch (part.type) {
      case 'text':
        return part.text
      case 'code':
        return <code key={key}>{breakable(part.text)}</code>
      case 'bold':
        return <strong key={key}>{draw(part.children)}</strong>
      case 'italic':
        return <em key={key}>{draw(part.children)}</em>
      case 'strike':
        return <s key={key}>{draw(part.children)}</s>
      case 'break':
        return <br key={key} />
      case 'image': {
        const src = safeImageSrc(part.src, '')
        return src ? <Picture key={key} src={src} alt={part.alt} /> : part.alt
      }
      case 'link': {
        const href = safeHref(part.href, { allowHash: true, allowMailto: true })
        const external = /^https?:/.test(href)
        if (href === '#') return <Fragment key={key}>{draw(part.children)}</Fragment>
        return (
          <a key={key} href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
            {draw(part.children)}
          </a>
        )
      }
    }
  })
}

export interface MarkdownProps {
  blocks: Block[]
  /** It comes from outside, because it needs a very large library. Without it, a diagram stays a description. */
  Diagram?: ComponentType<DiagramProps>
}

/** An item is usually one line. Only what follows it, such as a list inside the list, is a block of its own. */
function Item({ blocks: [first, ...rest], Diagram }: MarkdownProps) {
  if (first?.type !== 'text') return <li>{first && <Markdown blocks={[first, ...rest]} Diagram={Diagram} />}</li>
  return (
    <li>
      {draw(first.children)}
      {rest.length > 0 && <Markdown blocks={rest} Diagram={Diagram} />}
    </li>
  )
}

/** Each item brings its own box, so it needs no dot. */
const isChecklist = (items: Block[][]) => items.every(([first]) => first?.type === 'text' && /^[☐☑]/.test(wordsOf(first.children)))

export function Markdown({ blocks, Diagram }: MarkdownProps) {
  const ids = headingIds(blocks)
  const { enter, nameFor } = names()
  return blocks.map((block, key) => {
    switch (block.type) {
      case 'heading': {
        const Tag = block.level === 2 ? 'h2' : 'h3'
        enter(wordsOf(block.children))
        return (
          <Tag key={key} id={ids.get(block)}>
            {draw(block.children)}
          </Tag>
        )
      }
      case 'code':
        if (Diagram && block.lang === DIAGRAM) return <Diagram key={key} code={block.code} label={nameFor('Diagram')} />
        return <CodeBlock key={key} code={block.code} lang={block.lang} />
      case 'list': {
        const items = block.items.map((item, n) => <Item key={n} blocks={item} Diagram={Diagram} />)
        return block.ordered ? (
          <ol key={key} start={block.start === 1 ? undefined : block.start}>
            {items}
          </ol>
        ) : (
          <ul key={key} data-boxes={isChecklist(block.items) || undefined}>
            {items}
          </ul>
        )
      }
      case 'table':
        return (
          <div key={key} className="table" tabIndex={0} role="region" aria-label={nameFor('Table')}>
            <table>
              <thead>
                <tr>
                  {block.head.map((cell, n) => (
                    <th key={n} scope="col">
                      {draw(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, n) => (
                      <td key={n}>{draw(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'quote':
        return (
          <blockquote key={key}>
            <Markdown blocks={block.children} Diagram={Diagram} />
          </blockquote>
        )
      default:
        return <p key={key}>{draw(block.children)}</p>
    }
  })
}
