import { getImageProps } from 'next/image'
import { Fragment, type ReactNode } from 'react'
import CodeBlock from '@/components/CodeBlock'
import { wordsOf, type Block, type Inline } from '@/lib/blocks'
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

function draw(children: Inline[]): ReactNode[] {
  return children.map((part, key) => {
    switch (part.type) {
      case 'text':
        return part.text
      case 'code':
        return <code key={key}>{part.text}</code>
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

/** An item is usually one line. Only what follows it, such as a list inside the list, is a block of its own. */
function Item({ blocks: [first, ...rest] }: { blocks: Block[] }) {
  if (first?.type !== 'text') return <li>{first && <Markdown blocks={[first, ...rest]} />}</li>
  return (
    <li>
      {draw(first.children)}
      {rest.length > 0 && <Markdown blocks={rest} />}
    </li>
  )
}

export function Markdown({ blocks }: { blocks: Block[] }) {
  const ids = headingIds(blocks)
  return blocks.map((block, key) => {
    switch (block.type) {
      case 'heading': {
        const Tag = block.level === 2 ? 'h2' : 'h3'
        return (
          <Tag key={key} id={ids.get(block)}>
            {draw(block.children)}
          </Tag>
        )
      }
      case 'code':
        return <CodeBlock key={key} code={block.code} lang={block.lang} />
      case 'list': {
        const items = block.items.map((item, n) => <Item key={n} blocks={item} />)
        return block.ordered ? (
          <ol key={key} start={block.start === 1 ? undefined : block.start}>
            {items}
          </ol>
        ) : (
          <ul key={key}>{items}</ul>
        )
      }
      case 'table':
        return (
          <div key={key} className="table" tabIndex={0} role="region" aria-label="Table">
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
            <Markdown blocks={block.children} />
          </blockquote>
        )
      default:
        return <p key={key}>{draw(block.children)}</p>
    }
  })
}
