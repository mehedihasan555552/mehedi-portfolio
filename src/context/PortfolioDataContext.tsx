'use client'
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'
import type { StorageKind, StorageStatus } from '@/lib/storage'

const STORAGE_KEY = 'mehedi_portfolio_db_v6'
const STORAGE_TS_KEY = 'mehedi_portfolio_db_ts_v6'

export type Change = PortfolioDatabase | ((prev: PortfolioDatabase) => PortfolioDatabase)

export interface SaveResult {
  ok: boolean
  /** Where it was saved. Only set when `ok`. */
  kind?: StorageKind
  error?: string
  status?: number
}

interface PortfolioDataContextValue {
  db: PortfolioDatabase
  /** False until the saved content is here. Nothing can be saved before that. */
  isLoaded: boolean
  storage: StorageStatus | null
  /** Fetches the newest saved content. Call it once the admin is signed in. */
  load: () => Promise<boolean>
  updateDb: (change: Change) => Promise<SaveResult>
  resetToDefaults: () => Promise<SaveResult>
}

const notReady = async () => ({ ok: false })
const Ctx = createContext<PortfolioDataContextValue>({
  db: DEFAULT_DB,
  isLoaded: false,
  storage: null,
  load: async () => false,
  updateDb: notReady,
  resetToDefaults: notReady,
})

function parse(raw: unknown): PortfolioDatabase | null {
  if (hasPrototypePollutionKey(raw)) return null
  const checked = validatePortfolioDb(raw)
  return checked.ok ? checked.data : null
}

/** The last save made from this browser, which is the only copy left where saves do not last. */
function savedInBrowser(): PortfolioDatabase | null {
  try {
    // A copy without a save time is just an old cache.
    if (!localStorage.getItem(STORAGE_TS_KEY)) return null
    return parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'))
  } catch {
    return null
  }
}

function keepInBrowser(db: PortfolioDatabase | null) {
  try {
    if (db) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
      localStorage.setItem(STORAGE_TS_KEY, String(Date.now()))
    } else {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(STORAGE_TS_KEY)
    }
  } catch {}
}

export function PortfolioDataProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<PortfolioDatabase>(DEFAULT_DB)
  const [isLoaded, setIsLoaded] = useState(false)
  const [storage, setStorage] = useState<StorageStatus | null>(null)
  /** What the next save builds on. `version` tells the server which copy that is. */
  const latest = useRef<{ db: PortfolioDatabase; version?: string | null } | null>(null)

  const show = useCallback((next: PortfolioDatabase, version?: string | null) => {
    latest.current = { db: next, version }
    setDb(next)
    setIsLoaded(true)
  }, [])

  const load = useCallback(async () => {
    const res = await fetch('/api/db', { cache: 'no-store' })
      .then(r => r.json())
      .catch(() => null)
    const data = res?.ok ? parse(res.data) : null
    if (!data) {
      const problem = res?.error || 'The saved content could not be loaded, so saving is off. Reload the page to try again.'
      setStorage(s => ({ kind: 'project', ...s, problem }))
      return false
    }
    // The stored copy always wins, so an old browser copy can never overwrite it.
    show(res.saved ? data : savedInBrowser() ?? data, res.version)
    setStorage(res.storage ?? null)
    return true
  }, [show])

  // A save in another tab brings this one up to date.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue && latest.current) load()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [load])

  const send = useCallback(
    async (body: object): Promise<SaveResult> => {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).catch(() => null)
      const json = await res?.json().catch(() => null)
      const saved = json?.ok ? parse(json.data) : null
      if (!saved) {
        return {
          ok: false,
          status: res?.status,
          error: json?.error || 'The server could not be reached, so nothing was saved.',
        }
      }
      show(saved, json.version)
      return { ok: true, kind: json.kind }
    },
    [show]
  )

  const updateDb = useCallback(
    async (change: Change): Promise<SaveResult> => {
      for (let retried = false; ; retried = true) {
        if (!latest.current) return { ok: false, error: 'The content has not loaded yet, so nothing was saved.' }
        const next = validatePortfolioDb(typeof change === 'function' ? change(latest.current.db) : change)
        if (!next.ok) return next
        const result = await send({ action: 'save', data: next.data, version: latest.current.version })
        if (result.ok) keepInBrowser(next.data)
        // Newer content was saved elsewhere: fetch it, then make the same change to it.
        if (result.status !== 409 || retried || !(await load())) return result
      }
    },
    [load, send]
  )

  const resetToDefaults = useCallback(async () => {
    const result = await send({ action: 'reset' })
    if (result.ok) keepInBrowser(null)
    return result
  }, [send])

  return (
    <Ctx.Provider value={{ db, isLoaded, storage, load, updateDb, resetToDefaults }}>
      {children}
    </Ctx.Provider>
  )
}

export const usePortfolioData = () => useContext(Ctx)
