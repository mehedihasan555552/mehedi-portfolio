import type { DefaultTreeAdapterTypes as Tree } from 'parse5'
import { createElement, type ReactNode } from 'react'
import { draw, titleOf } from '@/lib/diagram'
import CodeBlock from './CodeBlock'

const TAGS = /^(g|defs|marker|polygon|polyline|path|rect|line|circle|ellipse|text|tspan)$/
const ATTRIBUTES =
  /^(id|class|points|d|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|dx|dy|width|height|fill|stroke|stroke-(width|dasharray|linejoin|linecap)|marker-(start|end)|marker(width|height)|ref[xy]|orient|text-anchor|dominant-baseline|font-(size|weight|style)|transform|opacity)$/
const NAMES: Record<string, string> = {
  class: 'className', markerwidth: 'markerWidth', markerheight: 'markerHeight', refx: 'refX', refy: 'refY',
}

/** Arrows are found by their name, so each drawing on a page needs its own. */
const nameFor = (code: string) => `d${[...code].reduce((hash, ch) => (hash * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)}-`

function toElement(node: Tree.Node, name: string, key: number): ReactNode {
  if (node.nodeName === '#text') return (node as Tree.TextNode).value
  if (!('tagName' in node) || !TAGS.test(node.tagName)) return null
  const props: Record<string, string | number> = { key }
  for (const { name: raw, value } of node.attrs) {
    const attribute = raw.toLowerCase()
    if (!ATTRIBUTES.test(attribute)) continue
    const own = value.replace(/^url\(#/, `url(#${name}`)
    props[NAMES[attribute] ?? attribute.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())] = attribute === 'id' ? name + own : own
  }
  // The library turns the arrows at the start of a line around twice, so they end up behind the box.
  if (node.tagName === 'marker' && String(props.id).includes('-start')) props.orient = 'auto'
  return createElement(node.tagName, props, ...node.childNodes.map((kid, i) => toElement(kid, name, i)))
}

export interface DiagramProps {
  code: string
  /** Its name for people who cannot see it, unless it has a title. */
  label: string
}

/** One diagram from an article or a README. When it cannot be drawn completely, its description is shown. */
export default function Diagram({ code, label }: DiagramProps) {
  const drawing = draw(code)
  if (!drawing) return <CodeBlock code={code} lang="mermaid" />
  const { frame, children } = drawing
  const title = titleOf(code)
  const picture = (
    <div className="diagram" tabIndex={0} role="region" aria-label={title || label}>
      <svg viewBox={frame.join(' ')} style={{ '--wide': `${frame[2]}px` } as React.CSSProperties}>
        {children.map((kid, i) => toElement(kid, nameFor(code), i))}
      </svg>
    </div>
  )
  if (!title) return picture
  return (
    <figure className="drawing">
      {picture}
      <figcaption>{title}</figcaption>
    </figure>
  )
}
