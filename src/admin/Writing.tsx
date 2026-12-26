'use client'
import dynamic from 'next/dynamic'
import { useId } from 'react'
import { parseMarkdown, wordsIn } from '@/lib/blocks'
import type { Bound } from './fields'
import { plural } from './format'

const load = () => import('./RichText')
const RichText = dynamic(load, { ssr: false, loading: () => <div className="rich rich-waiting" /> })

/** Fetches the editor while nobody is waiting for it. */
export const prepareEditor = () => void load()

type Props = Bound<string> & {
  label: string
  hint?: string
  optional?: boolean
  placeholder: string
  /** For the text that an entry is all about. */
  tall?: boolean
  /** The preview scrolls to the section that is being written. */
  follow?: boolean
}

/** A text of any length with headings, lists, pictures and so on. */
export default function Writing({ name, value, version, onChange, problem, label, hint, optional, placeholder, tall, follow }: Props) {
  const id = useId()
  const words = wordsIn(parseMarkdown(value))
  return (
    <div className="control writing-field" data-tall={tall || undefined}>
      {/* A label can only name a real field, so a click has to be passed on. */}
      <span id={`${id}-label`} className="control-label" onClick={() => document.querySelector<HTMLElement>(`.editor [name="${name}"]`)?.focus()}>
        {label} {optional && <span>(optional)</span>}
      </span>
      <RichText
        name={name}
        value={value}
        version={version}
        onChange={onChange}
        placeholder={placeholder}
        follow={follow}
        labelledBy={`${id}-label`}
        describedBy={`${id}-note`}
        invalid={Boolean(problem)}
      />
      <p id={`${id}-note`} className={problem ? 'problem' : 'hint'}>
        {problem || (
          <>
            {words > 0 && `${plural(words, 'word')}, ${plural(Math.max(1, Math.round(words / 220)), 'minute')} to read. `}
            {hint}
          </>
        )}
      </p>
    </div>
  )
}
