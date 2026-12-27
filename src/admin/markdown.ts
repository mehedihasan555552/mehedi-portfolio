import type { JSONContent } from '@tiptap/core'
import { Fragment, Slice, type Node, type Schema } from '@tiptap/pm/model'
import { LIST_SIGN, parseMarkdown, type Block, type Inline } from '@/lib/blocks'

/**
 * The editor works on a document of nodes, and the content is stored as Markdown. This goes from one to the other,
 * by way of the same blocks that the site draws. So the site shows exactly what the editor showed.
 */

// ── Markdown to the editor's document ────────────────────────────────────────

type Mark = NonNullable<JSONContent['marks']>[number]

function textNodes(children: Inline[], marks: Mark[] = []): JSONContent[] {
  return children.flatMap((part): JSONContent[] => {
    switch (part.type) {
      case 'text':
        return part.text ? [{ type: 'text', text: part.text, marks }] : []
      case 'code':
        return part.text ? [{ type: 'text', text: part.text, marks: [...marks, { type: 'code' }] }] : []
      case 'link':
        return textNodes(part.children, [...marks, { type: 'link', attrs: { href: part.href } }])
      case 'break':
        return [{ type: 'hardBreak' }]
      case 'image':
        return [{ type: 'image', attrs: { src: part.src, alt: part.alt } }]
      default:
        return textNodes(part.children, [...marks, { type: part.type }])
    }
  })
}

const paragraph = (content: JSONContent[]): JSONContent => ({ type: 'paragraph', content })
const isImage = (node: JSONContent) => node.type === 'image'

/** A picture is a block of its own in the editor, so text around it goes into paragraphs before and after. */
function paragraphs(children: Inline[]): JSONContent[] {
  const out: JSONContent[] = []
  let line: JSONContent[] = []
  const end = () => {
    while (line[0]?.type === 'hardBreak') line.shift()
    while (line.at(-1)?.type === 'hardBreak') line.pop()
    if (line.length) out.push(paragraph(line))
    line = []
  }
  for (const node of textNodes(children)) {
    if (isImage(node)) {
      end()
      out.push(node)
    } else line.push(node)
  }
  end()
  return out
}

/** Titles and cells hold a single line. */
const oneLine = (children: Inline[]) =>
  textNodes(children).flatMap(node =>
    node.type === 'hardBreak' ? [{ type: 'text', text: ' ' }] : isImage(node) ? [] : [node]
  )

function nodesOf(block: Block): JSONContent[] {
  switch (block.type) {
    case 'text':
      return paragraphs(block.children)
    case 'heading':
      return [{ type: 'heading', attrs: { level: block.level }, content: oneLine(block.children) }]
    case 'code':
      return [
        {
          type: 'codeBlock',
          attrs: { language: block.lang === 'text' ? null : block.lang },
          content: block.code ? [{ type: 'text', text: block.code }] : [],
        },
      ]
    case 'quote':
      return [{ type: 'blockquote', content: filled(block.children.flatMap(nodesOf)) }]
    case 'list': {
      const items = block.items.map(item => {
        const content = item.flatMap(nodesOf)
        // Every item begins with a line of text, if only an empty one.
        return { type: 'listItem', content: content[0]?.type === 'paragraph' ? content : [paragraph([]), ...content] }
      })
      return [{ type: block.ordered ? 'orderedList' : 'bulletList', attrs: block.ordered ? { start: block.start } : {}, content: items }]
    }
    case 'table': {
      const row = (type: string, cells: Inline[][]) => ({
        type: 'tableRow',
        content: cells.map(cell => ({ type, content: [paragraph(oneLine(cell))] })),
      })
      return [{ type: 'table', content: [row('tableHeader', block.head), ...block.rows.map(r => row('tableCell', r))] }]
    }
  }
}

const filled = (content: JSONContent[]) => (content.length ? content : [paragraph([])])

