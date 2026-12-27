'use client'
import dynamic from 'next/dynamic'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Sheet } from './dialogs'
import { keepDraft, readDraft, useDrafts } from './drafts'
import { fullDate } from './format'
import Icon from './Icon'
import { editHref, KINDS, keyOf, titleOf } from './kinds'
import { go, To } from './navigation'
import { useAdmin } from './store'
import type { Kind, Lists } from './types'
import { useForm, type Form, type Problems } from './useForm'

/** The site's own components are only loaded once a preview is open. */
const Preview = dynamic(() => import('./Preview'), { ssr: false })

const PREVIEW = 'admin-preview'
/** From here on, a form and its preview fit next to each other. */
const WIDE = '(min-width: 84rem)'

function usePreview() {
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    let choice = null
    try {
      choice = localStorage.getItem(PREVIEW)
    } catch {}
    setOpen(matchMedia(WIDE).matches && choice !== 'closed')
  }, [])
  const toggle = () => {
    setOpen(!open)
    try {
      localStorage.setItem(PREVIEW, open ? 'closed' : 'open')
    } catch {}
  }
  return [open, toggle] as const
}

interface FrameProps<T> {
  id: string
  kind: Kind | 'profile'
  saved: T
  back?: { href: string; label: string }
  heading: (draft: T) => string
  /** Where visitors see it. */
  page?: string
  check?: (draft: T) => Problems<T>
  save: (draft: T, seen?: string) => Promise<T>
  remove?: { label: string; run: () => void }
  children: (form: Form<T>) => React.ReactNode
}

