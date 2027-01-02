'use client'
import { Placeholder } from '@tiptap/extensions'
import { Selection } from '@tiptap/pm/state'
import {
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  useEditorState,
  type Editor,
  type EditorOptions,
  type NodeViewProps,
} from '@tiptap/react'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DIAGRAM } from '@/lib/blocks'
import { isOwnImage } from '@/lib/sanitize'
import { pickImage } from './dialogs'
import { CODE, IMAGE, TABLE, TEXT } from './extensions'
import { useShortcut } from './format'
import Icon, { type IconName } from './Icon'
import { isStockPhoto, Thumb } from './media'
import { documentOf, markdownOf, sliceOf } from './markdown'
import { SECTION } from './section'
import { useAdmin } from './store'
import { attempt, toast } from './toast'
import type { Media } from './types'

/** The size after the address lets the site reserve the space, and send a phone a smaller file. */
const addressOf = ({ url, width, height }: Media) => (width && height ? `${url}#${width}x${height}` : url)
const SIZE = /#\d+x\d+$/
/** A picture has an address like this until its upload is done. */
const isOnItsWay = (src: string) => src.startsWith('blob:')
const picturesIn = (files: FileList | undefined) => [...(files ?? [])].filter(file => file.type.startsWith('image/'))

// ── Pictures and code have something to fill in ──────────────────────────────

function PictureView({ node, selected, updateAttributes, deleteNode }: NodeViewProps) {
  const { src, alt } = node.attrs
  const waiting = isOnItsWay(src)
  return (
    <NodeViewWrapper as="figure" className="rich-picture" data-selected={selected || undefined} data-waiting={waiting || undefined}>
      <div data-drag-handle="">
        <Thumb src={src.replace(SIZE, '')} alt={alt ?? ''} width={1080} eager />
      </div>
      <figcaption>
        <input
          value={alt ?? ''}
          aria-label="What the picture shows"
          placeholder={waiting ? 'Uploading…' : 'What does it show? It is read to people who cannot see it.'}
          onChange={e => updateAttributes({ alt: e.target.value })}
          onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
        />
        <button type="button" className="tool" aria-label="Remove the picture" onClick={deleteNode}>
          <Icon name="close" size={18} />
        </button>
      </figcaption>
    </NodeViewWrapper>
  )
}

const LANGUAGES = ['python', 'javascript', 'typescript', 'bash', 'json', 'sql', 'yaml', 'html', 'css']

