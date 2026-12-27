import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSchema } from '@tiptap/core'
import { Node } from '@tiptap/pm/model'
import { blogs } from '@/data/blogs'
import { DEFAULT_DB } from '@/data/defaultDb'
import { beginningOf, parseMarkdown, type Block, type Inline } from '@/lib/blocks'
import { CODE, IMAGE, TABLE, TEXT } from './extensions'
import { documentOf, fromElsewhere, markdownOf } from './markdown'

const schema = getSchema([...TEXT, CODE, IMAGE, TABLE])
const open = (markdown: string) => {
  const doc = Node.fromJSON(schema, documentOf(markdown))
  doc.check()
  return doc
}
const save = (markdown: string) => markdownOf(open(markdown))

/** What a visitor sees: every sign with its style. How the styles are nested makes no difference. */
function seen(blocks: Block[]): unknown {
  const signs = (children: Inline[], style = ''): string[] =>
    children.flatMap(part => {
      if (part.type === 'break') return ['↵']
      if (part.type === 'image') return [`[${part.src}|${part.alt}]`]
      if ('text' in part) return [...part.text].map(c => (/\s/.test(c) ? c : c + [...new Set(style + (part.type === 'code' ? 'c' : ''))].sort().join('')))
      return signs(part.children, style + (part.type === 'link' ? `(${part.href})` : part.type[0]))
    })
  const line = (children: Inline[]) => signs(children).join('').replace(/\s*↵\s*/g, '↵').replace(/^[\s↵]+|[\s↵]+$/g, '')
  return blocks.flatMap((b): unknown[] => {
    switch (b.type) {
      case 'text':
      case 'heading':
        return line(b.children) ? [[b.type, 'level' in b ? b.level : 0, line(b.children)]] : []
      case 'code':
        return [b]
      case 'quote':
        return [['quote', seen(b.children)]]
      case 'list':
        return [['list', b.ordered, b.ordered ? b.start : 1, b.items.map(seen)]]
      case 'table':
        return [['table', b.head.map(line), b.rows.map(row => row.map(line))]]
    }
  })
}

test('every article and project looks the same after it was opened and saved', () => {
  const texts = [
    ...blogs.map(post => post.content),
    ...DEFAULT_DB.projects.flatMap(p => [p.description, p.longDescription ?? '']),
  ].filter(Boolean)
  assert.ok(texts.length > 25)
  for (const text of texts) {
    const saved = save(text)
    assert.deepEqual(seen(parseMarkdown(saved)), seen(parseMarkdown(text)))
    assert.equal(save(saved), saved) // The second time, nothing changes any more.
  }
})

test('signs that mean something in Markdown stay what they are', () => {
  for (const text of ['# not a title', '- not a list', '1. not a list', '> no quote', '5 * 3 * 2 = 30', '*stars*', '_lines_', 'a `tick', '[no](link)', '![no](image)', '| no | table |', '---', '***', '```', '~~no~~', 'a \\ b', '\\*', 'snake_case_name', '<b>no html</b>', 'a < b > c', '&amp;', '#LLM #vLLM', '+ plus', '2) two', '[ ] open', '[x] done', '--', 'x**y**z', '`a` `` b', '1986. A year']) {
    const doc = Node.fromJSON(schema, { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }] })
    const again = open(markdownOf(doc))
    assert.equal(again.childCount, 1, text)
    assert.equal(again.firstChild!.type.name, 'paragraph', `${text} → ${markdownOf(doc)}`)
    assert.equal(again.textContent, text, markdownOf(doc))
  }
})

/** The same "random" texts in every run, so that a failure can be repeated. */
function dice() {
  let seed = 7
  const random = (n: number) => {
    seed = (seed + 0x6d2b79f5) | 0
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) % n
  }
  return { random, pick: <T,>(list: T[]) => list[random(list.length)] }
}

