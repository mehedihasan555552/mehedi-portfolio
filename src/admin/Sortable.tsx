'use client'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Icon from './Icon'

interface Props<T> {
  items: T[]
  keyOf: (item: T, index: number) => string
  nameOf: (item: T, index: number) => string
  onChange: (items: T[]) => void
  children: (item: T, handle: React.ReactNode, index: number) => React.ReactNode
  className?: string
  rowClass?: string
}

function moved<T>(items: T[], from: number, to: number): T[] {
  const list = [...items]
  list.splice(to, 0, ...list.splice(from, 1))
  return list
}

/** A list whose rows can be dragged by a handle, or moved with the arrow keys while the handle has focus. */
export default function Sortable<T>({ items, keyOf, nameOf, onChange, children, className, rowClass }: Props<T>) {
  const list = useRef<HTMLOListElement>(null)
  const [said, setSaid] = useState('')

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || to === from) return
    flushSync(() => onChange(moved(items, from, to)))
    setSaid(`${nameOf(items[from], from)} is now number ${to + 1} of ${items.length}.`)
  }

  const onKeyDown = (e: React.KeyboardEvent, from: number) => {
    const to = { ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: items.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    move(from, to)
    // The row has a new place in the page, and focus stays with it.
    list.current?.children[Math.max(0, Math.min(to, items.length - 1))]?.querySelector<HTMLElement>('.grip')?.focus()
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>, from: number) => {
    if (e.button !== 0) return
    const handle = e.currentTarget
    const ol = list.current!
    const rows = [...ol.children] as HTMLElement[]
    const boxes = rows.map(row => row.getBoundingClientRect())
    const pitch = boxes[from].height
    const startY = e.clientY + scrollY
    let to = from

    const drag = (e: PointerEvent) => {
      const offset = e.clientY + scrollY - startY
      const middle = boxes[from].top + pitch / 2 + offset
      to = boxes.filter((box, i) => i !== from && box.top + box.height / 2 < middle).length
      rows.forEach((row, i) => {
        const shift = i === from ? offset : i > from && i <= to ? -pitch : i < from && i >= to ? pitch : 0
        row.style.transform = shift ? `translateY(${shift}px)` : ''
      })
    }
    const drop = (e: Event) => {
      handle.removeEventListener('pointermove', drag)
      handle.removeEventListener('pointerup', drop)
      handle.removeEventListener('pointercancel', drop)
      delete ol.dataset.sorting
      delete rows[from].dataset.held
      rows.forEach(row => (row.style.transform = ''))
      if (e.type === 'pointerup') move(from, to)
    }

    handle.setPointerCapture(e.pointerId)
    ol.dataset.sorting = ''
    rows[from].dataset.held = ''
    handle.addEventListener('pointermove', drag)
    handle.addEventListener('pointerup', drop)
    handle.addEventListener('pointercancel', drop)
  }

  return (
    <>
      <ol ref={list} className={className}>
        {items.map((item, i) => (
          <li key={keyOf(item, i)} className={rowClass}>
            {children(
              item,
              <button
                type="button"
                className="grip"
                aria-label={`Move ${nameOf(item, i) || 'this entry'}, number ${i + 1} of ${items.length}. Use the up and down arrow keys.`}
                onKeyDown={e => onKeyDown(e, i)}
                onPointerDown={e => onPointerDown(e, i)}
              >
                <Icon name="grip" size={18} />
              </button>,
              i
            )}
          </li>
        ))}
      </ol>
      <span className="sr-only" role="status">
        {said}
      </span>
    </>
  )
}
