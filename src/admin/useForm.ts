'use client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ApiError, messageOf } from './api'
import { keepDraft, readDraft } from './drafts'
import type { Bound } from './fields'

export type Problems<T> = Partial<Record<keyof T, string>>

export interface Form<T> {
  draft: T
  set: (part: Partial<T>) => void
  /** Everything a field needs, by the name of what it edits. */
  bind: <K extends keyof T & string>(name: K) => Bound<T[K]>
}

interface Options<T> {
  /** The entry's name among the drafts, such as "blogs/my-article". */
  id: string
  saved: T
  check?: (draft: T) => Problems<T>
  save: (draft: T, seen?: string) => Promise<T>
  /** Runs before the first field with a problem gets the focus, so that it can be made visible. */
  onProblem?: () => void
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)

/** Holds what is being edited, keeps it in the browser until it is saved, and saves it. */
export function useForm<T extends { updatedAt: string }>({ id, saved, check, save, onProblem }: Options<T>) {
  const [stored, setStored] = useState(saved)
  const [base, setBase] = useState(saved)
  const [draft, setDraft] = useState(saved)
  const [problems, setProblems] = useState<Problems<T>>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [conflict, setConflict] = useState(false)
  const [keptAt, setKeptAt] = useState<number | null>(null)
  const [version, setVersion] = useState(0)
  const replaceDraft = (other: T) => {
    setDraft(other)
    setVersion(v => v + 1)
  }
  const dirty = !same(draft, base)

  // A newer version arrived from elsewhere. It only replaces what is shown when nothing was typed.
  if (saved !== stored) {
    setStored(saved)
    if (!dirty) {
      setBase(saved)
      if (!same(draft, saved)) replaceDraft(saved)
    }
  }

  // Work from an earlier visit comes back before anything is painted.
  useLayoutEffect(() => {
    const kept = readDraft<T>(id)
    if (!kept || same({ ...saved, ...kept.draft }, saved)) return
    replaceDraft({ ...saved, ...kept.draft })
    setBase({ ...saved, updatedAt: kept.seen ?? saved.updatedAt })
    setKeptAt(kept.at)
    // Only when the entry opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Two quick presses of the shortcut must not save a new entry twice.
  const saving = useRef(false)
  const pending = useRef<(() => void) | null>(null)
  const wasDirty = useRef(false)
  useEffect(() => {
    // Typed back to what it was. A draft from an earlier visit is not touched before it has been read.
    if (!dirty && wasDirty.current) {
      pending.current = null
      keepDraft(id, null)
    }
    wasDirty.current = dirty
    if (!dirty) return
    const keep = () => {
      pending.current = null
      keepDraft(id, { draft, seen: base.updatedAt, at: Date.now() })
    }
    pending.current = keep
    const timer = setTimeout(keep, 400)
    return () => clearTimeout(timer)
  }, [id, draft, dirty, base])

  useEffect(() => {
    const flush = () => pending.current?.()
    const warn = (e: BeforeUnloadEvent) => {
      flush()
      e.preventDefault()
    }
    if (dirty) addEventListener('beforeunload', warn)
    return () => {
      removeEventListener('beforeunload', warn)
      flush() // Leaving for another part of the admin.
    }
  }, [dirty])

  const set = (part: Partial<T>) => {
    setDraft(d => ({ ...d, ...part }))
    // A complaint goes away as soon as its field is being fixed.
    setProblems(p => Object.fromEntries(Object.entries(p).filter(([name]) => !(name in part))) as Problems<T>)
    setFailure('')
  }

  /** Resolves to true when it was saved. `force` overwrites a version that somebody else saved. */
  const submit = async (force = false) => {
    if (saving.current) return false
    const found = Object.fromEntries(Object.entries(check?.(draft) ?? {}).filter(([, text]) => text)) as Problems<T>
    setProblems(found)
    setFailure('')
    const [first] = Object.keys(found)
    if (first) {
      onProblem?.()
      document.querySelector<HTMLElement>(`.editor [name="${first}"]`)?.focus()
      return false
    }
    saving.current = true
    setBusy(true)
    try {
      const item = await save(draft, force ? undefined : base.updatedAt || undefined)
      pending.current = null
      keepDraft(id, null)
      setBase(item)
      // Anything typed while the save was on its way stays, as the next change.
      setDraft(now => (now === draft ? item : { ...now, updatedAt: item.updatedAt }))
      setKeptAt(null)
      setConflict(false)
      return true
    } catch (error) {
      if (error instanceof ApiError && error.code === 'changed') setConflict(true)
      else setFailure(messageOf(error))
      return false
    } finally {
      saving.current = false
      setBusy(false)
    }
  }

  const discard = () => {
    pending.current = null
    keepDraft(id, null)
    setBase(saved)
    replaceDraft(saved)
    setKeptAt(null)
    setConflict(false)
    setProblems({})
    setFailure('')
  }

  const bind: Form<T>['bind'] = name => ({
    name,
    value: draft[name],
    onChange: value => set({ [name]: value } as unknown as Partial<T>),
    problem: problems[name],
    version,
  })

  return { draft, set, bind, dirty, busy, failure, conflict, setConflict, keptAt, submit, discard }
}
