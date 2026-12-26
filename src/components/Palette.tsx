'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon'

export interface Entry {
  group: string
  title: string
  note?: string
  run: () => void
}

interface Props {
  open: boolean
  onClose: () => void
  entries: Entry[]
  label: string
  placeholder: string
}

/** A search dialog over a list of things to open or do. The site and the admin each fill their own. */
export default function Palette({ open, onClose, entries, label, placeholder }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const needle = query.trim().toLowerCase()

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
    if (!open && dialog.current?.open) dialog.current.close()
  }, [open])

  const results = useMemo(
    () =>
      needle
        ? entries.filter(e => `${e.title} ${e.note ?? ''} ${e.group}`.toLowerCase().includes(needle))
        : entries,
    [entries, needle]
  )
  const current = Math.min(active, results.length - 1)

  const move = (to: number) => {
    const next = (to + results.length) % results.length
    setActive(next)
    list.current?.querySelector(`#cmd-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') move(current + 1)
    else if (e.key === 'ArrowUp') move(current - 1)
    else if (e.key === 'Enter') results[current].run()
    else return
    e.preventDefault()
  }

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label={label}
      onClose={() => {
        setQuery('')
        setActive(0)
        onClose()
      }}
      onClick={e => {
        if (e.target === dialog.current) onClose()
      }}
    >
      <div className="palette-field">
        <Icon name="search" />
        <input
          type="search"
          role="combobox"
          aria-label={placeholder}
          aria-expanded="true"
          aria-controls="cmd-list"
          aria-activedescendant={results.length ? `cmd-${current}` : undefined}
          placeholder={placeholder}
          value={query}
          onChange={e => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          autoFocus
        />
        <button type="button" className="tool" onClick={onClose} aria-label="Close search">
          <Icon name="close" />
        </button>
      </div>
      <ul ref={list} id="cmd-list" role="listbox" aria-label="Results">
        {results.map((entry, i) => (
          <li key={`${entry.group}-${entry.title}-${i}`} role="presentation">
            {entry.group !== results[i - 1]?.group && <p className="palette-group">{entry.group}</p>}
            <div
              id={`cmd-${i}`}
              role="option"
              aria-selected={i === current}
              className="palette-item"
              onMouseMove={() => setActive(i)}
              onClick={entry.run}
            >
              <span>{entry.title}</span>
              {entry.note && <small>{entry.note}</small>}
            </div>
          </li>
        ))}
        {!results.length && <li className="palette-empty">Nothing matches “{query}”.</li>}
      </ul>
    </dialog>
  )
}