function CodeView({ node, updateAttributes }: NodeViewProps) {
  const { language } = node.attrs
  return (
    <NodeViewWrapper as="figure" className="code rich-code">
      <figcaption contentEditable={false}>
        <select aria-label="Language of the code" value={language ?? ''} onChange={e => updateAttributes({ language: e.target.value || null })}>
          <option value="">Plain text</option>
          <option value={DIAGRAM}>Diagram (Mermaid)</option>
          {language && language !== DIAGRAM && !LANGUAGES.includes(language) && <option>{language}</option>}
          {LANGUAGES.map(name => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </figcaption>
      <pre>
        <NodeViewContent<'code'> as="code" />
      </pre>
    </NodeViewWrapper>
  )
}

const extensions = (placeholder: string) => [
  ...TEXT,
  CODE.extend({ addNodeView: () => ReactNodeViewRenderer(CodeView) }),
  IMAGE.extend({ draggable: true, addNodeView: () => ReactNodeViewRenderer(PictureView) }),
  TABLE,
  Placeholder.configure({ placeholder }),
]

// ── Pasting ──────────────────────────────────────────────────────────────────

/** Makes what other programs put on the clipboard fit: titles of two sizes, and only pictures that the site can show. */
function fitting(html: string): string {
  const page = new DOMParser().parseFromString(html, 'text/html')
  // Google Docs wraps everything in a "bold" that is not bold.
  for (const b of page.querySelectorAll('b')) if (/^(normal|400)$/.test(b.style.fontWeight)) b.replaceWith(...b.childNodes)
  for (const title of page.querySelectorAll('h1, h4, h5, h6')) {
    const fits = page.createElement(title.matches('h1') ? 'h2' : 'h3')
    fits.append(...title.childNodes)
    title.replaceWith(fits)
  }
  let lost = 0
  for (const image of page.querySelectorAll('img')) {
    if (isOwnImage(image.src.replace(SIZE, '')) || isStockPhoto(image.src)) continue
    // Many sites draw their emojis as small pictures.
    if (/^\p{Extended_Pictographic}/u.test(image.alt)) image.replaceWith(image.alt)
    else {
      image.remove()
      lost++
    }
  }
  if (lost) toast('Pictures from other sites cannot be pasted. Save them, then drop the files into the text.', { bad: true })
  return page.body.innerHTML
}

// ── The editor ───────────────────────────────────────────────────────────────

interface Props {
  name: string
  value: string
  /** See `Bound` in fields.tsx. */
  version?: number
  onChange: (value: string) => void
  placeholder: string
  /** Tells the preview which section is being written. */
  follow?: boolean
  labelledBy: string
  describedBy?: string
  invalid?: boolean
}

export default function RichText({ name, value, version, onChange, placeholder, follow, labelledBy, describedBy, invalid }: Props) {
  const { addMedia } = useAdmin()
  const [linking, setLinking] = useState(false)
  const [over, setOver] = useState(false)
  const live = useRef<Editor | null>(null)
  const section = useRef(-1)

  /** Shows each picture at once, and gives it its real address when it has arrived. */
  const upload = useCallback(
    (files: File[], at?: number) => {
      const editor = live.current
      if (!editor) return
      for (const file of files) {
        const holder = URL.createObjectURL(file)
        const alt = file.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ')
        editor.commands.insertContentAt(at ?? editor.state.selection.to, { type: 'image', attrs: { src: holder, alt } })
        const swap = (src: string | null) => {
          if (editor.isDestroyed) return
          editor.state.doc.descendants((node, pos) => {
            if (node.attrs.src !== holder) return
            const { tr } = editor.state
            if (src) tr.setNodeAttribute(pos, 'src', src)
            else tr.delete(pos, pos + node.nodeSize)
            // Undo takes the picture out. It never goes back to the moment when it was on its way.
            editor.view.dispatch(tr.setMeta('addToHistory', false))
          })
          URL.revokeObjectURL(holder)
        }
        attempt(async () => swap(addressOf(await addMedia(file)))).then(done => done || swap(null))
      }
    },
    [addMedia]
  )

  const editorProps = useMemo<EditorOptions['editorProps']>(
    () => ({
      attributes: {
        name,
        class: 'prose rich-text',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
        ...(describedBy && { 'aria-describedby': describedBy }),
        ...(invalid && { 'aria-invalid': 'true' }),
      },
      clipboardTextParser: (text, _context, _plain, view) => sliceOf(text, view.state.schema),
      transformPastedHTML: fitting,
      handlePaste: (_view, event) => {
        const pictures = picturesIn(event.clipboardData?.files)
        // Word and Excel add a picture of the text that was copied.
        if (!pictures.length || event.clipboardData?.getData('text/plain').trim()) return false
        upload(pictures)
        return true
      },
      handleDrop: (view, event, _slice, moved) => {
        setOver(false)
        const pictures = moved ? [] : picturesIn(event.dataTransfer?.files)
        if (!pictures.length) return false
        upload(pictures, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos)
        return true
      },
      handleKeyDown: (_view, event) => {
        if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return false
        event.preventDefault()
        event.stopPropagation() // Outside of a text, this opens the search.
        setLinking(true)
        return true
      },
    }),
    [name, labelledBy, describedBy, invalid, upload]
  )

  /** The text as it was opened, and how the editor itself would write it. Someone who changes it back changed nothing. */
  const opened = useRef({ source: '', written: '' })

  const editor = useEditor({
    extensions: useMemo(() => extensions(placeholder), [placeholder]),
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    onUpdate: ({ editor }) => {
      const { source, written } = opened.current
      const now = markdownOf(editor.state.doc)
      onChange(now === written ? source : now)
    },
    onSelectionUpdate: ({ editor }) => {
      if (!follow || !editor.isFocused) return
      const { doc, selection } = editor.state
      let at = -1
      doc.forEach((node, offset) => void (node.type.name === 'heading' && offset < selection.from && at++))
      if (at !== section.current) dispatchEvent(new CustomEvent(SECTION, { detail: (section.current = at) }))
    },
    editorProps,
  })

  // Fills the editor when it opens, and whenever the form replaced the text. `value` alone is no reason to do so:
  // it is also what was just typed, and may come back when more has been typed already.
  useLayoutEffect(() => {
    if (!editor) return
    live.current = editor
    const { tr } = editor.state
    const doc = editor.schema.nodeFromJSON(documentOf(value))
    if (!doc.eq(tr.doc)) {
      tr.replaceWith(0, tr.doc.content.size, doc.content).setSelection(Selection.atStart(tr.doc))
      editor.view.dispatch(tr.setMeta('addToHistory', false).setMeta('preventUpdate', true))
    }
    opened.current = { source: value, written: markdownOf(editor.state.doc) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, version])

  if (!editor) return <div className="rich rich-waiting" />
  return (
    <div
      className="rich"
      data-over={over || undefined}
      onDragOver={e => e.dataTransfer.types.includes('Files') && setOver(true)}
      onDragLeave={e => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
    >
      <Toolbar editor={editor} linking={linking} setLinking={setLinking} />
      <EditorContent editor={editor} />
    </div>
  )
}

// ── The toolbar ──────────────────────────────────────────────────────────────

/** The library's own `focus()` waits for the next frame, and what is typed until then would be lost. */
function chain(editor: Editor) {
  editor.view.focus()
  return editor.chain()
}

/** Something to change is easier than an empty box. */
const NEW_DIAGRAM = `---
title: What the diagram shows
---
flowchart TB
  A[First step] --> B{{Is it ready?}}
  B -->|Yes| C[Next step]
  B -->|No| A`

const KINDS = [
  ['0', 'Text'],
  ['2', 'Heading'],
  ['3', 'Subheading'],
] as const

interface ToolbarProps {
  editor: Editor
  linking: boolean
  setLinking: (open: boolean) => void
}

function Toolbar({ editor, linking, setLinking }: ToolbarProps) {
  const shortcut = useShortcut()
  const [active, setActive] = useState(0)
  const now = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      kind: String(e.isActive('heading') ? e.getAttributes('heading').level : 0),
      on: ['bold', 'italic', 'strike', 'link', 'bulletList', 'orderedList', 'blockquote', 'code', 'codeBlock', 'table'].filter(n => e.isActive(n)),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const run = () => chain(editor)

  const code = () => {
    const { from, to, empty } = editor.state.selection
    const isPhrase = !empty && !editor.state.doc.textBetween(from, to, '\n').includes('\n')
    if (isPhrase || editor.isActive('code')) run().toggleCode().run()
    else run().toggleCodeBlock({ language: 'python' }).run()
  }
  const image = async () => {
    const media = await pickImage()
    if (media) run().setImage({ src: addressOf(media), alt: media.alt }).run()
  }

  const diagram = () =>
    run().insertContent({ type: 'codeBlock', attrs: { language: DIAGRAM }, content: [{ type: 'text', text: NEW_DIAGRAM }] }).run()

  type Tool = [icon: IconName, label: string, act: () => void, on?: boolean, off?: boolean]
  const has = (name: string) => now.on.includes(name)
  const tools: Tool[] = [
    ['bold', `Bold (${shortcut('B')})`, () => run().toggleBold().run(), has('bold')],
    ['italic', `Italic (${shortcut('I')})`, () => run().toggleItalic().run(), has('italic')],
    ['strike', 'Crossed out', () => run().toggleStrike().run(), has('strike')],
    ['link', `Link (${shortcut('K')})`, () => setLinking(!linking), has('link') || linking],
    ['list', 'List', () => run().toggleBulletList().run(), has('bulletList')],
    ['numbers', 'Numbered list', () => run().toggleOrderedList().run(), has('orderedList')],
    ['quote', 'Quote', () => run().toggleBlockquote().run(), has('blockquote')],
    ['code', 'Code', code, has('code') || has('codeBlock')],
    ['image', 'Picture', image],
    ['diagram', 'Diagram', diagram, false, has('codeBlock') || has('table')],
    ['table', 'Table', () => run().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run(), has('table'), has('table')],
    ['undo', `Undo (${shortcut('Z')})`, () => run().undo().run(), false, !now.canUndo],
    ['redo', 'Redo', () => run().redo().run(), false, !now.canRedo],
  ]

  /** One stop for the Tab key. The arrows move between the tools. */
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('select, button')]
    const next = (stops.indexOf(document.activeElement as HTMLElement) + step + stops.length) % stops.length
    setActive(next)
    stops[next].focus()
  }

  return (
    <div className="rich-tools">
      <div role="toolbar" aria-label="Formatting" className="rich-row" onKeyDown={onKeyDown}>
        <select
          aria-label="Kind of text"
          tabIndex={active === 0 ? 0 : -1}
          value={now.kind}
          onChange={e => {
            const level = Number(e.target.value)
            if (level) run().setHeading({ level: level as 2 | 3 }).run()
            else run().setParagraph().run()
          }}
        >
          {KINDS.map(([level, label]) => (
            <option key={level} value={level}>
              {label}
            </option>
          ))}
        </select>
        {tools.map(([icon, label, act, on, off], i) => (
          <button
            key={icon}
            type="button"
            className="tool"
            aria-label={label}
            title={label}
            aria-pressed={on === undefined || icon === 'undo' || icon === 'redo' ? undefined : on}
            aria-disabled={off || undefined}
            tabIndex={active === i + 1 ? 0 : -1}
            onMouseDown={e => e.preventDefault()} // The selection in the text has to survive the click.
            onClick={() => {
              setActive(i + 1)
              if (!off) act()
            }}
          >
            <Icon name={icon} />
          </button>
        ))}
      </div>
      {linking && <LinkBar editor={editor} onDone={() => setLinking(false)} />}
      {has('table') && !linking && (
        <div className="rich-row rich-more" role="group" aria-label="Table">
          {(
            [
              ['Add a row', () => run().addRowAfter().run()],
              ['Add a column', () => run().addColumnAfter().run()],
              ['Delete the row', () => run().deleteRow().run()],
              ['Delete the column', () => run().deleteColumn().run()],
              ['Delete the table', () => run().deleteTable().run()],
            ] as const
          ).map(([label, act]) => (
            <button key={label} type="button" className="plain" onMouseDown={e => e.preventDefault()} onClick={act}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** "example.com" is what people type. A path on this site and an email address work too. */
function fullAddress(typed: string): string {
  const text = typed.trim()
  if (!text || /^(https?:\/\/|mailto:|\/|#)/i.test(text)) return text
  return /^[^\s@/]+@[^\s@/]+\.\w+$/.test(text) ? `mailto:${text}` : `https://${text}`
}

function LinkBar({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const present = (editor.getAttributes('link').href as string | undefined) ?? ''
  const [address, setAddress] = useState(present)
  const apply = () => {
    const href = fullAddress(address)
    const change = chain(editor).extendMarkRange('link')
    if (!href) change.unsetLink().run()
    else if (editor.state.selection.empty && !present) {
      change.insertContent({ type: 'text', text: address.trim(), marks: [{ type: 'link', attrs: { href } }] }).run()
    } else change.setLink({ href }).run()
    onDone()
  }
  const close = () => {
    onDone()
    editor.view.focus()
  }
  return (
    <div className="rich-row rich-more">
      <input
        type="text"
        inputMode="url"
        aria-label="Address of the link"
        placeholder="https://"
        value={address}
        autoFocus
        onChange={e => setAddress(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault() // It would save the whole form.
            apply()
          } else if (e.key === 'Escape') close()
        }}
      />
      <button type="button" className="plain" onClick={apply}>
        Set link
      </button>
      {present && (
        <button
          type="button"
          className="plain"
          onClick={() => {
            chain(editor).extendMarkRange('link').unsetLink().run()
            onDone()
          }}
        >
          Remove link
        </button>
      )}
      <button type="button" className="tool" aria-label="Close" onClick={close}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
