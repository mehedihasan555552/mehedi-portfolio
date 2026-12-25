'use client'
import { useId, useRef, useState } from 'react'
import { readingMinutes } from '@/lib/posts'
import { pickImage } from './dialogs'
import { Grow, type Bound } from './fields'
import { plural, useShortcut } from './format'
import Icon, { type IconName } from './Icon'
import { useAdmin } from './store'
import { attempt } from './toast'
import type { Media } from './types'

/** The preview listens for this and scrolls to the section that is being written. */
export const SECTION = 'admin:section'

const HEADING = /^#{1,4}\s+.+$/
const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/
const LINK = /^https?:\/\/\S+$/

/** The size after the address lets the site reserve the space, and send a phone a smaller file. */
const addressOf = ({ url, width, height }: Media) => (width && height ? `${url}#${width}x${height}` : url)
const TABLE = '| Column | Column |\n| --- | --- |\n| Value | Value |'

/** How many headings come before the caret, and whether it is inside a code block. */
function placeOf(text: string, caret: number) {
  let headings = 0
  let inCode = false
  for (const line of text.slice(0, caret).split('\n')) {
    if (line.trim().startsWith('```')) inCode = !inCode
    else if (!inCode && HEADING.test(line.trim())) headings++
  }
  return { headings, inCode }
}