/** The frame around every form: its title, saving, the preview, and what to do when a save goes wrong. */
export function EditorFrame<T extends { updatedAt: string }>(props: FrameProps<T>) {
  const { id, kind, saved, back, heading, page, check, save, remove, children } = props
  const [preview, togglePreview] = usePreview()
  const form = useForm({
    id,
    saved,
    check,
    save,
    // On a small screen, the preview hides the form that needs attention.
    onProblem: () => preview && !matchMedia(WIDE).matches && flushSync(togglePreview),
  })
  const { draft, dirty, busy, failure, conflict, kept, submit, discard } = form

  const latest = useRef(submit)
  useEffect(() => {
    latest.current = submit
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault()
        latest.current()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="editor" data-preview={preview || undefined}>
      <header className="editor-top">
        <div className="editor-bar">
          {back && (
            <To href={back.href} className="tool back-tool" aria-label={`Back to ${back.label}`}>
              <Icon name="arrow" />
            </To>
          )}
          <h1 tabIndex={-1}>{heading(draft)}</h1>
          <p className="editor-state" role="status">
            {busy ? 'Saving…' : dirty ? 'Not saved yet' : ''}
          </p>
          {page && (
            <a className="tool" href={page} target="_blank" rel="noopener" aria-label="Open its page on the site" title="Open its page on the site">
              <Icon name="out" />
            </a>
          )}
          <button type="button" className="plain preview-toggle" aria-pressed={preview} onClick={togglePreview}>
            <Icon name="eye" /> <span>Preview</span>
          </button>
          <button type="button" className="button" disabled={busy || !dirty} aria-busy={busy} onClick={() => submit()}>
            Save
          </button>
        </div>
        {failure && (
          <p className="strip" data-bad="" role="alert">
            {failure}
          </p>
        )}
      </header>

      <div className="editor-main">
        <form
          className="editor-form"
          noValidate
          onSubmit={e => {
            e.preventDefault()
            submit()
          }}
        >
          {kept && dirty && (
            <p className="strip">
              <span>
                {kept.from
                  ? `Filled in from ${kept.from}. Look it over, then save it.`
                  : `These changes are from ${fullDate(kept.at)}. They were never saved.`}
              </span>
              <button type="button" className="plain" onClick={discard}>
                {kept.from ? 'Throw it away' : 'Throw them away'}
              </button>
            </p>
          )}
          {children(form)}
          {remove && (
            <div className="editor-end">
              <button
                type="button"
                className="plain"
                onClick={() => {
                  discard()
                  remove.run()
                }}
              >
                <Icon name="trash" size={18} /> {remove.label}
              </button>
            </div>
          )}
        </form>
        {preview && <Preview kind={kind} draft={draft} />}
      </div>

      {conflict && (
        <Sheet label="Someone else saved this first" onClose={() => form.setConflict(false)}>
          <p className="sheet-text">
            It was changed in another tab or on another device after you opened it here. Keep your version, or drop
            your changes and continue with the newer one.
          </p>
          <div className="actions">
            <button type="button" className="button" disabled={busy} onClick={() => submit(true)}>
              Keep my version
            </button>
            <NewerVersion onLoaded={discard} />
          </div>
        </Sheet>
      )}
    </div>
  )
}

function NewerVersion({ onLoaded }: { onLoaded: () => void }) {
  const { refresh } = useAdmin()
  const [done, setDone] = useState(false)
  // Discarding goes back to what the store holds, so that has to be the newer version by then.
  useEffect(() => {
    if (done) onLoaded()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  return (
    <button type="button" className="button button-quiet" onClick={() => refresh().then(() => setDone(true))}>
      Use the newer one
    </button>
  )
}

// ── Entries of a list ────────────────────────────────────────────────────────

/**
 * An entry keeps its form while its address changes, which happens when a new one is saved for the first time.
 * So the form goes by a name of its own, not by the address.
 */
const names = new Map<string, string>()
let fresh = 0
export const formName = (kind: Kind, id: string) => names.get(`${kind}/${id}`) ?? (id === 'new' ? `new-${fresh}` : id)

interface EditorProps<K extends Kind> {
  kind: K
  /** "new", or the entry's key. */
  id: string
  empty: Lists[K]
  back: { href: string; label: string }
  check?: (draft: Lists[K]) => Problems<Lists[K]>
  children: (form: Form<Lists[K]>) => React.ReactNode
}

export function Editor<K extends Kind>({ kind, id, empty, back, check, children }: EditorProps<K>) {
  const { state, save, remove } = useAdmin()
  const unsaved = useDrafts().includes(`${kind}/${id}`)
  const [blank] = useState(empty)
  const { noun, page } = KINDS[kind]
  const stored = (state.content[kind] as Lists[K][]).find(item => keyOf(item) === id)

  if (!stored && id !== 'new') {
    return (
      <div className="missing-entry">
        <h1 tabIndex={-1}>This {noun} is not here</h1>
        <p>
          It may have been deleted, or its address has changed.
          {unsaved && ' The changes that you had not saved yet are still in this browser.'}
        </p>
        <div className="actions">
          <To href={back.href} className="button">
            Back to {back.label}
          </To>
          {unsaved && (
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                const kept = readDraft<Lists[K]>(`${kind}/${id}`)
                if (kept) keepDraft(`${kind}/new`, { draft: { ...kept.draft, updatedAt: '' }, at: kept.at })
                keepDraft(`${kind}/${id}`, null)
                go(editHref(kind, null))
              }}
            >
              Make a new {noun} from them
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <EditorFrame
      id={`${kind}/${id}`}
      kind={kind}
      saved={stored ?? blank}
      back={back}
      heading={draft => titleOf(draft) || `New ${noun}`}
      page={stored && page ? page + keyOf(stored) : undefined}
      check={check}
      save={async (draft, seen) => {
        const item = await save(kind, stored ? id : null, draft, seen)
        if (keyOf(item) !== id) {
          names.set(`${kind}/${keyOf(item)}`, formName(kind, id))
          if (!stored) fresh++
          go(editHref(kind, item), { replace: true })
        }
        return item
      }}
      remove={
        stored && {
          label: `Delete this ${noun}`,
          run: () => {
            go(back.href)
            remove(kind, stored)
          },
        }
      }
    >
      {children}
    </EditorFrame>
  )
}
