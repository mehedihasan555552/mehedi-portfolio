import { parseMermaid, renderMermaidSVG } from 'beautiful-mermaid'
import { parseFragment, type DefaultTreeAdapterTypes as Tree } from 'parse5'

/**
 * Draws the diagrams that an article or a README describes in words (Mermaid). It happens on the server, so visitors
 * get a finished drawing. The library misses a few things, which are put right here. When a drawing still lacks a line,
 * there is none: a wrong diagram is worse than its description.
 */

const kindOf = (code: string) => code.match(/^\s*(flowchart|graph|stateDiagram|erDiagram|sequenceDiagram|classDiagram)/)?.[1] ?? ''

const SETTINGS = /^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*\n/

/** A diagram can begin with "title: …" between two lines of "---". */
export const titleOf = (code: string) =>
  code.match(SETTINGS)?.[1].match(/^title:[ \t]*(.+)$/m)?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') ?? ''

/** Without remarks and settings, which would end up in the drawing. */
const plain = (code: string) =>
  code.replace(SETTINGS, '').split('\n').filter(line => line.trim() && !line.trim().startsWith('%%')).join('\n')

/** "A }o--o{ B": the library only knows this sign for "many" the other way round. */
const readable = (code: string) => code.replace(/^(\s*\S+\s+)\}o(--|\.\.)/gm, '$1{o$2')

const BACKWARDS: Record<string, string> = { '-->': '<---', '-.->': '<-.-', '==>': '<===' }

/**
 * In a circle, the library may start anywhere. The author started with the first line, so the line that closes the
 * circle is turned around, with its arrow at the other end. It looks the same, but no longer leads the layout.
 */
function inOrder(code: string): string {
  const { nodes, edges } = parseMermaid(code)
  const closing = new Set<string>()
  const done = new Set<string>()
  const visit = (id: string, path: string[]) => {
    for (const { source, target } of edges) {
      if (source !== id) continue
      if (path.includes(target)) closing.add(`${source} ${target}`)
      else if (!done.has(target)) visit(target, [...path, target])
    }
    done.add(id)
  }
  for (const id of nodes.keys()) if (!done.has(id)) visit(id, [id])

  const idOf = (text: string) => text.match(/^[\w-]+/)?.[0]
  return code.replace(/^([ \t]*)([^\n<&]+?)\s*(-->|-\.->|==>)\s*(\|[^|\n]*\|)?\s*([^\n&]+?)[ \t]*$/gm, (line, space, from, arrow, label = '', to) =>
    closing.has(`${idOf(from)} ${idOf(to)}`) && !/-->|-\.->|==>/.test(to) ? `${space}${to} ${BACKWARDS[arrow]}${label} ${from}` : line
  )
}

const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0

/** How many lines there have to be at least. */
function linesIn(kind: string, code: string): number {
  const rows = code.split('\n').slice(1).map(row => row.trim())
  if (kind === 'erDiagram') {
    let inside = false
    return rows.filter(row => {
      if (row.endsWith('{') && !/--|\.\./.test(row)) inside = true
      const isRelation = !inside && /\s/.test(row) && !/^(direction|style|classDef|class|title)\s/.test(row)
      if (row.endsWith('}')) inside = false
      return isRelation
    }).length
  }
  if (kind === 'sequenceDiagram') return rows.filter(row => /^[^:]*(->>?|--?x|--?\))[^:]*:/.test(row)).length
  if (kind === 'classDiagram') return rows.filter(row => /\S\s+("[^"]*"\s+)?([<*o]?\|?(--|\.\.)\|?[>*o]?)\s+("[^"]*"\s+)?\S/.test(row)).length
  const bare = rows
    .filter(row => !/^(style|classDef|class|linkStyle|click|subgraph|direction|state|note)\b/.test(row))
    .map(row => row.replace(/"[^"]*"|\|[^|]*\||\[[^\]]*\]|\([^)]*\)|\{[^}]*\}/g, ''))
  return count(bare.join('\n'), /-{2,}>|-\.+->|={2,}>|-{3,}|-\.+-(?!>)|={3,}/g)
}

type Box = [x: number, y: number, width: number, height: number]

const isElement = (node: Tree.Node): node is Tree.Element => 'tagName' in node
export const read = (node: Tree.Element, name: string) => node.attrs.find(a => a.name.toLowerCase() === name)?.value ?? ''
const find = (node: Tree.Element, name: string, value: string): Tree.Element[] =>
  node.childNodes.filter(isElement).flatMap(kid => (read(kid, name) === value ? [kid] : find(kid, name, value)))

const pointsOf = (line: Tree.Element) =>
  (read(line, 'points').match(/[\d.-]+[\s,]+[\d.-]+/g) ?? []).map(pair => pair.split(/[\s,]+/).map(Number))

