import { Marked } from 'marked'
import { parseFragment, type DefaultTreeAdapterTypes as Tree } from 'parse5'
import { FILES, filesOf, pageOf, type Readme } from './github'

/**
 * Reads a README as GitHub shows it: Markdown with HTML in between. What comes out is plain data that
 * components/Readme.tsx draws. Only what is known here gets through, so nothing in a README can run as code.
 */

export interface Picture {
  src: string
  /** Another version for the night. */
  dark?: string
  alt: string
  /** Where a click leads. */
  href: string
}

export type Phrase =
  | string
  | { type: 'bold' | 'italic' | 'strike' | 'code' | 'key' | 'raised' | 'lowered'; children: Phrase[] }
  | { type: 'link'; href: string; children: Phrase[] }
  | { type: 'break' }

export interface Cell {
  align?: 'center' | 'right'
  parts: Part[]
}

export type Part =
  | { type: 'heading'; level: 2 | 3 | 4; id: string; text: string; children: Phrase[] }
  | { type: 'text'; children: Phrase[]; note?: boolean }
  | { type: 'pictures'; pictures: Picture[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'diagram'; code: string }
  | { type: 'list'; ordered: boolean; start: number; items: Part[][] }
  | { type: 'table'; head: Cell[]; rows: Cell[][] }
  /** A table without words of its own, which only puts pictures next to each other. */
  | { type: 'grid'; columns: number; cells: Part[][] }
  | { type: 'quote'; tone?: string; children: Part[] }
  /** Folded away until someone opens it. */
  | { type: 'more'; summary: Phrase[]; children: Part[] }

const GONE = /^(script|style|iframe|object|embed|svg|math|form|button|select|textarea|audio|video|link|meta|title|template|noscript|hr)$/
const BLOCK = /^(p|div|center|section|article|header|footer|main|h[1-6]|ul|ol|dl|dt|dd|table|pre|blockquote|details|figure|figcaption)$/
const STYLES: Record<string, 'bold' | 'italic' | 'strike' | 'code' | 'key' | 'raised' | 'lowered'> = {
  b: 'bold', strong: 'bold', i: 'italic', em: 'italic', cite: 'italic', s: 'strike', del: 'strike', strike: 'strike',
  code: 'code', samp: 'code', tt: 'code', kbd: 'key', sup: 'raised', sub: 'lowered',
}

/** Everything else, such as badges and counters, comes from other servers and says nothing about the project. */
const PICTURES = /^https:\/\/(raw\.githubusercontent\.com|user-images\.githubusercontent\.com|github\.com\/user-attachments\/assets)\//
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i

const markdown = new Marked({ gfm: true })

type Place = Pick<Readme, 'repo' | 'folder'>

const tagOf = (node: Tree.Node) => ('tagName' in node ? node.tagName : '')
const kidsOf = (node: Tree.Node) => ('childNodes' in node ? node.childNodes : [])
const attr = (node: Tree.Node, name: string) => ('attrs' in node ? node.attrs.find(a => a.name === name)?.value : undefined)?.trim()
const find = (node: Tree.Node, tag: RegExp): Tree.Node[] =>
  kidsOf(node).flatMap(kid => (tag.test(tagOf(kid)) ? [kid] : find(kid, tag)))
const rawText = (node: Tree.Node): string => ('value' in node ? node.value : kidsOf(node).map(rawText).join(''))

export const wordsIn = (phrases: Phrase[]): string =>
  phrases.map(p => (typeof p === 'string' ? p : p.type === 'break' ? ' ' : wordsIn(p.children))).join('')

/** The part of an address after #, made from a title in the same way as on GitHub. */
const slugOf = (title: string) =>
  title.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')

function decoded(text: string): string {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

class Reader {
  /** The first title, when it is the one of the whole README. */
  title = ''
  /** The titles so far. Two with the same words get different addresses. */
  private slugs = new Map<string, number>()
  private place: Place

  constructor(place: Place) {
    this.place = place
  }

  /** `top` is the first folder of the repository. An address without a server starts from the README's folder. */
  private url(address: string, top: string): string {
    const isInside = !/^([a-z][a-z\d+.-]*:|\/\/)/i.test(address)
    try {
      const { protocol, href } = new URL(
        !isInside ? address : address.startsWith('/') ? top + address.slice(1) : top + this.place.folder + address,
        top
      )
      return /^(https?|mailto):$/.test(protocol) ? href : ''
    } catch {
      return ''
    }
  }

  /** A picture in a repository can also be linked by its page on GitHub. This is always the address of the file. */
  private file(address: string): string {
    const url = this.url(address, filesOf(this.place.repo))
    const [, repo, path] = url.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\/([^?#]+)/) ?? []
    return repo ? `${FILES}${repo}/${path}` : url
  }

  private link(address: string): string {
    if (address.startsWith('#')) return `#readme-${decoded(address.slice(1)).toLowerCase()}`
    return this.url(address, `${pageOf(this.place.repo)}/blob/HEAD/`)
  }

  private picture(node: Tree.Node, href?: string): Picture | null {
    const image = tagOf(node) === 'picture' ? find(node, /^img$/)[0] : node
    const src = image && this.file(attr(image, 'src') ?? '')
    if (!src || !PICTURES.test(src)) return null
    const night = find(node, /^source$/).find(s => /prefers-color-scheme:\s*dark/.test(attr(s, 'media') ?? ''))
    const dark = night && this.file((attr(night, 'srcset') ?? '').split(/[\s,]/)[0])
    return { src, alt: attr(image, 'alt') ?? '', href: href || src, ...(dark && PICTURES.test(dark) && { dark }) }
  }

  /** Words, and the pictures between them. */
  private phrases(nodes: Tree.Node[], pictures: Picture[] = []): Phrase[] {
    return nodes.flatMap((node): Phrase[] => {
      if (node.nodeName === '#text') return [(node as Tree.TextNode).value.replace(/[\s\u00a0]+/g, ' ')]
      const tag = tagOf(node)
      if (!tag || GONE.test(tag)) return []
      if (tag === 'br') return [{ type: 'break' }]
      if (tag === 'input') return [attr(node, 'checked') === undefined ? '☐ ' : '☑ ']
      if (tag === 'img' || tag === 'picture') {
        const picture = this.picture(node)
        if (picture) pictures.push(picture)
        return []
      }
      if (tag === 'a') {
        const href = this.link(attr(node, 'href') ?? '')
        const inside: Picture[] = []
        const children = this.phrases(kidsOf(node), inside)
        pictures.push(...inside.map(p => ({ ...p, href: href.startsWith('https:') ? href : p.href })))
        if (!wordsIn(children).trim()) return []
        // A link to somebody's own computer leads nowhere from here.
        if (LOCAL.test(href)) return [{ type: 'code', children: [wordsIn(children)] }]
        return href ? [{ type: 'link', href, children }] : children
      }
      if (tag === 'code' || tag === 'samp' || tag === 'tt') return [{ type: 'code', children: [rawText(node)] }]
      const children = this.phrases(kidsOf(node), pictures)
      const style = STYLES[tag]
      return style && wordsIn(children).trim() ? [{ type: style, children }] : children
    })
  }

  /** One paragraph becomes text, pictures or both. */
  private paragraph(nodes: Tree.Node[]): Part[] {
    const pictures: Picture[] = []
    const children = trimmed(this.phrases(nodes, pictures))
    const parts: Part[] = pictures.length ? [{ type: 'pictures', pictures }] : []
    if (!wordsIn(children).trim() || isJumpLine(children)) return parts
    const [only] = children
    const note = children.length === 1 && typeof only === 'object' && only.type === 'lowered'
    return [...parts, note ? { type: 'text', note, children: only.children } : { type: 'text', children }]
  }

  private cell(node: Tree.Node): Cell {
    const align = attr(node, 'align')
    return { parts: this.parts(kidsOf(node)), ...((align === 'center' || align === 'right') && { align }) }
  }

  private table(node: Tree.Node): Part[] {
    const rows = find(node, /^tr$/).map(row => kidsOf(row).filter(n => /^t[hd]$/.test(tagOf(n))))
    if (!rows.length) return []
    const titled = rows[0].every(n => tagOf(n) === 'th')
    if (!titled && find(node, /^img$/).length) {
      return [{ type: 'grid', columns: Math.max(...rows.map(r => r.length)), cells: rows.flat().map(n => this.parts(kidsOf(n))).filter(c => c.length) }]
    }
    const [first, ...rest] = rows.map(row => row.map(n => this.cell(n)))
    const named = titled && first.some(c => c.parts.length)
    return [{ type: 'table', head: named ? first : [], rows: titled ? rest : [first, ...rest] }]
  }

  private heading(node: Tree.Node, level: number): Part[] {
    const children = trimmed(this.phrases(kidsOf(node)))
    const text = wordsIn(children).trim()
    if (!text) return []
    const isFirst = !this.slugs.size
    const slug = slugOf(text)
    const seen = this.slugs.get(slug) ?? 0
    this.slugs.set(slug, seen + 1)
    if (isFirst && level === 1) {
      this.title = text
      return []
    }
    const id = `readme-${slug}${seen ? `-${seen}` : ''}`
    return [{ type: 'heading', level: Math.min(4, Math.max(2, level)) as 2 | 3 | 4, id, text, children }]
  }

  private block(node: Tree.Node, tag: string): Part[] {
    if (/^h[1-6]$/.test(tag)) return this.heading(node, Number(tag[1]))
    switch (tag) {
      case 'ul':
      case 'ol': {
        const items = kidsOf(node).filter(n => tagOf(n) === 'li').map(n => this.parts(kidsOf(n))).filter(i => i.length)
        return items.length ? [{ type: 'list', ordered: tag === 'ol', start: Number(attr(node, 'start')) || 1, items }] : []
      }
      case 'table':
        return this.table(node)
      case 'pre': {
        const lang = (attr(find(node, /^code$/)[0] ?? node, 'class') ?? '').match(/language-(\S+)/)?.[1].toLowerCase() ?? ''
        const code = rawText(node).replace(/^\n|\s+$/g, '')
        return code ? [lang === 'mermaid' ? { type: 'diagram', code } : { type: 'code', lang, code }] : []
      }
      case 'blockquote':
        return quote(this.parts(kidsOf(node)))
      case 'details': {
        const title = kidsOf(node).find(n => tagOf(n) === 'summary')
        const children = this.parts(kidsOf(node).filter(n => n !== title))
        const summary = title ? trimmed(this.phrases(kidsOf(title))) : []
        return children.length ? [{ type: 'more', summary: summary.length ? summary : ['More'], children }] : []
      }
      case 'p':
        // A paragraph around blocks is one that the author has centered.
        return kidsOf(node).some(n => BLOCK.test(tagOf(n))) ? this.parts(kidsOf(node)) : this.paragraph(kidsOf(node))
      default:
        return this.parts(kidsOf(node))
    }
  }

  parts(nodes: Tree.Node[]): Part[] {
    const out: Part[] = []
    let line: Tree.Node[] = []
    const end = () => {
      out.push(...this.paragraph(line))
      line = []
    }
    for (const node of nodes) {
      const tag = tagOf(node)
      // Some wrap a whole table or picture row in a link or a <span>.
      const isBlock = BLOCK.test(tag) || (tag !== '' && !GONE.test(tag) && tag !== 'picture' && find(node, BLOCK).length > 0)
      if (!isBlock) line.push(node)
      else {
        end()
        out.push(...this.block(node, tag))
      }
    }
    end()
    return out
  }
}

/** Without the space around them. */
function trimmed(phrases: Phrase[]): Phrase[] {
  const isSpace = (p: Phrase | undefined) => (typeof p === 'string' ? !p.trim() : p?.type === 'break')
  let [from, to] = [0, phrases.length]
  while (from < to && isSpace(phrases[from])) from++
  while (to > from && isSpace(phrases[to - 1])) to--
  return phrases.slice(from, to).map((p, i, all) => {
    if (typeof p !== 'string') return p
    const start = i === 0 ? p.trimStart() : p
    return i === all.length - 1 ? start.trimEnd() : start
  })
}

/** "Demo · Features · How it works": the page has a list of its contents already. */
function isJumpLine(phrases: Phrase[]): boolean {
  const links = phrases.flatMap(p => (typeof p === 'object' && p.type === 'link' ? [p] : []))
  if (links.length < 3 || !links.every(l => l.href.startsWith('#'))) return false
  const others = phrases.filter(p => typeof p === 'string' || p.type !== 'link')
  return wordsIn(others).replace(/[\s|·•:—–/-]/g, '').length <= 12
}

/** GitHub's notes begin with a mark such as [!NOTE]. */
function quote(children: Part[]): Part[] {
  const [first, ...rest] = children
  if (!first) return []
  const start = first.type === 'text' && typeof first.children[0] === 'string' ? first.children[0] : ''
  const [mark, tone] = start.match(/^\s*\[!(\w+)\]\s*/) ?? []
  if (!mark || first.type !== 'text') return [{ type: 'quote', children }]
  const left = trimmed([start.slice(mark.length), ...first.children.slice(1)])
  return [{ type: 'quote', tone: tone.toLowerCase(), children: left.length ? [{ type: 'text', children: left }, ...rest] : rest }]
}

/** Every link inside the README that has no title to go to becomes plain text. */
function settle(parts: Part[], ids: Set<string>): Part[] {
  const phrases = (list: Phrase[]): Phrase[] =>
    list.flatMap((p): Phrase[] => {
      if (typeof p === 'string' || p.type === 'break') return [p]
      const children = phrases(p.children)
      return p.type === 'link' && p.href.startsWith('#') && !ids.has(p.href.slice(1)) ? children : [{ ...p, children }]
    })
  const cells = (list: Cell[]) => list.map(c => ({ ...c, parts: settle(c.parts, ids) }))
  return parts.map((part): Part => {
    switch (part.type) {
      case 'heading':
      case 'text':
        return { ...part, children: phrases(part.children) }
      case 'list':
        return { ...part, items: part.items.map(i => settle(i, ids)) }
      case 'table':
        return { ...part, head: cells(part.head), rows: part.rows.map(cells) }
      case 'grid':
        return { ...part, cells: part.cells.map(c => settle(c, ids)) }
      case 'quote':
        return { ...part, children: settle(part.children, ids) }
      case 'more':
        return { ...part, summary: phrases(part.summary), children: settle(part.children, ids) }
      default:
        return part
    }
  })
}

const everyPart = (parts: Part[]): Part[] =>
  parts.flatMap(p => {
    if (p.type === 'list') return [p, ...p.items.flatMap(everyPart)]
    if (p.type === 'grid') return [p, ...p.cells.flatMap(everyPart)]
    if (p.type === 'table') return [p, ...[p.head, ...p.rows].flat().flatMap(c => everyPart(c.parts))]
    if (p.type === 'quote' || p.type === 'more') return [p, ...everyPart(p.children)]
    return [p]
  })

export interface ReadReadme {
  /** Its first title. The page has one of its own, so it is not among the parts. */
  title: string
  parts: Part[]
}

export function readReadme({ text, ...place }: Readme): ReadReadme {
  try {
    const reader = new Reader(place)
    const parts = reader.parts(parseFragment(markdown.parse(text, { async: false })).childNodes)
    const ids = new Set(everyPart(parts).flatMap(p => (p.type === 'heading' ? [p.id] : [])))
    return { title: reader.title, parts: settle(parts, ids) }
  } catch {
    // Nested thousands of levels deep, for example. The page is worth more than its README.
    return { title: '', parts: [] }
  }
}

export const contentsOf = (parts: Part[]) => parts.flatMap(p => (p.type === 'heading' && p.level === 2 ? [{ id: p.id, text: p.text }] : []))

export const picturesOf = (parts: Part[]): Picture[] => everyPart(parts).flatMap(p => (p.type === 'pictures' ? p.pictures : []))

export const isMoving = (src: string) => /\.gif($|[?#])/i.test(src)