export const documentOf = (markdown: string): JSONContent => ({
  type: 'doc',
  content: filled(parseMarkdown(markdown).flatMap(nodesOf)),
})

// ── Text from anywhere else ──────────────────────────────────────────────────

const SIGN = /^([ \t]*)[•·▪◦‣●○–][ \t]+(?=\S)/
const ITEM = /^[ \t]*([-*+]|\d+[.)])[ \t]+\S/

/** Pasted text: the usual signs for a list make a list, and a line right after a list does not belong to it. */
export function fromElsewhere(text: string): string {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map(line => line.replace(SIGN, '$1- '))
  return lines
    .flatMap((line, i) => (i && ITEM.test(lines[i - 1]) && /^\S/.test(line) && !ITEM.test(line) ? ['', line] : [line]))
    .join('\n')
}

/** A single line of pasted text joins the one it is pasted into. Whole blocks stay blocks. */
export function sliceOf(text: string, schema: Schema): Slice {
  const nodes = Fragment.from(documentOf(fromElsewhere(text)).content!.map(node => schema.nodeFromJSON(node)))
  const open = (node: Node | null) => (node?.type.name === 'paragraph' ? 1 : 0)
  return new Slice(nodes, open(nodes.firstChild), open(nodes.lastChild))
}

// ── The editor's document to Markdown ────────────────────────────────────────

const WRAPS = ['bold', 'italic', 'strike'] as const
type Style = (typeof WRAPS)[number] | 'code'

/** A piece of text with everything that applies to it. */
interface Run {
  text: string
  styles: Set<Style>
  href?: string
}

const NEW_LINE = '\n'

/** Brackets and spaces would end the address of a link. */
const addressOf = (href: string) =>
  href.replace(/[\s()<>]/g, sign => `%${sign.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()}`)

/** An address in a text is a link by itself. It needs no brackets, and it has to stay as it is. */
const linksItself = (text: string, href?: string) =>
  href !== undefined && [text, `http://${text}`, `mailto:${text}`].some(address => addressOf(address) === href)

const same = (a: Run, b: Run) =>
  a.href === b.href && a.styles.size === b.styles.size && [...a.styles].every(style => b.styles.has(style))

function joined(runs: Run[]): Run[] {
  const out: Run[] = []
  for (const run of runs) {
    const last = out.at(-1)
    if (last && same(last, run)) last.text += run.text
    else if (run.text) out.push({ ...run, styles: new Set(run.styles) })
  }
  return out
}

function runsOf(node: Node): Run[] {
  const runs: Run[] = []
  node.forEach(child => {
    const styles = new Set(child.marks.map(m => m.type.name).filter((n): n is Style => n !== 'link'))
    const link = child.marks.find(m => m.type.name === 'link')
    const href = link && addressOf(link.attrs.href)
    if (child.type.name === 'hardBreak') runs.push({ text: NEW_LINE, styles: new Set() })
    else if (child.isText) runs.push({ text: child.text!, styles, href: linksItself(child.text!, href) ? undefined : href })
  })
  return joined(runs)
}

/** The same, from what the site would read. */
function runsRead(children: Inline[], styles: Style[] = [], href?: string): Run[] {
  return children.flatMap((part): Run[] => {
    switch (part.type) {
      case 'text':
        return [{ text: part.text, styles: new Set(styles), href: linksItself(part.text, href) ? undefined : href }]
      case 'code':
        return [{ text: part.text, styles: new Set([...styles, 'code']), href }]
      case 'break':
        return [{ text: NEW_LINE, styles: new Set() }]
      case 'link':
        return runsRead(part.children, styles, addressOf(part.href))
      case 'image':
        return []
      default:
        return runsRead(part.children, [...styles, part.type], href)
    }
  })
}

