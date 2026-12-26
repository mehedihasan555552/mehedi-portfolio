'use client'
import { createContext, use, useEffect, useMemo, useRef, useState } from 'react'
import { momentOf } from '@/lib/posts'
import { call, upload } from './api'
import { attempt, toast } from './toast'
import { keyOf, titleOf } from './kinds'
import type { Kind, Lists, Media, Profile, Saved, State, Visitor } from './types'

type Store = { state: State } & ReturnType<typeof actionsFor>

const Context = createContext<Store | null>(null)

export const useAdmin = () => use(Context)!

/** Messages and visitors arrive while the admin is open. Coming back to it after this long loads them. */
const STALE = 60_000

export function AdminProvider({ initial, children }: { initial: State; children: React.ReactNode }) {
  const [state, setState] = useState(initial)
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])
  const actions = useMemo(() => actionsFor(setState, () => latest.current), [])
  const store = useMemo(() => ({ state, ...actions }), [state, actions])

  useEffect(() => {
    let loaded = Date.now()
    const onReturn = () => {
      if (document.hidden || Date.now() - loaded < STALE) return
      loaded = Date.now()
      actions.refresh().catch(() => {}) // Whatever is on screen stays usable.
    }
    document.addEventListener('visibilitychange', onReturn)
    return () => document.removeEventListener('visibilitychange', onReturn)
  }, [actions])

  return <Context value={store}>{children}</Context>
}

/** Without a date, the backend takes the moment of saving. */
function dated(item: { publishedAt?: string } | object) {
  if (!('publishedAt' in item)) return item
  return { ...item, publishedAt: item.publishedAt ? momentOf(item.publishedAt) : undefined }
}

function actionsFor(set: React.Dispatch<React.SetStateAction<State>>, get: () => State) {
  const setList = <K extends Kind>(kind: K, change: (list: Lists[K][]) => Lists[K][]) =>
    set(s => ({ ...s, content: { ...s.content, [kind]: change(s.content[kind] as Lists[K][]) } }))

  const setMedia = (change: (media: Media[]) => Media[]) => set(s => ({ ...s, media: change(s.media) }))

  const record = ({ revision }: Saved<unknown>) =>
    set(s => ({ ...s, revisions: [revision, ...s.revisions].slice(0, 100) }))

  const refresh = async () => set(await call<State>('GET', '/state'))

  const said = (reply: Saved<unknown>) =>
    reply.live ? 'Saved. The site shows it now.' : 'Saved. The site will show it within five minutes.'

  /** For changes that touch everything at once. */
  async function changeAll(path: string, done: string, body?: unknown) {
    const reply = await call<Saved>('POST', path, body)
    await refresh()
    toast(done, { action: undoOf(reply) })
  }

  const undoOf = (reply: Saved<unknown>) => ({
    label: 'Undo',
    run: () =>
      attempt(async () => {
        await call('POST', `/revisions/${reply.before}/restore?expected=${reply.revision.id}`)
        await refresh()
        toast('Undone. Everything is as it was.')
      }),
  })

  return {
    refresh,

    /** `key` is null for a new entry. Without `seen`, it overwrites whatever is there. */
    async save<K extends Kind>(kind: K, key: string | null, item: Partial<Lists[K]>, seen?: string): Promise<Lists[K]> {
      const query = seen ? `?seen=${encodeURIComponent(seen)}` : ''
      const reply = await (key === null
        ? call<Saved<Lists[K]>>('POST', `/${kind}`, dated(item))
        : call<Saved<Lists[K]>>('PUT', `/${kind}/${encodeURIComponent(key)}${query}`, dated(item)))
      setList(kind, list => {
        if (key !== null) return list.map(old => (keyOf(old) === key ? reply.item : old))
        return kind === 'skillCategories' ? [...list, reply.item] : [reply.item, ...list]
      })
      record(reply)
      toast(said(reply))
      return reply.item
    },

    async saveProfile(profile: Profile, seen?: string): Promise<Profile> {
      const query = seen ? `?seen=${encodeURIComponent(seen)}` : ''
      const reply = await call<Saved<Profile>>('PUT', `/profile${query}`, profile)
      set(s => ({ ...s, content: { ...s.content, profile: reply.item } }))
      record(reply)
      toast(said(reply))
      return reply.item
    },

    async remove<K extends Kind>(kind: K, item: Lists[K]) {
      const before = get().content[kind] as Lists[K][]
      setList(kind, list => list.filter(other => keyOf(other) !== keyOf(item)))
      const done = await attempt(async () => {
        const reply = await call<Saved>('DELETE', `/${kind}/${encodeURIComponent(keyOf(item))}`)
        record(reply)
        toast(`Deleted “${titleOf(item)}”.`, { action: undoOf(reply) })
      })
      if (!done) setList(kind, () => before)
    },

    async reorder<K extends Kind>(kind: K, list: Lists[K][]) {
      const before = get().content[kind] as Lists[K][]
      setList(kind, () => list)
      const done = await attempt(async () => {
        const reply = await call<Saved>('POST', `/${kind}/order`, { ids: list.map(keyOf) })
        record(reply)
        toast(reply.live ? 'New order saved. The site shows it now.' : 'New order saved.', { action: undoOf(reply) })
      })
      if (!done) setList(kind, () => before)
    },

    restore: (id: number) => changeAll(`/revisions/${id}/restore`, 'The site is back at that version.'),
    importAll: (document: unknown, done: string) => changeAll('/import', done, document),
    reset: () => changeAll('/reset', 'The built-in content is back.'),
    republish: () => changeAll('/republish', 'Published again from the database.'),

    // ── Files ──

    async addMedia(file: File, onProgress?: (share: number) => void): Promise<Media> {
      const media = await upload(file, onProgress)
      setMedia(list => [media, ...list])
      return media
    },

    async changeMedia(id: number, change: { name: string; alt: string }) {
      const media = await call<Media>('PUT', `/media/${id}`, change)
      setMedia(list => list.map(other => (other.id === id ? media : other)))
    },

    async removeMedia(id: number) {
      // The admin has already said where the file is used, so the backend does not have to refuse.
      await call('DELETE', `/media/${id}?force=true`)
      setMedia(list => list.filter(other => other.id !== id))
    },

    // ── Messages and visitors ──

    async markMessage(id: number, read: boolean) {
      const mark = (value: boolean) =>
        set(s => ({ ...s, messages: s.messages.map(m => (m.id === id ? { ...m, read: value } : m)) }))
      mark(read)
      if (!(await attempt(() => call('PUT', `/messages/${id}`, { read })))) mark(!read)
    },

    async removeMessage(id: number) {
      await call('DELETE', `/messages/${id}`)
      set(s => ({ ...s, messages: s.messages.filter(m => m.id !== id) }))
    },

    async moreVisitors(): Promise<number> {
      const last = get().visitors.at(-1)
      if (!last) return 0
      const more = await call<Visitor[]>('GET', `/visitors?before=${encodeURIComponent(last.lastActive)}`)
      set(s => ({ ...s, visitors: [...s.visitors, ...more] }))
      return more.length
    },

    async clearVisitors() {
      await call('DELETE', '/visitors')
      await refresh()
    },
  }
}
