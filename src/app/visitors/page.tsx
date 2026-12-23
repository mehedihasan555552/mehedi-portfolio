'use client'
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import {
  addTestVisitor,
  cityOf,
  coordinatesOf,
  type DeviceFilter,
  downloadVisitorsCsv,
  filterVisitors,
  flagOf,
  isTestVisitor,
  summariseVisitors,
  type VisitorRecord,
} from '@/lib/visitors'

export default function UniqueVisitorsPage() {
  const [visitors, setVisitors] = useState<VisitorRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null)
  const [search, setSearch] = useState('')
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('All')
  const [toast, setToast] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(prev => (prev === msg ? null : prev)), 4000)
  }

  const fetchVisitors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/visitors', { cache: 'no-store' })
      if (res.status === 401) {
        setIsAuthorized(false)
        setVisitors([])
        return
      }
      const data = await res.json()
      if (data?.ok && Array.isArray(data.visitors)) {
        setIsAuthorized(true)
        setVisitors(data.visitors)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVisitors()
  }, [fetchVisitors])

  const handleTestVisitor = async () => {
    const result = await addTestVisitor().catch(() => null)
    if (result?.signedOut) setIsAuthorized(false)
    else if (result?.visitors) {
      setVisitors(result.visitors)
      notify(`Added a test visitor from ${result.city}`)
    }
  }

  const handleExportCsv = () => {
    downloadVisitorsCsv(visitors)
    notify('Downloaded the visitor log as CSV')
  }

  const filteredVisitors = useMemo(
    () => filterVisitors(visitors, search, deviceFilter),
    [visitors, search, deviceFilter]
  )
  const stats = useMemo(() => summariseVisitors(visitors), [visitors])

  return (
    <div className="min-h-screen flex flex-col bg-[--bg] text-[--text]">

      <main className="flex-1 pt-6 pb-20 px-4 sm:px-8 max-w-[1540px] w-full mx-auto space-y-8">
        {isAuthorized === false ? (
          <div className="max-w-lg mx-auto glass-card border-beam atelier-reticle p-8 rounded-3xl border border-[--border] text-center space-y-4 mt-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[--bg-2] border border-[--accent-line] text-[--accent] relative z-10">
              Protected Telemetry Route
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold text-[--text] relative z-10"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Admin Authentication Required
            </h1>
            <p className="text-sm font-medium text-[--text-muted] leading-relaxed relative z-10">
              The visitor log is only available to signed-in administrators.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2 relative z-10">
              <Link href="/admin" className="btn btn-primary text-xs py-3 px-6 font-bold">
                Sign In at Admin Studio →
              </Link>
              <Link href="/" className="btn btn-ghost text-xs py-3 px-5 font-mono font-bold">
                ← Back to Portfolio
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Top Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[--bg-2] border border-[--accent-line] text-[--accent] mb-3">
                  <span className="w-2 h-2 rounded-full bg-[--accent] animate-ping" />
                  <span>Visitor log</span>
                </div>
                <h1
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[--text]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Unique Visitors &amp;{' '}
                  <span className="editorial-serif font-normal text-[1.12em] grad-text">
                    Device Locations
                  </span>
                </h1>
                <p className="text-base font-semibold text-[--text-muted] mt-2 max-w-3xl">
                  Who has opened the site, from roughly where, and on what. Addresses are shortened before they are stored. On Vercel the log is kept in temporary storage, so it empties itself regularly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTestVisitor}
                  className="btn btn-primary text-xs py-2.5 px-4 font-bold"
                >
                  + Add Test Visitor
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-bold"
                >
                  ⬇ Export CSV
                </button>
                <button
                  type="button"
                  onClick={fetchVisitors}
                  className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-bold"
                >
                  {loading ? '⏳ Refreshing...' : '↻ Refresh'}
                </button>
                <Link href="/admin" className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-bold">
                  Admin Studio →
                </Link>
              </div>
            </div>

            {toast && (
              <div
                className="p-4 rounded-2xl text-sm font-mono font-bold flex items-center justify-between"
                style={{
                  background: 'var(--accent-soft)',
                  border: '1.5px solid var(--accent-line)',
                  color: 'var(--accent)',
                }}
              >
                <span>✓ {toast}</span>
                <button onClick={() => setToast(null)} className="text-xs font-bold">
                  ✕
                </button>
              </div>
            )}

            {/* 4 Bold 3D KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-6 rounded-2xl border border-[--border]">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim] relative z-10">
                  01 // Unique Visitors
                </div>
                <div
                  className="text-4xl font-bold mt-2 relative z-10"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}
                >
                  {stats.total}
                </div>
                <div className="text-xs font-semibold text-[--text-muted] mt-1 relative z-10">
                  One per browser and network
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-[--border]">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim] relative z-10">
                  02 // Total Page Sessions
                </div>
                <div
                  className="text-4xl font-bold mt-2 text-[--text] relative z-10"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stats.visits}
                </div>
                <div className="text-xs font-semibold text-[--text-muted] mt-1 relative z-10">
                  Cumulative Portfolio Route Views
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-[--border]">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim] relative z-10">
                  03 // Countries Reached
                </div>
                <div
                  className="text-4xl font-bold mt-2 text-[--text] relative z-10"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stats.countries}
                </div>
                <div className="text-xs font-semibold text-[--text-muted] mt-1 relative z-10">
                  Estimated from the network
                </div>
              </div>

              <div className="glass-card p-6 rounded-2xl border border-[--border]">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim] relative z-10">
                  04 // Device Form Factor
                </div>
                <div
                  className="text-3xl font-bold mt-2 text-[--text] relative z-10"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  💻 {stats.desktop} <span className="text-base font-mono text-[--text-dim]">/</span> 📱{' '}
                  {stats.mobile}
                </div>
                <div className="text-xs font-semibold text-[--text-muted] mt-1 relative z-10">
                  Desktop vs Mobile &amp; Tablet
                </div>
              </div>
            </div>

            {/* Country Distribution + Search/Filter */}
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="glass-card p-6 rounded-2xl border border-[--border]">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent] mb-4">
                  🌍 Top Visitor Countries
                </div>
                <div className="space-y-3">
                  {!stats.total && <p className="text-sm font-semibold text-[--text-muted]">No visits yet.</p>}
                  {stats.topCountries.slice(0, 5).map(c => {
                    const pct = Math.round((c.count / stats.total) * 100)
                    return (
                      <div key={c.country} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-[--text]">
                            {flagOf(c.code)} {c.country}
                          </span>
                          <span className="font-mono text-[--text-muted]">
                            {c.count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[--bg-2] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: 'var(--accent)' }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                    🔎 Filter &amp; Inspect Visitor Telemetry
                  </div>
                  <p className="text-sm font-semibold text-[--text-muted] mt-1">
                    Search by network, city, country, operating system, browser or page.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search network, city, country, OS, browser or page"
                    className="flex-1 min-w-[240px] px-4 py-3 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                  />
                  <div className="flex items-center gap-1.5 bg-[--bg-2] p-1.5 rounded-xl border border-[--border]">
                    {(['All', 'Desktop', 'Mobile', 'Tablet'] as const).map(dev => (
                      <button
                        key={dev}
                        type="button"
                        onClick={() => setDeviceFilter(dev)}
                        className="px-3.5 py-2 rounded-lg text-xs font-mono font-extrabold transition-all"
                        style={{
                          background: deviceFilter === dev ? 'var(--accent)' : 'transparent',
                          color: deviceFilter === dev ? 'var(--on-accent)' : 'var(--text)',
                        }}
                      >
                        {dev}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* High-Contrast Visitor Table */}
            <div className="glass-card rounded-2xl border border-[--border] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr
                      className="border-b border-[--border] text-xs font-mono font-extrabold uppercase tracking-wider text-[--text]"
                      style={{ background: 'var(--bg-2)' }}
                    >
                      <th className="py-4 px-5">Network (shortened address)</th>
                      <th className="py-4 px-5">Approximate Location</th>
                      <th className="py-4 px-5">Hardware, OS &amp; Browser</th>
                      <th className="py-4 px-5">Visited Pages</th>
                      <th className="py-4 px-5 text-center">Sessions</th>
                      <th className="py-4 px-5">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[--border] text-sm">
                    {!filteredVisitors.length && (
                      <tr>
                        <td colSpan={6} className="py-10 px-5 text-center font-semibold text-[--text-muted]">
                          {loading
                            ? 'Loading…'
                            : visitors.length
                            ? 'No visitor matches that search.'
                            : 'No visits yet. They appear here as people open the site.'}
                        </td>
                      </tr>
                    )}
                    {filteredVisitors.map(v => (
                      <tr key={`${v.visitorId} ${v.ip}`} className="hover:bg-[--bg-2]/60 transition-colors">
                        <td className="py-4 px-5 align-top">
                          <div className="flex items-center gap-2">
                            <span
                              className="px-3 py-1 rounded-lg font-mono font-extrabold text-xs"
                              style={{
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                                border: '1.5px solid var(--accent-line)',
                              }}
                            >
                              {v.ip || 'Unknown'}
                            </span>
                            {isTestVisitor(v) && (
                              <span className="text-xs font-mono font-bold text-[--text-dim]">Test entry</span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[--text-dim] mt-0.5">
                            ID: {v.visitorId}
                          </div>
                        </td>

                        <td className="py-4 px-5 align-top">
                          <div className="font-extrabold text-[--text] text-sm flex items-center gap-1.5">
                            <span className="text-base">{flagOf(v.countryCode)}</span>
                            <span>{cityOf(v)}</span>
                          </div>
                          {v.country && <div className="text-xs font-extrabold text-[--accent] mt-0.5">{v.country}</div>}
                          <div className="text-xs font-mono font-semibold text-[--text-muted] mt-1">
                            {[coordinatesOf(v), v.timezone && `🕒 ${v.timezone}`].filter(Boolean).join(' • ')}
                          </div>
                        </td>

                        <td className="py-4 px-5 align-top">
                          <div className="font-extrabold text-[--text] text-sm">
                            {v.deviceType === 'Mobile'
                              ? '📱'
                              : v.deviceType === 'Tablet'
                              ? '📟'
                              : '💻'}{' '}
                            {[v.deviceType, v.os].filter(Boolean).join(' • ')}
                          </div>
                          <div className="text-xs font-mono font-semibold text-[--text-muted] mt-1">
                            🌐 {v.browser || 'Unknown'} • 🖥️ {v.screen || 'Unknown'}
                          </div>
                          <div className="text-xs font-mono text-[--text-dim] mt-0.5">
                            Referrer: {v.referrer}
                          </div>
                        </td>

                        <td className="py-4 px-5 align-top">
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {v.pagesVisited.map(p => (
                              <span
                                key={p}
                                className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-[--bg-2] border border-[--border] text-[--text]"
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-4 px-5 align-top text-center">
                          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-mono font-extrabold bg-[--bg-2] border border-[--border] text-[--accent]">
                            {v.visitCount}x
                          </span>
                        </td>

                        <td className="py-4 px-5 align-top font-mono text-xs">
                          <div className="text-[--text] font-extrabold">
                            {new Date(v.lastActive).toLocaleString()}
                          </div>
                          <div className="text-[11px] font-semibold text-[--text-dim] mt-1">
                            First: {new Date(v.firstSeen).toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