test('normal writing keeps every style', () => {
  const { random, pick } = dice()
  const WORDS = ['agents', 'vLLM', 'KV cache', 'GPT-4o', 'বাংলা', '“quoted”', '(for example)', 'snake_case', '100%', '3 * 4', 'C#', 'a/b', 'don’t', 'e.g.', '🚀 launch', 'https://a.dev/x_y']
  const AFTER = ['', '', '', ',', '.', ':', '!', '?', ';', ')', ' —']
  for (let round = 0; round < 3000; round++) {
    const content = Array.from({ length: 1 + random(9) }, () => {
      const styles = ['bold', 'italic', 'strike', 'code'].filter(() => random(5) === 0).map(type => ({ type }))
      const link = random(8) === 0 ? [{ type: 'link', attrs: { href: 'https://a.dev/w_(x)' } }] : []
      const text = Array.from({ length: 1 + random(3) }, () => pick(WORDS)).join(' ')
      return [
        { type: 'text', text, marks: [...styles, ...link] },
        { type: 'text', text: `${pick(AFTER)} ` },
      ]
    }).flat()
    const doc = Node.fromJSON(schema, { type: 'doc', content: [{ type: pick(['paragraph', 'heading']), content }] })
    const markdown = markdownOf(doc)
    const styles = (node: Node) => {
      const out: string[] = []
      node.descendants(child => {
        // An address is a link by itself, so only the other ones are compared.
        const marks = child.marks.filter(m => m.attrs.href !== child.text).map(m => m.type.name + decodeURI(m.attrs.href ?? '').replace('%28', '(').replace('%29', ')'))
        for (const sign of child.text ?? '') if (/\S/.test(sign)) out.push(sign + marks.sort())
      })
      return out.join(' ')
    }
    assert.equal(styles(open(markdown)), styles(doc), markdown)
  }
})

test('any text survives, whatever is in it', () => {
  const { random, pick } = dice()
  const WORDS = ['agent', 'vLLM', 'a', 'x*y', '**', '*', '_', '`', '[', ']', '(b)', '#', '-', '1.', '>', '|', '~~', '\\', '🦙', 'বাংলা', 'Note:', '"quoted"', '<i>', 'end.', '!', '100%', '→', "it's", '&', 'https://a.dev/x_y?a=1&b=(2)', '--', '=']
  const STYLES = ['bold', 'italic', 'strike', 'code']
  const text = () => {
    const words = Array.from({ length: 1 + random(4) }, () => pick(WORDS)).join(pick([' ', ' ', '']))
    const marks = STYLES.filter(() => random(6) === 0).map(type => ({ type }))
    const link = random(9) === 0 ? [{ type: 'link', attrs: { href: pick(['https://a.dev', '/blog', 'mailto:a@b.dev', 'https://a.dev/w_(x)']) } }] : []
    return { type: 'text', text: pick(['', ' ']) + words + pick(['', ' ']), marks: [...marks, ...link] }
  }
  const line = (breaks = true) => ({ type: 'paragraph', content: Array.from({ length: random(5) }, () => (breaks && random(8) === 0 ? { type: 'hardBreak' } : text())) })
  const image = () => ({ type: 'image', attrs: { src: 'https://a.dev/b.webp#10x20', alt: pick(['', 'A [cat]', 'x']) } })
  const list = (depth: number): object => ({
    type: pick(['bulletList', 'orderedList']),
    content: Array.from({ length: 1 + random(3) }, () => ({ type: 'listItem', content: [line(), ...(depth && random(3) === 0 ? [list(depth - 1)] : []), ...(random(6) === 0 ? [line()] : [])] })),
  })
  const cell = (type: string) => ({ type, content: [line(false)] })
  const block = (): object =>
    pick([
      line, line, line,
      () => ({ type: 'heading', attrs: { level: pick([2, 3]) }, content: [text(), text()] }),
      () => list(2),
      () => ({ type: 'codeBlock', attrs: { language: pick([null, 'python']) }, content: [{ type: 'text', text: pick(['a = 1\n\n  b', '```\nx\n```', '# x', ' ']) }] }),
      () => ({ type: 'blockquote', content: [line(), ...(random(3) ? [] : [list(0), line()])] }),
      () => ({ type: 'table', content: [{ type: 'tableRow', content: [cell('tableHeader'), cell('tableHeader')] }, { type: 'tableRow', content: [cell('tableCell'), cell('tableCell')] }] }),
      image,
    ])()

  let styled = 0
  let kept = 0
  for (let round = 0; round < 4000; round++) {
    const doc = Node.fromJSON(schema, { type: 'doc', content: Array.from({ length: 1 + random(4) }, block) })
    const markdown = markdownOf(doc)
    const again = open(markdown)
    const words = (node: Node) => node.textBetween(0, node.content.size, ' ', leaf => (leaf.type.name === 'image' ? `[${leaf.attrs.alt}]` : ' ')).replace(/\s+/g, '')
    assert.equal(words(again), words(doc), `\n${JSON.stringify(doc.toJSON())}\n\n${markdown}`)
    // Opening and saving it once more changes nothing that anybody could see.
    assert.deepEqual(seen(parseMarkdown(markdownOf(again))), seen(parseMarkdown(markdown)), markdown)
    const count = (node: Node) => {
      let n = 0
      node.descendants(child => void (n += child.marks.filter(m => m.type.name !== 'link').length * child.textContent.trim().length))
      return n
    }
    styled += count(doc)
    kept += count(again)
  }
  // Markdown cannot style just any sign inside a word.
  assert.ok(kept / styled > 0.92, `${((kept / styled) * 100).toFixed(1)}% of the styles kept`)
})