/** The corners of everything that is drawn in here. */
function corners(node: Tree.Element): number[][] {
  const [x, y, width, height, cx, cy, r] = ['x', 'y', 'width', 'height', 'cx', 'cy', 'r'].map(name => Number(read(node, name)) || 0)
  switch (node.tagName) {
    case 'defs':
      return []
    case 'rect':
      return [[x, y], [x + width, y + height]]
    case 'circle':
    case 'ellipse': {
      const [rx, ry] = [Number(read(node, 'rx')) || r, Number(read(node, 'ry')) || r]
      return [[cx - rx, cy - ry], [cx + rx, cy + ry]]
    }
    case 'polyline':
    case 'polygon':
      return pointsOf(node)
    case 'line':
      return [['x1', 'y1'], ['x2', 'y2']].map(pair => pair.map(name => Number(read(node, name)) || 0))
    default:
      return node.childNodes.filter(isElement).flatMap(corners)
  }
}

/** How far the words reach. Their width is a guess, because nobody knows it before they are drawn. */
function wordEnds(node: Tree.Element): number[][] {
  if (node.tagName === 'defs') return []
  const kids = node.childNodes.filter(isElement)
  if (node.tagName !== 'text') return kids.flatMap(wordEnds)
  const [x, y, size] = ['x', 'y', 'font-size'].map(name => Number(read(node, name)) || 0)
  const textOf = (n: Tree.Element) => n.childNodes.map(kid => ('value' in kid ? kid.value : '')).join('')
  const width = Math.max(...(kids.length ? kids : [node]).map(n => textOf(n).length)) * size * 0.52
  const start = { middle: x - width / 2, end: x - width }[read(node, 'text-anchor')] ?? x
  return [[start, y - size / 2], [start + width, y + size / 2]]
}

function boxAround(points: number[][], room = 0): Box {
  const [xs, ys] = [points.map(p => p[0]), points.map(p => p[1])]
  const [left, top] = [Math.min(...xs) - room, Math.min(...ys) - room]
  return [left, top, Math.max(...xs) + room - left, Math.max(...ys) + room - top]
}

/** How many lines run behind a box that they have nothing to do with. */
function hidden(svg: Tree.Element): number {
  const boxes = find(svg, 'class', 'node').map(node => ({ id: read(node, 'data-id'), box: boxAround(corners(node), -1) }))
  return find(svg, 'class', 'edge').filter(line => {
    const points = pointsOf(line)
    const others = boxes.filter(({ id }) => id !== read(line, 'data-from') && id !== read(line, 'data-to'))
    return points.slice(1).some((to, i) => {
      const [x, y, width, height] = boxAround([points[i], to])
      return others.some(({ box: [bx, by, bw, bh] }) => x < bx + bw && x + width > bx && y < by + bh && y + height > by)
    })
  }).length
}

/** A sign that nobody can see. */
const NOTHING = '\u200b'

/**
 * The library joins the lines that leave or reach the same box, and does not look what is in between. It leaves out
 * lines with words on them. So here, each line without any gets a sign that cannot be seen.
 */
const apart = (code: string) =>
  code.replace(/^(?!.*(?:--|==|-\.)\s+[^\s>-].*(?:-->|==>|\.->)).*$/gm, line => line.replace(/(-->|-\.->|==>|<---|<-\.-|<===)(?!\s*\|)/g, `$1|${NOTHING}|`))

function render(code: string): Tree.Element | undefined {
  const svg = renderMermaidSVG(code, { transparent: true, padding: 8 })
  const empty = new RegExp(`<g class="edge-label"[^>]*data-label="${NOTHING}"[\\s\\S]*?</g>`, 'g')
  return parseFragment(svg.replace(empty, '')).childNodes.filter(isElement).find(n => n.tagName === 'svg')
}

const DRAWN: Record<string, string> = {
  erDiagram: 'er-relationship',
  sequenceDiagram: 'message',
  classDiagram: 'class-relationship',
}

export interface Drawing {
  /** The part with something in it. Around some drawings, the library leaves a wide empty border. */
  frame: Box
  children: Tree.ChildNode[]
}

/** The drawing, or null when it cannot be drawn completely. */
export function draw(source: string): Drawing | null {
  const code = plain(source)
  const kind = kindOf(code)
  if (!kind) return null
  try {
    const isFlow = /^(flowchart|graph)$/.test(kind)
    const ready = kind === 'erDiagram' ? readable(code) : isFlow ? inOrder(code) : code
    let svg = render(ready)
    if (isFlow && svg && hidden(svg)) {
      const other = render(apart(ready))
      if (other && hidden(other) < hidden(svg)) svg = other
    }
    if (!svg || find(svg, 'class', DRAWN[kind] ?? 'edge').length < linesIn(kind, code)) return null
    return { frame: boxAround([...corners(svg), ...wordEnds(svg)], 4).map(Math.round) as Box, children: svg.childNodes }
  } catch {
    return null
  }
}
