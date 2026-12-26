'use client'
import { useEffect, useRef, useState } from 'react'
import { ApiError, onSessionEnd } from './api'
import Icon from './Icon'
import { MediaGrid, useUploads } from './media'
import SignInForm from './SignInForm'
import { useAdmin } from './store'
import type { Media } from './types'

/** A native dialog that is open for as long as it is on the page. */
export function Sheet({ label, wide, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const outside = useRef(false)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={wide ? 'sheet sheet-wide' : 'sheet'}
      aria-label={label}
      onCancel={e => {
        if (e.target !== dialog.current) return
        e.preventDefault()
        onClose()
      }}
      // Selecting text can end outside the dialog. Only a press that also began there closes it.
      onPointerDown={e => (outside.current = e.target === dialog.current)}
      onClick={e => {
        if (outside.current && e.target === dialog.current) onClose()
      }}
    >
      <div className="sheet-body">
        <header className="sheet-head">
          <h2>{label}</h2>
          <button type="button" className="tool" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

interface SheetProps {
  label: string
  wide?: boolean
  onClose: () => void
  children: React.ReactNode
}

// ── Questions ────────────────────────────────────────────────────────────────

interface Question {
  title: string
  text: React.ReactNode
  yes: string
  no?: string
}

type Open = { question: Question; answer: (yes: boolean) => void } | { pick: (media: Media | null) => void }

let show: (dialog: Open) => void = () => {}

/** For steps that cannot be undone. Everything else just happens, with an undo. */
export const ask = (question: Question) => new Promise<boolean>(answer => show({ question, answer }))

/** Lets someone choose an image from the library, or upload one first. */
export const pickImage = () => new Promise<Media | null>(pick => show({ pick }))

export function Dialogs() {
  const [open, setOpen] = useState<Open | null>(null)
  useEffect(() => {
    show = setOpen
    return () => {
      show = () => {}
    }
  }, [])
  return (
    <>
      {open && 'question' in open && (
        <Ask
          {...open.question}
          onAnswer={yes => {
            setOpen(null)
            open.answer(yes)
          }}
        />
      )}
      {open && 'pick' in open && (
        <PickImage
          onPick={media => {
            setOpen(null)
            open.pick(media)
          }}
        />
      )}
      <SessionEnded />
    </>
  )
}

function Ask({ title, text, yes, no = 'Cancel', onAnswer }: Question & { onAnswer: (yes: boolean) => void }) {
  return (
    <Sheet label={title} onClose={() => onAnswer(false)}>
      <div className="sheet-text">{text}</div>
      <div className="actions">
        <button type="button" className="button" onClick={() => onAnswer(true)}>
          {yes}
        </button>
        <button type="button" className="button button-quiet" onClick={() => onAnswer(false)}>
          {no}
        </button>
      </div>
    </Sheet>
  )
}

function PickImage({ onPick }: { onPick: (media: Media | null) => void }) {
  const { state } = useAdmin()
  const { uploads, add, drop } = useUploads(media => {
    if (media.kind === 'image') onPick(media)
  })
  const images = state.media.filter(m => m.kind === 'image')
  return (
    <Sheet label="Choose an image" wide onClose={() => onPick(null)}>
      <div className="picker" {...drop}>
        <MediaGrid images={images} uploads={uploads} onOpen={onPick} />
        {!images.length && !uploads.length && (
          <p className="nothing">No images yet. Upload one here, or drop it onto this window.</p>
        )}
      </div>
      <div className="actions sheet-foot">
        <label className="button">
          <Icon name="upload" /> Upload an image
          <input type="file" accept="image/*" className="sr-only" onChange={e => add(e.target.files)} />
        </label>
      </div>
    </Sheet>
  )
}

// ── Signing in again without leaving the page ────────────────────────────────

function SessionEnded() {
  const { state } = useAdmin()
  const [waiting, setWaiting] = useState<PromiseWithResolvers<void> | null>(null)

  useEffect(() => {
    let current: PromiseWithResolvers<void> | null = null
    onSessionEnd(() => {
      if (!current) {
        current = Promise.withResolvers<void>()
        current.promise.catch(() => {}).finally(() => (current = null))
        setWaiting(current)
      }
      return current.promise
    })
    return () => onSessionEnd(null)
  }, [])

  if (!waiting) return null
  return (
    <Sheet
      label="Sign in again"
      onClose={() => {
        setWaiting(null)
        waiting.reject(new ApiError('You are signed out, so this was not saved. Sign in and try again.', 401))
      }}
    >
      <p className="sheet-text">Your session has ended. Nothing you typed is lost.</p>
      <SignInForm
        email={state.email}
        onDone={() => {
          setWaiting(null)
          waiting.resolve()
        }}
      />
    </Sheet>
  )
}
