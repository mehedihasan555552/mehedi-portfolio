'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { messageOf } from './api'
import Icon from './Icon'

interface Toast {
  id: number
  text: string
  bad?: boolean
  action?: { label: string; run: () => unknown }
}

let toasts: Toast[] = []
let next = 1
const listeners = new Set<() => void>()
const none: Toast[] = []

function change(list: Toast[]) {
  toasts = list
  listeners.forEach(tell => tell())
}

const dismiss = (id: number) => change(toasts.filter(t => t.id !== id))

/** Only the last three are kept, so they never cover the page. */
export function toast(text: string, options: Omit<Toast, 'id' | 'text'> = {}) {
  change([...toasts, { id: next++, text, ...options }].slice(-3))
}

/** Runs the work and says so when it fails. Resolves to false in that case. */
export async function attempt(work: () => Promise<unknown>): Promise<boolean> {
  try {
    await work()
    return true
  } catch (error) {
    toast(messageOf(error), { bad: true })
    return false
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function Toaster() {
  const list = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => none
  )
  return (
    <div className="toasts" role="status">
      {list.map(t => (
        <ToastRow key={t.id} toast={t} />
      ))}
    </div>
  )
}

function ToastRow({ toast: { id, text, bad, action } }: { toast: Toast }) {
  const [held, setHeld] = useState(false)

  // A problem stays until it is closed. The rest leave by themselves, but not while someone is on them.
  useEffect(() => {
    if (bad || held) return
    const timer = setTimeout(() => dismiss(id), action ? 9000 : 5000)
    return () => clearTimeout(timer)
  }, [id, bad, held, action])

  return (
    <div
      className="toast interior"
      data-bad={bad || undefined}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <p>{text}</p>
      {action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            dismiss(id)
            action.run()
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="tool" aria-label="Close this notice" onClick={() => dismiss(id)}>
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