/** Spaces have no style that anybody could see, so they do not count when two texts are compared. */
const look = (runs: Run[]) =>
  joined(runs)
    .flatMap(run => [...run.text].map(sign => (/\s/.test(sign) ? sign : `${sign}${[...run.styles].sort()}${run.href ?? ''}`)))
    .join('')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, NEW_LINE)
    .trim()

const FENCE = /`+/g
const longest = (text: string) => Math.max(0, ...[...text.matchAll(FENCE)].map(m => m[0].length))

function codeSpan(text: string) {
  const fence = '`'.repeat(longest(text) + 1)
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : ''
  return fence + pad + text.replaceAll(NEW_LINE, ' ') + pad + fence
}

const SIGNS = /[\\`*_[\]<>~]/g
/** An address, with a "<" that follows it: a backslash between them would become a part of the address. */
const ADDRESS = /((?:https?:\/\/|www\.)[^\s<]+)(<?)|[\\`*_[\]<>~]/g
/** The text of a link is never searched for addresses, so there is nothing to spare. */
const inLink = (text: string) => text.replace(SIGNS, '\\$&')
const escaped = (text: string) => text.replace(ADDRESS, (sign, address) => (address ? sign : `\\${sign}`))
/** For an address that something follows without a space. */
const enclosed = (text: string) => text.replace(ADDRESS, (sign, address, next) => (address ? `<${address}>${next && '\\<'}` : `\\${sign}`))

/** The ways to write the same text, from the most readable one to the safest one. */
const WAYS = [
  { escape: (text: string) => text, italic: '*' },
  { escape: escaped, italic: '*' },
  { escape: escaped, italic: '_' },
  { escape: enclosed, italic: '*' },
]
type Way = (typeof WAYS)[number]

function writeRuns(runs: Run[], way: Way, wraps: readonly (typeof WRAPS)[number][] = WRAPS): string {
  let out = ''
  for (let i = 0; i < runs.length; ) {
    const run = runs[i]
    const until = (test: (r: Run) => boolean) => {
      let end = i + 1
      while (end < runs.length && test(runs[end])) end++
      const part = runs.slice(i, end)
      i = end
      return part
    }
    const wrap = wraps.find(style => run.styles.has(style))
    if (run.href !== undefined) {
      const { href } = run
      const inner = until(r => r.href === href).map(r => ({ ...r, href: undefined }))
      const inside = way === WAYS[0] ? way : { ...way, escape: inLink }
      out = `${out.replace(/!$/, '\\!')}[${writeRuns(inner, inside, wraps)}](${href})` // "!" before a link makes a picture.
    } else if (wrap) {
      const mark = { bold: '**', italic: way.italic, strike: '~~' }[wrap]
      const inner = writeRuns(until(r => r.styles.has(wrap)), way, wraps.filter(style => style !== wrap))
      // A mark has to touch the word it belongs to.
      const [, before, text, after] = inner.match(/^(\s*)([\s\S]*?)(\s*)$/)!
      out += text ? before + mark + text + mark + after : inner
    } else {
      out += run.styles.has('code') ? codeSpan(run.text) : way.escape(run.text)
      i++
    }
  }
  return out
}

/** Signs that would make something else of a line that begins with them. */
const LINE_START = /^(\s*)(#{1,6}(?=\s|$)|[-+*](?=\s|$)|>|<(?!https?:|www\.)|\[(?=[ xX]\](?:\s|$))|\||`{3,}|~{3,}|[-*_:](?=[-*_:|\s]*$))/
const NUMBER_START = /^(\s*\d+)([.)])(?=\s|$)/
const guard = (line: string) => line.replace(LINE_START, '$1\\$2').replace(NUMBER_START, '$1\\$2')

const WORD = /[\p{L}\p{M}\p{N}]/u
const EDGE_START = /^[^\p{L}\p{M}\p{N}\s]+/u
const EDGE_END = /[^\p{L}\p{M}\p{N}\s]+$/u