test('a post that was pasted from another site keeps its lines and its lists', () => {
  const post = `Ollama for development. vLLM for production.
Both run LLMs on your own hardware, but they solve different problems.

🦙 Ollama: built for simplicity
· Install it, pull a model, and start in minutes
· Runs on Mac, Windows, and Linux
My rule of thumb:
1 user, local machine → Ollama

#LLM #vLLM #Ollama`
  const markdown = markdownOf(open(fromElsewhere(post)))
  assert.equal(
    markdown,
    `Ollama for development. vLLM for production.
Both run LLMs on your own hardware, but they solve different problems.

🦙 Ollama: built for simplicity

- Install it, pull a model, and start in minutes
- Runs on Mac, Windows, and Linux

My rule of thumb:
1 user, local machine → Ollama

#LLM #vLLM #Ollama`
  )
})

test('a checklist keeps its boxes', () => {
  assert.equal(save('- [x] Write it\n- [ ] Post it'), '- ☑ Write it\n- ☐ Post it')
})

test('the beginning of a text reads like a sentence', () => {
  const text = '## Heading\n\nThe title\nFirst **bold** line\nand more.\n\n- One\n- Two\n\n```\ncode\n```'
  assert.equal(beginningOf(text), 'The title. First bold line. and more. One. Two')
  assert.equal(beginningOf(text, 240, 'The Title'), 'First bold line. and more. One. Two')
  assert.equal(beginningOf('Some words, and more of them here', 14), 'Some words…')
})

test('lines that begin with a dot are a list, wherever they come from', () => {
  const post = 'Ollama: built for simplicity\n• Install it\n• Runs on Mac\nThe useful part\n\n```\n• not here\n```'
  assert.deepEqual(parseMarkdown(post).map(b => b.type), ['text', 'list', 'text', 'code'])
  assert.equal(save(post), 'Ollama: built for simplicity\n\n- Install it\n- Runs on Mac\n\nThe useful part\n\n```\n• not here\n```')
  // The same, typed line by line in the editor.
  const line = (text: string, bold = false) => ({ type: 'text', text, ...(bold && { marks: [{ type: 'bold' }] }) })
  const typed = { type: 'paragraph', content: [line('Bold title', true), { type: 'hardBreak' }, line('· One'), { type: 'hardBreak' }, line('· '), line('Two', true), { type: 'hardBreak' }, line('End')] }
  assert.equal(markdownOf(Node.fromJSON(schema, { type: 'doc', content: [typed] })), '**Bold title**\n\n- One\n- **Two**\n\nEnd')
})
