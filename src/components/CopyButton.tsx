'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

/** Copies `text`, or the text of the nearest code block when `text` is omitted. */
export default function CopyButton({ text, label, icon = 'copy' }: { text?: string; label: string; icon?: 'copy' | 'link' }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const value = text ?? e.currentTarget.closest('figure')?.querySelector('code')?.textContent ?? ''
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 1800)
  }

  return (
    <button type="button" className="copy" onClick={copy} data-tell={text ?? 'Code'}>
      <Icon name={state === 'copied' ? 'check' : icon} size={17} />
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : label}</span>
    </button>
  )
}
