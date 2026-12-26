import { type AnyExtension } from '@tiptap/core'
import Code from '@tiptap/extension-code'
import CodeBlock from '@tiptap/extension-code-block'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'

/** What a text can hold. The site has a style for each of these, and for nothing else. */
export const TEXT: AnyExtension[] = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    horizontalRule: false,
    underline: false,
    link: { openOnClick: false, defaultProtocol: 'https', HTMLAttributes: { target: null, rel: null } },
    dropcursor: { color: 'var(--light)', width: 3 },
  }),
  Code.extend({ excludes: '' }), // Code can be bold, or a link.
]
export const CODE = CodeBlock.configure({ enableTabIndentation: true, tabSize: 4 })
export const IMAGE = Image
export const TABLE = TableKit.configure({ table: { resizable: false } })
