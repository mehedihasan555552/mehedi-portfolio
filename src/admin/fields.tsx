'use client'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { isCurrent } from '@/lib/career'
import { momentOf, monthIn, MONTHS, yearIn } from '@/lib/posts'
import { pickImage } from './dialogs'
import Icon from './Icon'
import { isStockPhoto, Thumb, UploadRow, useUploads } from './media'
import Sortable from './Sortable'
import type { Media } from './types'

/** What a form hands to each of its fields. */
export interface Bound<V> {
  name: string
  value: V
  onChange: (value: V) => void
  problem?: string
  /** Goes up when the form replaced what was typed: by an earlier draft, by a newer version or by the saved one. */
  version?: number
}

interface Labels {
  label: string
  hint?: React.ReactNode
  optional?: boolean
}

type FrameProps = Labels & {
  id?: string
  problem?: string
  group?: boolean
  className?: string
  children: React.ReactNode
}

function Frame({ id, label, hint, optional, problem, group, className = '', children }: FrameProps) {
  const Label = group ? 'legend' : 'label'
  const Box = group ? 'fieldset' : 'div'
  return (
    <Box className={`control ${className}`}>
      <Label htmlFor={group ? undefined : id}>
        {label} {optional && <span>(optional)</span>}
      </Label>
      {children}
      {problem ? (
        <p id={`${id}-note`} className="problem">
          {problem}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="hint">
            {hint}
          </p>
        )
      )}
    </Box>
  )
}

const describe = (id: string, problem?: string, hint?: React.ReactNode) => ({
  'aria-invalid': problem ? (true as const) : undefined,
  'aria-describedby': problem || hint ? `${id}-note` : undefined,
})

// ── Text ─────────────────────────────────────────────────────────────────────

type TextProps = Bound<string> &
  Labels & { className?: string; choices?: string[] } & Pick<
    React.ComponentProps<'input'>,
    'type' | 'placeholder' | 'inputMode' | 'autoComplete' | 'spellCheck'
  >

export function Text(props: TextProps) {
  const { name, value, onChange, problem, label, hint, optional, className, choices, ...input } = props
  const id = useId()
  return (
    <Frame {...{ id, label, hint, optional, problem, className }}>
      <input
        id={id}
        name={name}
        value={value}
        list={choices && `${id}-choices`}
        autoComplete="off"
        onChange={e => onChange(e.target.value)}
        {...describe(id, problem, hint)}
        {...input}
      />
      {choices && (
        <datalist id={`${id}-choices`}>
          {choices.map(choice => (
            <option key={choice} value={choice} />
          ))}
        </datalist>
      )}
    </Frame>
  )
}