export default function MarkdownField({ name, value, onChange, problem }: Bound<string>) {
  const id = useId()
  const box = useRef<HTMLTextAreaElement>(null)
  const section = useRef(-1)
  const { addMedia } = useAdmin()
  const [active, setActive] = useState(0)
  const shortcut = useShortcut()

  /** Types for the person, in the way that the browser's own undo understands. */
  const type = (text: string, start: number, end: number) => {
    const area = box.current!
    area.focus()
    area.setSelectionRange(start, end)
    if (document.execCommand('insertText', false, text)) return
    area.setRangeText(text, start, end, 'end')
    onChange(area.value)
  }

  const wrap = (mark: string, sample: string) => {
    const area = box.current!
    const { selectionStart: a, selectionEnd: b, value: text } = area
    const chosen = text.slice(a, b)
    const around = text.slice(a - mark.length, a) === mark && text.slice(b, b + mark.length) === mark
    // One star next to bold text belongs to the bold.
    const insideBold = mark === '*' && /(^|[^*])\*\*$/.test(text.slice(0, a))
    if (chosen && around && !insideBold) {
      type(chosen, a - mark.length, b + mark.length)
      area.setSelectionRange(a - mark.length, b - mark.length)
      return
    }
    const inner = chosen || sample
    type(mark + inner + mark, a, b)
    area.setSelectionRange(a + mark.length, a + mark.length + inner.length)
  }

  const changeLines = (change: (line: string, index: number, all: string[]) => string) => {
    const area = box.current!
    const start = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1
    const next = area.value.indexOf('\n', area.selectionEnd)
    const end = next < 0 ? area.value.length : next
    const lines = area.value.slice(start, end).split('\n')
    const text = lines.map(change).join('\n')
    type(text, start, end)
    if (lines.length > 1) area.setSelectionRange(start, start + text.length)
  }

  /** Adds a mark to every line, or takes it away when they all have it. */
  const markLines = (pattern: RegExp, mark: (index: number) => string) =>
    changeLines((line, i, all) =>
      all.every(l => pattern.test(l)) ? line.replace(pattern, '') : mark(i) + line.replace(LIST_ITEM, '$3')
    )

  const heading = () =>
    changeLines(line => {
      const text = line.replace(/^#+\s*/, '')
      return line.startsWith('### ') ? text : line.startsWith('## ') ? `### ${text}` : `## ${text}`
    })

  /** A block needs an empty line on both sides. */
  const block = (text: string, from: number, to: number) => {
    const area = box.current!
    const { selectionStart: a, selectionEnd: b, value: all } = area
    const before = all.slice(0, a)
    const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
    const tail = all.slice(b).startsWith('\n\n') || b === all.length ? '' : all.slice(b).startsWith('\n') ? '\n' : '\n\n'
    type(lead + text + tail, a, b)
    area.setSelectionRange(a + lead.length + from, a + lead.length + to)
  }

  const code = () => {
    const area = box.current!
    const chosen = area.value.slice(area.selectionStart, area.selectionEnd)
    if (chosen && !chosen.includes('\n')) wrap('`', 'code')
    else block(`\`\`\`python\n${chosen}\n\`\`\``, 10, 10 + chosen.length)
  }

  const link = () => {
    const area = box.current!
    const { selectionStart: a, selectionEnd: b } = area
    const chosen = area.value.slice(a, b)
    if (LINK.test(chosen)) {
      type(`[](${chosen})`, a, b)
      area.setSelectionRange(a + 1, a + 1)
    } else {
      const text = chosen || 'text'
      type(`[${text}](https://)`, a, b)
      area.setSelectionRange(a + text.length + 3, a + text.length + 11)
    }
  }

  const image = async () => {
    const area = box.current!
    const { selectionStart: a, selectionEnd: b } = area
    const media = await pickImage()
    if (!media) return
    area.setSelectionRange(a, b)
    const text = `![${media.alt || 'Describe the image'}](${addressOf(media)})`
    block(text, 2, 2 + (media.alt || 'Describe the image').length)
  }

  /** Shows a place holder at once, and swaps in the image when it has arrived. */
  const uploadImages = (files: File[]) => {
    for (const file of files) {
      const holder = `![Uploading ${file.name}…]()`
      block(holder, holder.length, holder.length)
      const swap = (text: string) => {
        const area = box.current
        const at = area?.value.indexOf(holder) ?? -1
        if (!area || at < 0) return
        if (document.activeElement !== area) return onChange(area.value.replace(holder, text))
        const shift = text.length - holder.length
        const [a, b] = [area.selectionStart, area.selectionEnd].map(n => (n > at ? Math.max(at, n + shift) : n))
        type(text || ' ', at, at + holder.length)
        area.setSelectionRange(a, b)
      }
      attempt(async () => {
        const media = await addMedia(file)
        swap(`![${file.name.replace(/\.\w+$/, '')}](${addressOf(media)})`)
      }).then(done => done || swap(''))
    }
  }

  const tools: [IconName, string, () => void][] = [
    ['heading', 'Heading', heading],
    ['bold', `Bold (${shortcut('B')})`, () => wrap('**', 'bold')],
    ['italic', `Italic (${shortcut('I')})`, () => wrap('*', 'italic')],
    ['link', `Link (${shortcut('K')})`, link],
    ['list', 'List', () => markLines(/^\s*[-*]\s+/, () => '- ')],
    ['numbers', 'Numbered list', () => markLines(/^\s*\d+\.\s+/, i => `${i + 1}. `)],
    ['quote', 'Quote', () => markLines(/^>\s?/, () => '> ')],
    ['code', 'Code', code],
    ['table', 'Table', () => block(TABLE, 2, 8)],
    ['image', 'Image', image],
  ]

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const area = e.currentTarget
    const { selectionStart: a, selectionEnd: b, value: text } = area
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
      const run = { b: () => wrap('**', 'bold'), i: () => wrap('*', 'italic'), k: link }[e.key.toLowerCase()]
      if (!run) return
      e.preventDefault()
      e.stopPropagation()
      return run()
    }
    if (e.key === 'Tab' && !e.shiftKey && placeOf(text, a).inCode) {
      e.preventDefault()
      return type('    ', a, b)
    }
    if (e.key !== 'Enter' || e.shiftKey || a !== b || e.nativeEvent.isComposing) return
    const start = text.lastIndexOf('\n', a - 1) + 1
    const line = text.slice(start, a)
    if (placeOf(text, a).inCode) {
      // The next line of code starts under this one.
      const indent = line.match(/^\s+/)?.[0]
      if (!indent) return
      e.preventDefault()
      return type(`\n${indent}`, a, a)
    }
    const item = line.match(LIST_ITEM)
    if (!item) return
    e.preventDefault()
    const [, space, marker, content] = item
    // Enter on an empty item ends the list.
    if (!content) return type('\n', start, a)
    type(`\n${space}${/\d/.test(marker) ? `${parseInt(marker) + 1}.` : marker} `, a, a)
  }

  const onPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const images = [...e.clipboardData.files].filter(f => f.type.startsWith('image/'))
    if (images.length) {
      e.preventDefault()
      return uploadImages(images)
    }
    const { selectionStart: a, selectionEnd: b, value: text } = e.currentTarget
    const pasted = e.clipboardData.getData('text').trim()
    if (a === b || !LINK.test(pasted) || LINK.test(text.slice(a, b))) return
    e.preventDefault()
    type(`[${text.slice(a, b)}](${pasted})`, a, b)
  }

  const follow = () => {
    const area = box.current!
    const at = placeOf(area.value, area.value.indexOf('\n', area.selectionStart) + 1 || area.value.length).headings - 1
    if (at === section.current) return
    section.current = at
    dispatchEvent(new CustomEvent(SECTION, { detail: at }))
  }

  const words = value.trim() ? value.trim().split(/\s+/).length : 0

  return (
    <div className="control markdown">
      <label htmlFor={id}>Text</label>
      <div
        className="markdown-tools"
        role="toolbar"
        aria-label="Formatting"
        aria-controls={id}
        onKeyDown={e => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
          if (!step) return
          e.preventDefault()
          const next = (active + step + tools.length) % tools.length
          setActive(next)
          e.currentTarget.querySelectorAll('button')[next].focus()
        }}
      >
        {tools.map(([icon, label, run], i) => (
          <button
            key={icon}
            type="button"
            className="tool"
            aria-label={label}
            title={label}
            tabIndex={i === active ? 0 : -1}
            // The selection in the text has to survive the click.
            onMouseDown={e => e.preventDefault()}
            onClick={() => {
              setActive(i)
              run()
            }}
          >
            <Icon name={icon} />
          </button>
        ))}
      </div>
      <Grow
        id={id}
        ref={box}
        name={name}
        rows={18}
        value={value}
        spellCheck
        placeholder={'## A first heading\n\nWrite in Markdown. Paste or drop an image to upload it.'}
        aria-invalid={problem ? true : undefined}
        aria-describedby={`${id}-note`}
        onChange={e => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onSelect={follow}
        onDragOver={e => e.dataTransfer.types.includes('Files') && e.preventDefault()}
        onDrop={e => {
          const images = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))
          if (!images.length) return
          e.preventDefault()
          uploadImages(images)
        }}
      />
      {problem ? (
        <p id={`${id}-note`} className="problem">
          {problem}
        </p>
      ) : (
        <p id={`${id}-note`} className="hint">
          {plural(words, 'word')}, {plural(readingMinutes(value), 'minute')} to read. The site makes its list of contents
          from the main headings.
        </p>
      )}
    </div>
  )
}
