'use client'
import { useState, memo, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import type { ExperienceItem } from '@/data/defaultDb'
import { safeHref } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

interface TimelineBarStyle {
  leftPct: number
  widthPct: number
  gradient: string
  accent: string
  glow?: string
  active: boolean
}

const TRACK_PALETTES = [
  { gradient: 'linear-gradient(90deg, #6366f1, #a855f7)', accent: '#818cf8', glow: 'rgba(129, 140, 248, 0.55)' },
  { gradient: 'linear-gradient(90deg, #ec4899, #fb923c)', accent: '#f472b6', glow: 'rgba(244, 114, 182, 0.50)' },
  { gradient: 'linear-gradient(90deg, #06b6d4, #38bdf8)', accent: '#22d3ee', glow: 'rgba(34, 211, 238, 0.48)' },
  { gradient: 'linear-gradient(90deg, #10b981, #2dd4bf)', accent: '#34d399', glow: 'rgba(52, 211, 153, 0.45)' },
  { gradient: 'linear-gradient(90deg, #8b5cf6, #ec4899)', accent: '#c084fc', glow: undefined },
  { gradient: 'linear-gradient(90deg, #f59e0b, #fb7185)', accent: '#fbbf24', glow: 'rgba(251, 191, 36, 0.45)' },
]

function parseTimelineBar(period: string, idx: number): TimelineBarStyle & { startYear: number; endYear: number } {
  const MIN_YEAR = 2021.0
  const MAX_YEAR = 2026.95
  const span = MAX_YEAR - MIN_YEAR

  const monthMap: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  }

  const parseToken = (raw: string, isEnd: boolean): number => {
    const s = raw.trim().toLowerCase()
    if (s.includes('present') || s.includes('now') || s.includes('today')) return MAX_YEAR
    const yearMatch = s.match(/(20\d{2})/)
    const y = yearMatch ? parseInt(yearMatch[1], 10) : (isEnd ? MAX_YEAR : 2021)
    let m = isEnd ? 10 : 1
    for (const key of Object.keys(monthMap)) {
      if (s.includes(key)) {
        m = monthMap[key]
        break
      }
    }
    return y + m / 12
  }

  const parts = period.split(/[–—-]/).filter(Boolean)
  const start = parts[0] ? parseToken(parts[0], false) : 2021.2
  const end = parts[1] ? parseToken(parts[1], true) : MAX_YEAR
  const isPresent = /present|now|today/i.test(period)

  const clampedStart = Math.max(MIN_YEAR, Math.min(MAX_YEAR - 0.5, start))
  const clampedEnd = Math.max(clampedStart + 0.55, Math.min(MAX_YEAR, end))

  const leftPct = ((clampedStart - MIN_YEAR) / span) * 100
  const widthPct = Math.max(10, ((clampedEnd - clampedStart) / span) * 100)
  const palette = TRACK_PALETTES[idx % TRACK_PALETTES.length]

  return {
    leftPct,
    widthPct,
    gradient: palette.gradient,
    accent: palette.accent,
    glow: isPresent ? palette.glow : undefined,
    active: isPresent,
    startYear: start,
    endYear: end,
  }
}

/**
 * Splits "Lead Phrase: Detail sentence" into bold lead-in + readable prose for scannable impact cards.
 */
function HighlightText({ text }: { text: string }) {
  const colonIdx = text.indexOf(':')
  if (colonIdx > 3 && colonIdx < 42) {
    const lead = text.slice(0, colonIdx)
    const rest = text.slice(colonIdx + 1).trim()
    return (
      <span>
        <strong className="text-[--text] font-semibold">{lead}:</strong>{' '}
        <span className="text-[--text-muted]">{rest}</span>
      </span>
    )
  }
  return <span className="text-[--text-muted]">{text}</span>
}