/** Grows with its text. Most browsers do that by themselves. */
export function Grow({ value, ref, ...props }: React.ComponentProps<'textarea'> & { value: string }) {
  const own = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    const box = own.current
    if (!box || CSS.supports('field-sizing', 'content')) return
    let width = 0
    const fit = () => {
      if (box.clientWidth === width) return
      width = box.clientWidth
      const top = scrollY
      box.style.height = 'auto'
      box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`
      // The page was shorter for a moment, which can move it.
      if (scrollY !== top) scrollTo({ top, behavior: 'instant' })
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [value])
  return (
    <textarea
      {...props}
      value={value}
      ref={node => {
        own.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
    />
  )
}

type AreaProps = Bound<string> & Labels & { rows?: number; ideal?: number; className?: string }

export function Area({ name, value, onChange, problem, label, hint, optional, rows = 3, ideal, className }: AreaProps) {
  const id = useId()
  const length = ideal ? `${value.length} of about ${ideal} characters. ` : ''
  const note = length || hint ? <>{length}{hint}</> : undefined
  return (
    <Frame {...{ id, label, optional, problem, className }} hint={note}>
      <Grow id={id} name={name} rows={rows} value={value} onChange={e => onChange(e.target.value)} {...describe(id, problem, note)} />
    </Frame>
  )
}

/** A title or a subtitle: one line of text that may need more than one line to show. */
export function Title({ name, value, onChange, problem, label, hint, optional, large, autoFocus }: Bound<string> & Labels & { large?: boolean; autoFocus?: boolean }) {
  const id = useId()
  return (
    <Frame {...{ id, label, hint, optional, problem }}>
      <Grow
        id={id}
        name={name}
        rows={1}
        value={value}
        data-size={large ? 'large' : undefined}
        autoFocus={autoFocus}
        onChange={e => onChange(e.target.value.replace(/\s*\n\s*/g, ' '))}
        onKeyDown={e => e.key === 'Enter' && !e.nativeEvent.isComposing && e.preventDefault()}
        {...describe(id, problem, hint)}
      />
    </Frame>
  )
}

// ── Lists of short words ─────────────────────────────────────────────────────

export function Tags({ name, value, onChange, problem, label, hint, optional }: Bound<string[]> & Labels) {
  const id = useId()
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')

  const add = (input: string) => {
    const words = input.split(',').map(w => w.trim())
    const fresh = [...new Set(words)].filter(w => w && !value.includes(w))
    if (fresh.length) onChange([...value, ...fresh])
    setText('')
  }
  const remove = (word: string) => {
    onChange(value.filter(w => w !== word))
    setSaid(`Removed ${word}.`)
  }

  return (
    <Frame {...{ id, label, optional, problem }} hint={hint ?? 'Press Enter after each one.'}>
      <div className="tags-box">
        {value.map(word => (
          <span key={word} className="chip">
            {word}
            <button type="button" aria-label={`Remove ${word}`} onClick={() => remove(word)}>
              <Icon name="close" size={14} />
            </button>
          </span>
        ))}
        <input
          id={id}
          name={name}
          value={text}
          autoComplete="off"
          onChange={e => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
          onBlur={() => add(text)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              add(text)
            } else if ((e.metaKey || e.ctrlKey) && e.key === 's') {
              add(text) // So that a word which is still being typed gets saved too.
            } else if (e.key === 'Backspace' && !text && value.length) {
              remove(value[value.length - 1])
            }
          }}
          {...describe(id, problem, true)}
        />
        <span className="sr-only" role="status">
          {said}
        </span>
      </div>
    </Frame>
  )
}

// ── Lists of sentences, and of figures ───────────────────────────────────────

let nextRow = 1

/** Rows need a name of their own: two can hold the same text while someone is typing. */
function useRowKeys(length: number) {
  const [keys, setKeys] = useState<number[]>([])
  if (keys.length !== length) {
    const list = keys.slice(0, length)
    while (list.length < length) list.push(nextRow++)
    setKeys(list)
    return [list, setKeys] as const
  }
  return [keys, setKeys] as const
}

export function Lines({ name, value, onChange, problem, label, hint, optional, add }: Bound<string[]> & Labels & { add: string }) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [keys, setKeys] = useRowKeys(value.length)
  const rows = value.map((text, i) => ({ text, key: keys[i] }))

  const change = (next: { text: string; key: number }[]) => {
    setKeys(next.map(r => r.key))
    onChange(next.map(r => r.text))
  }
  /** The row is there before the next key arrives, so nothing typed gets lost. */
  const changeAndFocus = (next: { text: string; key: number }[], index: number) => {
    flushSync(() => change(next))
    box.current?.querySelectorAll('textarea')[Math.max(0, index)]?.focus()
  }
  const addAfter = (i: number) =>
    changeAndFocus([...rows.slice(0, i + 1), { text: '', key: nextRow++ }, ...rows.slice(i + 1)], i + 1)
  const removeAt = (i: number) => changeAndFocus(rows.filter((_, n) => n !== i), i - 1)

  return (
    <Frame {...{ id, label, hint, optional, problem }} group>
      <div ref={box}>
        <Sortable items={rows} keyOf={r => String(r.key)} nameOf={r => r.text.slice(0, 40)} onChange={change} rowClass="line">
          {(row, handle, i) => (
            <>
              {handle}
              <Grow
                rows={1}
                name={i ? undefined : name}
                aria-label={`${label}, number ${i + 1}`}
                value={row.text}
                onChange={e => change(rows.map(r => (r === row ? { ...r, text: e.target.value } : r)))}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    addAfter(i)
                  } else if (e.key === 'Backspace' && !row.text) {
                    e.preventDefault()
                    removeAt(i)
                  }
                }}
                onPaste={e => {
                  const lines = e.clipboardData.getData('text').split(/\n+/).map(l => l.replace(/^\s*(?:[-*•]|\d+\.)\s+/, '').trim())
                  if (row.text || lines.filter(Boolean).length < 2) return
                  e.preventDefault()
                  const filled = lines.filter(Boolean)
                  change([...rows.slice(0, i), ...filled.map(text => ({ text, key: nextRow++ })), ...rows.slice(i + 1)])
                }}
              />
              <button type="button" className="tool" aria-label={`Remove number ${i + 1}`} onClick={() => removeAt(i)}>
                <Icon name="close" size={18} />
              </button>
            </>
          )}
        </Sortable>
        <button type="button" className="plain" onClick={() => addAfter(rows.length - 1)}>
          <Icon name="plus" size={18} /> {add}
        </button>
      </div>
    </Frame>
  )
}

type Figure = { label: string; value: string }

/** The site cannot show half a figure. */
export const checkFigures = (figures: Figure[]) =>
  figures.some(f => !f.value.trim() !== !f.label.trim()) ? 'Each figure needs both: the number, and what it says.' : ''

export function Figures({ name, value, onChange, problem, label, hint, optional }: Bound<Figure[]> & Labels) {
  const id = useId()
  const [keys, setKeys] = useRowKeys(value.length)
  const rows = value.map((figure, i) => ({ ...figure, key: keys[i] }))
  const change = (next: (Figure & { key: number })[]) => {
    setKeys(next.map(r => r.key))
    onChange(next.map(({ label, value }) => ({ label, value })))
  }
  const edit = (key: number, part: Partial<Figure>) => change(rows.map(r => (r.key === key ? { ...r, ...part } : r)))

  return (
    <Frame {...{ id, label, hint, optional, problem }} group>
      <div>
        <Sortable items={rows} keyOf={r => String(r.key)} nameOf={r => r.label} onChange={change} rowClass="line line-figure">
          {(row, handle, i) => (
            <>
              {handle}
              <input
                aria-label={`Figure ${i + 1}`}
                name={i ? undefined : name}
                placeholder="99.9%"
                value={row.value}
                onChange={e => edit(row.key, { value: e.target.value })}
              />
              <input
                aria-label={`What figure ${i + 1} says`}
                placeholder="Uptime"
                value={row.label}
                onChange={e => edit(row.key, { label: e.target.value })}
              />
              <button
                type="button"
                className="tool"
                aria-label={`Remove figure ${i + 1}`}
                onClick={() => change(rows.filter(r => r.key !== row.key))}
              >
                <Icon name="close" size={18} />
              </button>
            </>
          )}
        </Sortable>
        <button type="button" className="plain" onClick={() => change([...rows, { label: '', value: '', key: nextRow++ }])}>
          <Icon name="plus" size={18} /> Add a figure
        </button>
      </div>
    </Frame>
  )
}

// ── Dates, in the way the site writes them: "Mar 2026", "2021 – Present" ─────

const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: THIS_YEAR + 2 - 1985 }, (_, i) => String(THIS_YEAR + 1 - i))

interface MonthProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function MonthAndYear({ label, value, onChange }: MonthProps) {
  const month = monthIn(value)
  const year = yearIn(value) ?? String(THIS_YEAR)
  const write = (m: number, y: string) => onChange(m < 0 ? y : `${MONTHS[m]} ${y}`)
  return (
    <span className="dates-pair">
      <select aria-label={`${label}, month`} value={month} onChange={e => write(Number(e.target.value), year)}>
        <option value={-1}>No month</option>
        {MONTHS.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </select>
      <select aria-label={`${label}, year`} value={year} onChange={e => write(month, e.target.value)}>
        {!YEARS.includes(year) && <option>{year}</option>}
        {YEARS.map(y => (
          <option key={y}>{y}</option>
        ))}
      </select>
    </span>
  )
}

/** To the minute, because that is what the field for it can show. */
const toMinute = (moment: Date) => `${moment.toISOString().slice(0, 16)}:00Z`

/** As the field wants it: the time on the clock of whoever sits at the screen. */
function onTheClock(value: string) {
  if (!value) return ''
  const moment = momentOf(value)
  return new Date(moment.getTime() - moment.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** A day and a time. */
export function Moment({ name, value, onChange, problem, label, hint }: Bound<string> & Labels) {
  const id = useId()
  // While "2026" is typed, the field reports the years 0002, 0020 and 0202. So it keeps its own words, and only
  // shows something else when the value was changed from outside.
  const [shown, setShown] = useState(() => ({ value, clock: onTheClock(value) }))
  if (shown.value !== value) setShown({ value, clock: onTheClock(value) })
  const change = (clock: string) => {
    const next = clock && toMinute(new Date(clock))
    setShown({ value: next, clock })
    onChange(next)
  }
  return (
    <Frame {...{ id, label, hint, problem }}>
      <span className="control-row">
        <input
          id={id}
          name={name}
          type="datetime-local"
          max="9999-12-31T23:59"
          value={shown.clock}
          onChange={e => change(e.target.value)}
          {...describe(id, problem, hint)}
        />
        <button type="button" className="control-side" onClick={() => onChange(toMinute(new Date()))}>
          Now
        </button>
      </span>
    </Frame>
  )
}

export function Period({ value, onChange, problem, label, hint }: Bound<string> & Labels) {
  const id = useId()
  const [from = '', to = ''] = value.split(/\s*[–—-]\s*/)
  const present = isCurrent(value)
  const start = yearIn(from) ? from : String(THIS_YEAR)
  const end = yearIn(to) ? to : start
  return (
    <Frame {...{ id, label, hint, problem }} group>
      <div className="dates">
        <MonthAndYear label="From" value={start} onChange={v => onChange(`${v} – ${present ? 'Present' : end}`)} />
        <span aria-hidden="true">to</span>
        {present ? (
          <span className="dates-now">today</span>
        ) : (
          <MonthAndYear label="To" value={end} onChange={v => onChange(`${start} – ${v}`)} />
        )}
        <label className="tick">
          <input
            type="checkbox"
            checked={present}
            onChange={e => onChange(`${start} – ${e.target.checked ? 'Present' : String(THIS_YEAR)}`)}
          />
          Still doing this
        </label>
      </div>
    </Frame>
  )
}

// ── Colors ───────────────────────────────────────────────────────────────────

export function Swatches({ name, value, onChange, problem, label, hint, choices }: Bound<string> & Labels & { choices: readonly string[] }) {
  const id = useId()
  return (
    <Frame {...{ id, label, hint, problem }} group>
      <div className="swatches">
        {choices.map(choice => (
          <label key={choice} data-paint={choice}>
            <input type="radio" name={name} value={choice} checked={value === choice} onChange={() => onChange(choice)} />
            <span>{choice}</span>
          </label>
        ))}
      </div>
    </Frame>
  )
}

// ── Images ───────────────────────────────────────────────────────────────────

type ImageProps = Bound<string> & Labels & { onPick?: (media: Media) => void; fixed?: boolean }

/** One image: uploaded here, dropped here, or chosen from the library. */
export function Picture({ value, onChange, problem, label, hint, optional, onPick, fixed }: ImageProps) {
  const id = useId()
  const take = (media: Media | null) => {
    if (media?.kind !== 'image') return
    onChange(media.url)
    onPick?.(media)
  }
  const { uploads, add, drop, dismiss } = useUploads(take)
  const stock = isStockPhoto(value)

  return (
    <Frame {...{ id, label, optional, problem }} hint={hint} group>
      <div className="picture" {...drop}>
        {uploads.map(u => (
          <UploadRow key={u.id} upload={u} onDismiss={() => dismiss(u.id)} />
        ))}
        {value && !stock && !uploads.length && (
          <div className="picture-frame">
            <Thumb src={value} width={828} eager />
          </div>
        )}
        {stock && <p className="hint">This is a link to a stock photo, which the site does not show. Upload one of your own.</p>}
        <div className="picture-tools">
          <label className="plain">
            <Icon name="upload" size={18} /> {value && !stock ? 'Replace' : 'Upload'}
            <input type="file" accept="image/*" className="sr-only" onChange={e => add(e.target.files)} />
          </label>
          <button type="button" className="plain" onClick={async () => take(await pickImage())}>
            <Icon name="image" size={18} /> From the library
          </button>
          {value && !fixed && (
            <button type="button" className="plain" onClick={() => onChange('')}>
              <Icon name="close" size={18} /> Remove
            </button>
          )}
        </div>
      </div>
    </Frame>
  )
}

export function Pictures({ value, onChange, problem, label, hint, optional }: Bound<string[]> & Labels) {
  const id = useId()
  const own = value.filter(src => !isStockPhoto(src))
  const append = (media: Media | null) => {
    if (media?.kind === 'image' && !own.includes(media.url)) onChange([...own, media.url])
  }
  const { uploads, add, drop, dismiss } = useUploads(append)
  return (
    <Frame {...{ id, label, hint, optional, problem }} group>
      <div className="picture" {...drop}>
        <Sortable items={own} keyOf={src => src} nameOf={src => src.split('/').at(-1) ?? ''} onChange={onChange} rowClass="line">
          {(src, handle, i) => (
            <>
              {handle}
              <span className="picture-small">
                <Thumb src={src} width={256} />
              </span>
              <button type="button" className="tool" aria-label={`Remove image ${i + 1}`} onClick={() => onChange(own.filter(s => s !== src))}>
                <Icon name="close" size={18} />
              </button>
            </>
          )}
        </Sortable>
        {uploads.map(u => (
          <UploadRow key={u.id} upload={u} onDismiss={() => dismiss(u.id)} />
        ))}
        <div className="picture-tools">
          <label className="plain">
            <Icon name="upload" size={18} /> Upload
            <input type="file" accept="image/*" multiple className="sr-only" onChange={e => add(e.target.files)} />
          </label>
          <button type="button" className="plain" onClick={async () => append(await pickImage())}>
            <Icon name="image" size={18} /> From the library
          </button>
        </div>
      </div>
    </Frame>
  )
}