/** Between a sign and a letter, Markdown knows no end of a style: "**Note:**this". Then the sign goes without it. */
function softened(runs: Run[]): Run[] {
  const out: Run[] = runs.map(run => ({ ...run }))
  for (const style of WRAPS) {
    for (let i = 0; i < out.length; i++) {
      const run = out[i]
      if (!run.styles.has(style) || run.styles.has('code')) continue
      const without = new Set([...run.styles].filter(s => s !== style))
      const [before, after] = [out[i - 1], out[i + 1]]
      const end = !after?.styles.has(style) && WORD.test(after?.text[0] ?? '') ? run.text.match(EDGE_END)?.[0] : undefined
      const start = !before?.styles.has(style) && WORD.test(before?.text.at(-1) ?? '') ? run.text.match(EDGE_START)?.[0] : undefined
      if (end && end !== run.text) {
        out.splice(i, 1, { ...run, text: run.text.slice(0, -end.length) }, { ...run, text: end, styles: without })
      }
      if (start && start !== run.text) {
        out.splice(i, 1, { ...run, text: start, styles: without }, { ...out[i], text: out[i].text.slice(start.length) })
        i++
      }
    }
  }
  return out
}

/** Writes a text, and reads it again to make sure that it is still the same. `inside` a title or a cell, no line begins. */
function writeText(runs: Run[], inside = false): string {
  const write = (list: Run[], way: Way) => {
    const lines = writeRuns(joined(list), way).split(NEW_LINE).map(line => line.trimEnd())
    return (inside ? lines : lines.map(guard)).join(NEW_LINE)
  }
  const attempt = (list: Run[]) => {
    const wanted = (inside ? 'x ' : '') + look(list)
    return WAYS.map(way => write(list, way)).find(text => {
      const [first, ...more] = parseMarkdown(inside ? `x ${text}` : text)
      return !more.length && first?.type === 'text' && look(runsRead(first.children)) === wanted
    })
  }
  const easy = attempt(runs)
  if (easy !== undefined) return easy

  // Markdown cannot style just any part of a word. The words come first, and then every style that can stay.
  const wished = softened(runs)
  let kept = wished.map((run): Run => ({ text: run.text, styles: new Set() }))
  let text = attempt(wished) ?? attempt(kept) ?? write(kept, WAYS[1])
  if (attempt(wished) !== undefined) return text
  wished.forEach((run, i) => {
    const more = kept.with(i, run)
    const better = attempt(more)
    if (better === undefined) return
    kept = more
    text = better
  })
  return text
}

function trimmed(runs: Run[]): Run[] {
  const list = joined(runs)
  if (list[0]) list[0].text = list[0].text.trimStart()
  const last = list.at(-1)
  if (last) last.text = last.text.trimEnd()
  const kept = list.filter(run => run.text)
  return kept.length < list.length ? trimmed(kept) : kept
}

function linesOf(runs: Run[]): Run[][] {
  const lines: Run[][] = [[]]
  for (const run of runs) {
    run.text.split(NEW_LINE).forEach((text, i) => {
      if (i) lines.push([])
      if (text) lines.at(-1)!.push({ ...run, text })
    })
  }
  return lines
}

/** Without the sign at its beginning, which may have a style of its own. */
function withoutSign(line: Run[]): Run[] {
  let left = line.map(run => run.text).join('').match(LIST_SIGN)![0].length
  return line.map(run => {
    const cut = Math.min(left, run.text.length)
    left -= cut
    return { ...run, text: run.text.slice(cut) }
  })
}

/** In a table, code cannot hold a backslash before a line. */
const withoutCode = (run: Run) => new Set([...run.styles].filter(style => style !== 'code'))

const flat = (runs: Run[]) => trimmed(runs.map(run => ({ ...run, text: run.text.replace(/\s*\n\s*/g, ' ') })))
const lineOf = (node: Node) => {
  const runs = flat(runsOf(node)).map(run => (run.text.includes('\\|') ? { ...run, styles: withoutCode(run) } : run))
  return runs.length ? writeText(runs, true) : ''
}

