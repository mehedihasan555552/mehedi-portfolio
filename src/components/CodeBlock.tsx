import { highlight } from '@/lib/highlight'
import CopyButton from './CopyButton'

export default function CodeBlock({ code, lang, name }: { code: string; lang: string; name?: string }) {
  const label = name ?? (lang && !['text', 'plaintext'].includes(lang) ? lang : '')
  return (
    <figure className="code">
      <figcaption>
        <span>{label}</span>
        <CopyButton label="Copy" />
      </figcaption>
      {/* Focusable so keyboard users can scroll long lines. */}
      <pre tabIndex={0}>
        <code>{highlight(code, lang)}</code>
      </pre>
    </figure>
  )
}