const DetailPanel = memo(function DetailPanel({
  exp,
  palette,
}: {
  exp: ExperienceItem
  palette: { gradient: string; accent: string }
}) {
  const isCurrent = /present|now|today/i.test(exp.period)

  return (
    <motion.article
      key={exp.id}
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.985 }}
      transition={{ duration: 0.34, ease: ATELIER_EASE }}
      className="bento-card h-full"
    >
      <div className="bento-card-inner p-6 sm:p-8 flex flex-col justify-between h-full relative overflow-hidden">
        {/* Vibrant role-colored aurora accent wash */}
        <span
          className="absolute top-0 inset-x-0 h-[3px]"
          style={{ background: palette.gradient }}
          aria-hidden="true"
        />
        <span
          className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-25"
          style={{ background: palette.accent }}
          aria-hidden="true"
        />

        <div className="relative z-10">
          {/* Top Role Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-5 border-b border-[--hairline]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{
                    background: `color-mix(in srgb, ${palette.accent} 16%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${palette.accent} 40%, transparent)`,
                    color: palette.accent,
                  }}
                >
                  {isCurrent && <span className="status-dot" aria-hidden="true" />}
                  {exp.type}
                </span>
                <span className="text-xs font-mono text-[--text-muted] font-semibold">
                  {exp.period}
                </span>
                {exp.location && (
                  <span className="text-xs font-mono text-[--text-dim]">
                    · {exp.location}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[--text]">
                {exp.role}
              </h3>

              <div className="text-[15.5px] font-semibold mt-1" style={{ color: palette.accent }}>
                {exp.companyUrl ? (
                  <a
                    href={safeHref(exp.companyUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    @ {exp.company} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <span>@ {exp.company}</span>
                )}
              </div>
            </div>

            {exp.impactMetric && (
              <div
                className="px-3.5 py-2 rounded-xl text-right flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg, color-mix(in srgb, ${palette.accent} 18%, transparent), color-mix(in srgb, var(--card) 65%, transparent))`,
                  border: `1px solid color-mix(in srgb, ${palette.accent} 40%, transparent)`,
                }}
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-[--text-dim]">
                  Key Highlight
                </div>
                <div className="text-[13px] font-mono font-bold mt-0.5" style={{ color: palette.accent }}>
                  {exp.impactMetric}
                </div>
              </div>
            )}
          </div>

          {/* Executive Summary */}
          <div className="mb-5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[--text-dim] mb-2">
              Role Overview &amp; Ownership
            </p>
            <p className="text-[15px] leading-[1.74] text-[--text-muted]">
              {exp.description}
            </p>
          </div>

          {/* Focus Area Badges */}
          {exp.focusAreas && exp.focusAreas.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {exp.focusAreas.map(area => (
                <span
                  key={area}
                  className="px-3 py-1 rounded-full text-[11.5px] font-mono font-semibold"
                  style={{
                    background: `color-mix(in srgb, ${palette.accent} 12%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${palette.accent} 32%, transparent)`,
                    color: palette.accent,
                  }}
                >
                  ✦ {area}
                </span>
              ))}
            </div>
          )}

          {/* Contributions & Engineering Impact */}
          <p className="bento-kicker mb-3">KEY CONTRIBUTIONS &amp; IMPACT</p>
          <ul className="space-y-2.5 mb-6">
            {exp.highlights.map((h, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.34, delay: i * 0.06, ease: ATELIER_EASE }}
                whileHover={{ x: 4 }}
                className="flex items-start gap-3.5 p-3.5 rounded-xl border border-[--hairline] transition-colors"
                style={{ background: 'color-mix(in srgb, var(--card) 58%, transparent)' }}
              >
                <span
                  className="w-6 h-6 rounded-lg grid place-items-center font-mono text-[11px] font-bold flex-shrink-0 mt-0.5 text-white shadow-sm"
                  style={{ background: palette.gradient }}
                >
                  0{i + 1}
                </span>
                <div className="text-[14px] leading-relaxed">
                  <HighlightText text={h} />
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Production Tech Stack */}
        <div className="relative z-10 pt-4 border-t border-[--hairline]">
          <div className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[--text-dim] mb-2.5">
            Production Stack
          </div>
          <div className="flex flex-wrap gap-1.5">
            {exp.stack.map(tech => (
              <motion.span
                key={tech}
                whileHover={{ y: -2, scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                className="skill-pill"
              >
                {tech}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  )
})

export default function Experience() {
  const { db } = usePortfolioData()
  // Always keep Present / Active roles at the top (newest start first), followed by completed roles
  const experiences = useMemo(() => {
    return [...db.experiences].sort((a, b) => {
      const aPresent = /present|now|today/i.test(a.period) ? 1 : 0
      const bPresent = /present|now|today/i.test(b.period) ? 1 : 0
      if (aPresent !== bPresent) return bPresent - aPresent
      const aBar = parseTimelineBar(a.period, 0)
      const bBar = parseTimelineBar(b.period, 0)
      if (aPresent && bPresent) return bBar.startYear - aBar.startYear
      return bBar.endYear - aBar.endYear
    })
  }, [db.experiences])

  const [active, setActive] = useState(0)
  const [viewMode, setViewMode] = useState<'dossier' | 'all'>('dossier')

  const safeActive = active < experiences.length ? active : 0

  const handleSelect = useCallback((i: number) => {
    setActive(i)
    setViewMode('dossier')
  }, [])

  const bars = useMemo(
    () => experiences.map((e, i) => ({ exp: e, idx: i, bar: parseTimelineBar(e.period, i) })),
    [experiences]
  )

  if (!experiences.length) return null

  const activePalette = TRACK_PALETTES[safeActive % TRACK_PALETTES.length]

  return (
    <section id="experience" className="section">
      <div className="container-x">
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="02"
              title="Career"
              emphasis="Experience"
              standfirst="5+ years of architectural ownership, AI systems delivery, and founder leadership across 6 roles and ventures—current roles highlighted first."
            />

            <div className="space-y-4 min-w-0">
              {/* Signature Animated Gantt Career Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.52, ease: ATELIER_EASE }}
                className="bento-card"
              >
                <div className="bento-card-inner p-6 sm:p-7 relative overflow-hidden">
                  <span
                    className="absolute -top-20 right-10 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-25"
                    style={{ background: 'radial-gradient(circle, #f472b6, #818cf8, transparent 70%)' }}
                    aria-hidden="true"
                  />

                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6 relative z-10">
                    <div>
                      <p className="bento-kicker">CAREER TIMELINE (2021 – PRESENT)</p>
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[--text] mt-1">
                        {experiences.length} companies &amp; ventures across AI, backend &amp; founder roles
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-[--text-dim]">
                      <span className="inline-flex items-center gap-1.5 text-[--emerald]">
                        <span className="status-dot" aria-hidden="true" />
                        Active
                      </span>
                      <span>·</span>
                      <span>Click any bar to inspect</span>
                    </div>
                  </div>

                  <div className="space-y-3.5 relative z-10">
                    {bars.map(({ exp, idx, bar }, rowIdx) => {
                      const isSel = safeActive === idx
                      return (
                        <motion.button
                          key={`${exp.id}-${idx}`}
                          whileHover={{ x: 3 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          type="button"
                          onClick={() => handleSelect(idx)}
                          aria-pressed={isSel}
                          title={`${exp.role} @ ${exp.company} (${exp.period})`}
                          className="group w-full block text-left cursor-pointer focus-visible:outline-none"
                        >
                          <div className="flex items-center justify-between text-[12.5px] mb-1.5 px-0.5">
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{
                                  background: bar.accent,
                                  boxShadow: isSel || bar.active ? `0 0 8px ${bar.accent}` : 'none',
                                }}
                              />
                              <span
                                className="font-semibold transition-colors truncate"
                                style={{ color: isSel ? 'var(--text)' : 'var(--text-muted)' }}
                              >
                                {exp.company}
                              </span>
                              <span className="hidden sm:inline font-normal text-[--text-dim] truncate">
                                · {exp.role}
                              </span>
                              {bar.active && (
                                <span
                                  className="hidden md:inline-flex items-center gap-1 px-2 py-[1px] rounded-full text-[9.5px] font-mono font-bold uppercase tracking-wider flex-shrink-0"
                                  style={{
                                    background: 'rgba(52, 211, 153, 0.14)',
                                    border: '1px solid rgba(52, 211, 153, 0.36)',
                                    color: '#34d399',
                                  }}
                                >
                                  Present
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-[11px] text-[--text-dim] flex-shrink-0 ml-2">
                              {exp.period}
                            </span>
                          </div>
                          <div
                            className="relative h-3.5 w-full rounded-full overflow-hidden transition-colors"
                            style={{
                              background: 'color-mix(in srgb, var(--card) 75%, transparent)',
                              border: isSel ? `1px solid ${bar.accent}` : '1px solid var(--hairline)',
                            }}
                          >
                            <motion.div
                              initial={{ scaleX: 0 }}
                              whileInView={{ scaleX: 1 }}
                              viewport={{ once: true, margin: '-20px' }}
                              transition={{ duration: 0.78, delay: rowIdx * 0.07, ease: ATELIER_EASE }}
                              className="absolute top-0 bottom-0 rounded-full origin-left group-hover:brightness-110 transition-all"
                              style={{
                                left: `${bar.leftPct}%`,
                                width: `${bar.widthPct}%`,
                                background: bar.gradient,
                                opacity: isSel || bar.active ? 1 : 0.78,
                                boxShadow: isSel
                                  ? `0 0 18px ${bar.glow || bar.accent}`
                                  : bar.glow
                                    ? `0 0 12px ${bar.glow}`
                                    : 'none',
                              }}
                            />
                          </div>
                        </motion.button>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-[--text-dim] mt-4 pt-3 border-t border-[--hairline] relative z-10">
                    <span>2021</span>
                    <span>2023</span>
                    <span>2025</span>
                    <span className="font-semibold text-[--emerald]">Today ●</span>
                  </div>
                </div>
              </motion.div>

              {/* View Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="inline-flex items-center gap-1.5 p-1 rounded-full border border-[--hairline] bg-[--bento-bg-solid]">
                  {[
                    { id: 'dossier' as const, label: 'Deep-Dive Dossier' },
                    { id: 'all' as const, label: `All ${experiences.length} Roles Overview` },
                  ].map(tab => {
                    const on = viewMode === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setViewMode(tab.id)}
                        className="relative isolate px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                        style={{ color: on ? 'var(--pill-active-fg)' : 'var(--text-muted)' }}
                      >
                        {on && (
                          <motion.span
                            layoutId="exp-view-mode-pill"
                            className="absolute inset-0 rounded-full z-0"
                            style={{
                              background: 'var(--pill-active-bg)',
                              boxShadow: 'var(--pill-active-sh)',
                            }}
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    )
                  })}
                </div>
                <span className="text-xs font-mono text-[--text-dim]">
                  {experiences[safeActive]?.company} · {experiences[safeActive]?.period}
                </span>
              </div>

              {/* Conditional Content: Deep-Dive Dossier OR Full 6-Role Grid */}
              <AnimatePresence mode="wait">
                {viewMode === 'dossier' ? (
                  <motion.div
                    key="dossier-view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: ATELIER_EASE }}
                    className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch"
                  >
                    <div className="xl:col-span-4 space-y-2.5" role="tablist" aria-label="Career roles">
                      {experiences.map((e, i) => {
                        const on = safeActive === i
                        const pal = TRACK_PALETTES[i % TRACK_PALETTES.length]
                        const isPresent = /present|now|today/i.test(e.period)
                        return (
                          <motion.button
                            key={`${e.id}-${i}`}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.985 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                            role="tab"
                            aria-selected={on}
                            type="button"
                            onClick={() => setActive(i)}
                            className="relative w-full text-left p-4 rounded-2xl transition-all duration-200 cursor-pointer flex items-start gap-3 overflow-hidden"
                            style={{
                              background: on
                                ? `linear-gradient(135deg, color-mix(in srgb, ${pal.accent} 16%, var(--bento-bg-solid)), var(--bento-bg-solid))`
                                : 'color-mix(in srgb, var(--bento-bg-solid) 68%, transparent)',
                              border: on ? `1px solid ${pal.accent}` : '1px solid var(--hairline)',
                              boxShadow: on ? `0 10px 26px -10px ${pal.accent}` : 'none',
                            }}
                          >
                            <span
                              className="mt-0.5 w-7 h-7 rounded-lg grid place-items-center text-[11px] font-mono font-bold flex-shrink-0"
                              style={{
                                background: on ? pal.gradient : 'var(--card)',
                                color: on ? '#ffffff' : 'var(--text-dim)',
                              }}
                            >
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-[14.5px] font-bold text-[--text] leading-snug truncate">
                                  {e.role}
                                </div>
                                {isPresent && (
                                  <span
                                    className="px-2 py-[1px] rounded-full text-[9.5px] font-mono font-bold uppercase tracking-wider flex-shrink-0"
                                    style={{
                                      background: 'rgba(52, 211, 153, 0.14)',
                                      border: '1px solid rgba(52, 211, 153, 0.36)',
                                      color: '#34d399',
                                    }}
                                  >
                                    Present
                                  </span>
                                )}
                              </div>
                              <div className="text-[13px] font-semibold mt-0.5 truncate" style={{ color: pal.accent }}>
                                @ {e.company}
                              </div>
                              <div className="flex items-center justify-between gap-2 mt-1.5">
                                <span className="text-[11px] font-mono text-[--text-dim]">
                                  {e.period}
                                </span>
                                {e.impactMetric && (
                                  <span
                                    className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full truncate max-w-[130px]"
                                    style={{
                                      background: `color-mix(in srgb, ${pal.accent} 14%, transparent)`,
                                      color: pal.accent,
                                    }}
                                  >
                                    {e.impactMetric}
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.button>
                        )
                      })}
                    </div>

                    <div className="xl:col-span-8">
                      <AnimatePresence mode="wait">
                        <DetailPanel
                          key={safeActive}
                          exp={experiences[safeActive]}
                          palette={activePalette}
                        />
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="all-roles-view"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: ATELIER_EASE }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {experiences.map((e, i) => {
                      const pal = TRACK_PALETTES[i % TRACK_PALETTES.length]
                      return (
                        <motion.div
                          key={`${e.id}-${i}`}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.36, delay: i * 0.05 }}
                          whileHover={{ y: -4 }}
                          className="bento-card h-full"
                        >
                          <div className="bento-card-inner p-6 flex flex-col justify-between h-full relative overflow-hidden">
                            <span
                              className="absolute top-0 inset-x-0 h-[3px]"
                              style={{ background: pal.gradient }}
                              aria-hidden="true"
                            />
                            <div className="relative z-10">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase"
                                    style={{
                                      background: `color-mix(in srgb, ${pal.accent} 16%, transparent)`,
                                      color: pal.accent,
                                    }}
                                  >
                                    {e.type}
                                  </span>
                                  {/present|now|today/i.test(e.period) && (
                                    <span
                                      className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold uppercase tracking-wider"
                                      style={{
                                        background: 'rgba(52, 211, 153, 0.14)',
                                        border: '1px solid rgba(52, 211, 153, 0.36)',
                                        color: '#34d399',
                                      }}
                                    >
                                      Present
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-mono text-[--text-dim]">{e.period}</span>
                              </div>
                              <h4 className="text-lg font-bold text-[--text]">{e.role}</h4>
                              <div className="text-[14px] font-semibold mt-0.5 mb-3" style={{ color: pal.accent }}>
                                @ {e.company} {e.location ? `· ${e.location}` : ''}
                              </div>
                              <p className="text-[13.5px] leading-relaxed text-[--text-muted] mb-4">
                                {e.description}
                              </p>
                              <ul className="space-y-1.5 mb-4">
                                {e.highlights.slice(0, 2).map((h, hIdx) => (
                                  <li key={hIdx} className="text-[12.5px] leading-snug flex items-start gap-2">
                                    <span style={{ color: pal.accent }} className="font-bold">▸</span>
                                    <HighlightText text={h} />
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="relative z-10 pt-3 border-t border-[--hairline] flex items-center justify-between gap-2">
                              <div className="flex flex-wrap gap-1">
                                {e.stack.slice(0, 4).map(t => (
                                  <span key={t} className="skill-pill text-[10.5px] px-2 py-0.5">{t}</span>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSelect(i)}
                                className="text-xs font-mono font-bold cursor-pointer flex-shrink-0 hover:underline"
                                style={{ color: pal.accent }}
                              >
                                Full Dossier →
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