const indent = (text: string, by: string) => text.replace(/\n(?!\n|$)/g, `\n${by}`)

function writeList(node: Node): string {
  const lines: string[] = []
  let number = node.type.name === 'orderedList' ? Number(node.attrs.start ?? 1) : 0
  node.forEach(item => {
    const parts: string[] = []
    item.forEach(child => {
      const text = writeBlock(child)
      // A list inside a list follows its line directly. Anything else needs some room.
      if (text) parts.push(parts.length && !/List$/.test(child.type.name) ? `\n${text}` : text)
    })
    if (!parts.length) return
    const sign = node.type.name === 'orderedList' ? `${number++}. ` : '- '
    lines.push(sign + indent(parts.join('\n'), ' '.repeat(sign.length)))
  })
  return lines.join('\n')
}

function writeTable(node: Node): string {
  const rows: string[][] = []
  node.forEach(row => {
    const cells: string[] = []
    row.forEach(cell => {
      const texts: string[] = []
      cell.forEach(child => void texts.push(lineOf(child)))
      cells.push(texts.filter(Boolean).join(' ').replaceAll('|', '\\|'))
    })
    rows.push(cells)
  })
  const width = Math.max(...rows.map(row => row.length))
  const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? '').join(' | ')} |`
  const [head = [], ...body] = rows
  return [line(head), `|${' --- |'.repeat(width)}`, ...body.map(line)].join('\n')
}

function writeBlock(node: Node): string {
  switch (node.type.name) {
    case 'paragraph': {
      const lines = linesOf(trimmed(runsOf(node)))
      // Lines that somebody began with "•" are the points of a list.
      const parts: { isList: boolean; lines: Run[][] }[] = []
      for (const line of lines) {
        const isList = LIST_SIGN.test(line.map(run => run.text).join(''))
        const last = parts.at(-1)
        if (last?.isList === isList) last.lines.push(line)
        else parts.push({ isList, lines: [line] })
      }
      return parts
        .map(({ isList, lines }) =>
          isList
            ? lines.map(line => `- ${writeText(trimmed(withoutSign(line)))}`).join('\n')
            : writeText(trimmed(lines.flatMap((line, i) => (i ? [{ text: NEW_LINE, styles: new Set<Style>() }, ...line] : line))))
        )
        .filter(Boolean)
        .join('\n\n')
    }
    case 'heading': {
      const text = lineOf(node)
      // Signs like this at the end would only count as decoration.
      return text && `${'#'.repeat(node.attrs.level)} ${text.replace(/(^|\s)(#+)$/, '$1\\$2')}`
    }
    case 'codeBlock': {
      const fence = '`'.repeat(Math.max(3, longest(node.textContent) + 1))
      return `${fence}${node.attrs.language ?? ''}\n${node.textContent}\n${fence}`
    }
    case 'image': {
      const { src, alt } = node.attrs
      // A picture on its way to the library has no address yet.
      return src && !src.startsWith('blob:') ? `![${(alt ?? '').replace(/\s+/g, ' ').replace(/[[\]\\]/g, '\\$&')}](${addressOf(src)})` : ''
    }
    case 'blockquote':
      return written(node).replace(/^/gm, '> ').replace(/^> $/gm, '>')
    case 'table':
      return writeTable(node)
    default:
      return writeList(node)
  }
}

/** While someone types, one block changes and the others stay the very same objects. */
const known = new WeakMap<Node, string>()

function written(parent: Node): string {
  const parts: string[] = []
  parent.forEach(node => {
    let text = known.get(node)
    if (text === undefined) known.set(node, (text = writeBlock(node)))
    if (text) parts.push(text)
  })
  return parts.join('\n\n')
}

export const markdownOf = (doc: Node): string => written(doc)
