'use client'
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'

const STORAGE_KEY = 'mehedi_portfolio_db_v6'
const STORAGE_TS_KEY = 'mehedi_portfolio_db_ts_v6'

interface PortfolioDataContextValue {
  db: PortfolioDatabase
  isLoaded: boolean
  updateDb: (
    updater: PortfolioDatabase | ((prev: PortfolioDatabase) => PortfolioDatabase)
  ) => Promise<{ ok: boolean; savedLocation?: string; error?: string; status?: number }>
  resetToDefaults: () => Promise<{ ok: boolean; error?: string; status?: number }>
}

const Ctx = createContext<PortfolioDataContextValue>({
  db: DEFAULT_DB,
  isLoaded: false,
  updateDb: async () => ({ ok: false }),
  resetToDefaults: async () => ({ ok: false }),
})

export function PortfolioDataProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<PortfolioDatabase>(DEFAULT_DB)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let mounted = true

    // 1. Hydrate from localStorage only after strict schema + URL sanitization
    let hasLocalOverride = false
    try {
      const cached = localStorage.getItem(STORAGE_KEY)
      if (cached) {
        const parsed = JSON.parse(cached)
        if (!hasPrototypePollutionKey(parsed)) {
          const checked = validatePortfolioDb(parsed)
          if (checked.ok) {
            setDb(checked.data)
            hasLocalOverride = true
          }
        }
      }
    } catch {}

    // 2. Fetch from /api/db (src/data/local-db.json)
    fetch('/api/db', { cache: 'no-store' })
      .then(r => r.json())
      .then(res => {
        if (!mounted) return
        if (res?.ok && res?.data && !hasPrototypePollutionKey(res.data)) {
          const checked = validatePortfolioDb(res.data)
          if (checked.ok && !hasLocalOverride) {
            setDb(checked.data)
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(checked.data))
            } catch {}
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setIsLoaded(true)
      })

    // Listen to storage events across tabs after validating payload
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue)
          if (!hasPrototypePollutionKey(parsed)) {
            const checked = validatePortfolioDb(parsed)
            if (checked.ok) setDb(checked.data)
          }
        } catch {}
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      mounted = false
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const updateDb = useCallback(
    async (
      updater: PortfolioDatabase | ((prev: PortfolioDatabase) => PortfolioDatabase)
    ) => {
      const candidate = typeof updater === 'function' ? updater(db) : updater
      const checked = validatePortfolioDb(candidate)
      if (!checked.ok) {
        return { ok: false, error: checked.error }
      }
      const nextState = checked.data

      try {
        const res = await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save',
            data: nextState,
          }),
        })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json?.ok) {
          return {
            ok: false,
            status: res.status,
            error: json?.error || 'Failed to save database changes.',
          }
        }

        const persisted = validatePortfolioDb(json.data)
        const finalDb = persisted.ok ? persisted.data : nextState
        setDb(finalDb)
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(finalDb))
          localStorage.setItem(STORAGE_TS_KEY, String(Date.now()))
        } catch {}

        return { ok: true, savedLocation: json.savedLocation }
      } catch {
        return { ok: false, error: 'Network error while saving database.' }
      }
    },
    [db]
  )

  const resetToDefaults = useCallback(async () => {
    try {
      const res = await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json?.ok) {
        return {
          ok: false,
          status: res.status,
          error: json?.error || 'Failed to reset database.',
        }
      }

      setDb(DEFAULT_DB)
      try {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(STORAGE_TS_KEY)
      } catch {}
      return { ok: true }
    } catch {
      return { ok: false, error: 'Network error while resetting database.' }
    }
  }, [])

  return (
    <Ctx.Provider value={{ db, isLoaded, updateDb, resetToDefaults }}>
      {children}
    </Ctx.Provider>
  )
}

export const usePortfolioData = () => useContext(Ctx)
