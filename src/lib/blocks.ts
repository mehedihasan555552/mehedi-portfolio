import { Lexer, Marked, type Token, type Tokens } from 'marked'

/**
 * Turns Markdown into plain data. The site draws it with src/lib/markdown.tsx and the admin's editor writes in it,
 * so both always read a text in the same way. HTML inside a text is shown as it was typed and never run.
 */
export type Inline =
  | { type: 'text' | 'code'; text: string }
  | { type: 'bold' | 'italic' | 'strike'; children: Inline[] }
  | { type: 'link'; href: string; children: Inline[] }
  | { type: 'image'; src: string; alt: string }
  | { type: 'break' }

export type Block =
  | { type: 'text'; children: Inline[] }
  | { type: 'heading'; level: 2 | 3; children: Inline[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; ordered: boolean; start: number; items: Block[][] }
  | { type: 'quote'; children: Block[] }
  | { type: 'table'; head: Inline[][]; rows: Inline[][][] }

const marked = new Marked({
  gfm: true,
  breaks: true, // A new line is a new line, as everybody expects who does not know Markdown.
  tokenizer: {
    // These read something into signs that nobody meant: an indented line, "Text" over "---", or a line with "<b>".
    code: () => undefined,
    lheading: () => undefined,
    html: () => undefined,
  },
})

/** Signs that people type for a list. Markdown itself only knows -, * and +. */
export const LIST_SIGN = /^[ \t]*[•·▪◦‣●○][ \t]+(?=\S)/

function withLists(source: string): string {
  if (!/[•·▪◦‣●○]/.test(source)) return source
  let fence = ''
  let wasItem = false
  return source.split('\n').flatMap(line => {
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1] ?? ''
    if (mark && (!fence || mark.startsWith(fence))) fence = fence ? '' : mark
    const isItem = !fence && LIST_SIGN.test(line)
    // A line right after such a list does not belong to its last point.
    const isNext = wasItem && !isItem && /^\S/.test(line)
    wasItem = isItem
    return isItem ? [line.replace(LIST_SIGN, sign => sign.replace(/\S/, '-'))] : isNext ? ['', line] : [line]
  }).join('\n')
}

export const parseMarkdown = (source: string): Block[] =>
  new Lexer(marked.defaults).lex(withLists(source.trim())).flatMap(blocksOf)

function blocksOf(token: Token): Block[] {
  switch (token.type) {
    case 'heading':
      return [{ type: 'heading', level: token.depth <= 2 ? 2 : 3, children: inlineOf(token.tokens) }]
    case 'code':
      return [{ type: 'code', lang: token.lang?.trim() || 'text', code: token.text }]
    case 'list': {
      const { ordered, start, items } = token as Tokens.List
      return [{ type: 'list', ordered, start: Number(start) || 1, items: items.map(itemOf) }]
    }
    case 'blockquote':
      return [{ type: 'quote', children: (token.tokens ?? []).flatMap(blocksOf) }]
    case 'table': {
      const { header, rows } = token as Tokens.Table
      return [{ type: 'table', head: header.map(c => inlineOf(c.tokens)), rows: rows.map(r => r.map(c => inlineOf(c.tokens))) }]
    }
    case 'paragraph':
    case 'text': {
      const children = inlineOf(token.tokens ?? [token])
      return children.length ? [{ type: 'text', children }] : []
    }
    default:
      return [] // Empty lines, and rules between sections that have headings anyway.
  }
}

function itemOf({ tokens, task, checked }: Tokens.ListItem): Block[] {
  const blocks = tokens.flatMap(blocksOf)
  if (!task) return blocks
  const box: Inline = { type: 'text', text: checked ? '☑ ' : '☐ ' }
  const [first, ...rest] = blocks
  return first?.type === 'text' ? [{ ...first, children: [box, ...first.children] }, ...rest] : [{ type: 'text', children: [box] }, ...blocks]
}

function inlineOf(tokens: Token[] = []): Inline[] {
  const out: Inline[] = []
  const add = (text: string) => {
    const last = out.at(-1)
    if (last?.type === 'text') last.text += text
    else if (text) out.push({ type: 'text', text })
  }
  for (const token of tokens) {
    switch (token.type) {
      case 'strong':
        out.push({ type: 'bold', children: inlineOf(token.tokens) })
        break
      case 'em':
        out.push({ type: 'italic', children: inlineOf(token.tokens) })
        break
      case 'del':
        out.push({ type: 'strike', children: inlineOf(token.tokens) })
        break
      case 'codespan':
        out.push({ type: 'code', text: token.text })
        break
      case 'link':
        out.push({ type: 'link', href: token.href, children: inlineOf(token.tokens) })
        break
      case 'image':
        out.push({ type: 'image', src: token.href, alt: token.text })
        break
      case 'br':
        out.push({ type: 'break' })
        break
      default:
        if ('tokens' in token && token.tokens) inlineOf(token.tokens).forEach(i => (i.type === 'text' ? add(i.text) : out.push(i)))
        else add(('text' in token ? token.text : token.raw).replace(/\n/g, ' '))
    }
  }
  return out
}

/** Only the words, without any formatting. */
export const wordsOf = (children: Inline[]): string =>
  children.map(i => ('text' in i ? i.text : 'children' in i ? wordsOf(i.children) : i.type === 'break' ? ' ' : '')).join('')

/** Code in this language describes a diagram (Mermaid), and the site draws it. */
export const DIAGRAM = 'mermaid'

/** How many words there are to read, code included. */
export const wordsIn = (blocks: Block[]): number =>
  blocks.reduce((sum, b) => {
    const count = (text: string) => text.split(/\s+/).filter(Boolean).length
    if (b.type === 'code') return b.lang === DIAGRAM ? sum : sum + count(b.code)
    if (b.type === 'list') return sum + b.items.reduce((n, item) => n + wordsIn(item), 0)
    if (b.type === 'quote') return sum + wordsIn(b.children)
    if (b.type === 'table') return sum + [b.head, ...b.rows].flat().reduce((n, cell) => n + count(wordsOf(cell)), 0)
    return sum + count(wordsOf(b.children))
  }, 0)

/** The lines of a text, without headings, code and tables. */
function linesOf(blocks: Block[]): string[] {
  return blocks.flatMap(b => {
    if (b.type === 'quote') return linesOf(b.children)
    if (b.type === 'list') return b.items.flatMap(linesOf)
    if (b.type !== 'text') return []
    const lines: Inline[][] = [[]]
    for (const part of b.children) part.type === 'break' ? lines.push([]) : lines.at(-1)!.push(part)
    return lines.map(line => wordsOf(line).replace(/\s+/g, ' ').trim()).filter(Boolean)
  })
}

/**
 * How a text begins, for lists and search engines: whole words, and at most `longest` characters. Many texts repeat
 * their `title` in the first line, which would stand there twice.
 */
export function beginningOf(source: string, longest = 240, title = ''): string {
  const lines = linesOf(parseMarkdown(source))
  if (lines.length > 1 && lines[0].toLowerCase() === title.trim().toLowerCase()) lines.shift()
  // Lines of a list often have no sign at their end, and would run into each other.
  const text = lines.map((line, i) => (i < lines.length - 1 && /[\p{L}\p{N})”"]$/u.test(line) ? `${line}.` : line)).join(' ')
  if (text.length <= longest) return text
  const cut = text.slice(0, longest + 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), longest * 0.6)).replace(/[\s.,:;–—-]+$/, '')}…`
}
