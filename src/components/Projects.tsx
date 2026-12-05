'use client'
import { useState, useEffect, memo, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import type { ProjectItem } from '@/data/defaultDb'
import { safeHref, safeImageSrc } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const FILTERS = ['All', 'Agentic AI', 'RAG & LLM', 'System Design', 'AI/ML', 'Full-Stack', 'Backend']

const CATEGORY_THEME: Record<string, { color: string; gradient: string }> = {
  'Agentic AI':    { color: '#c084fc', gradient: 'linear-gradient(135deg, #6366f1, #c084fc)' },
  'RAG & LLM':     { color: '#22d3ee', gradient: 'linear-gradient(135deg, #06b6d4, #38bdf8)' },
  'System Design': { color: '#818cf8', gradient: 'linear-gradient(135deg, #4f46e5, #818cf8)' },
  'AI/ML':         { color: '#f472b6', gradient: 'linear-gradient(135deg, #ec4899, #fb7185)' },
  'Full-Stack':    { color: '#fbbf24', gradient: 'linear-gradient(135deg, #f59e0b, #fb923c)' },
  'Backend':       { color: '#34d399', gradient: 'linear-gradient(135deg, #10b981, #2dd4bf)' },
}

const FLAGSHIP_STYLES = [
  { color: '#818cf8', gradient: 'linear-gradient(135deg, #6366f1, #a855f7)' },
  { color: '#22d3ee', gradient: 'linear-gradient(135deg, #0284c7, #22d3ee)' },
  { color: '#34d399', gradient: 'linear-gradient(135deg, #059669, #34d399)' },
]

const GitHubIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
)

const ExternalIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
)

const ProjectCard = memo(function ProjectCard({
  project,
  index = 0,
  onQuickView,
}: {
  project: ProjectItem
  index?: number
  onQuickView: (p: ProjectItem) => void
}) {
  const theme = CATEGORY_THEME[project.category] || CATEGORY_THEME['System Design']
  const hasLiveDemo = Boolean(project.live && project.live !== '#')

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.045, 0.22), ease: ATELIER_EASE }}
      className="h-full"
    >
      <div className="bento-card group h-full">
        <div className="bento-card-inner flex flex-col h-full relative overflow-hidden">
          <span
            className="absolute top-0 inset-x-0 h-[2.5px] z-20"
            style={{ background: theme.gradient }}
            aria-hidden="true"
          />

          <Link
            href={`/projects/${project.id}`}
            className="absolute inset-0 z-0 focus-visible:outline-none"
            aria-label={`View details for ${project.title}`}
          />

          <div className="relative h-44 overflow-hidden flex-shrink-0 pointer-events-none">
            <Image
              src={safeImageSrc(project.image, 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80')}
              alt={`${project.title} — ${project.tagline}`}
              fill
              loading="lazy"
              unoptimized={!project.image?.includes('images.unsplash.com')}
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width:768px) 100vw,(max-width:1536px) 50vw,33vw"
            />
            <span
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(9, 11, 24, 0.90), rgba(9, 11, 24, 0.22) 55%, transparent)' }}
              aria-hidden="true"
            />
            <span
              className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider backdrop-blur-md"
              style={{
                background: 'rgba(10, 12, 28, 0.85)',
                border: `1px solid ${theme.color}`,
                color: theme.color,
              }}
            >
              {project.category}
            </span>
            <span className="card-year-badge absolute top-3 right-3 px-2.5 py-0.5 text-[10.5px] font-mono">
              {project.year}
            </span>
          </div>

          <div className="p-5 flex flex-col flex-1 relative z-10 pointer-events-none">
            <h3 className="text-[18px] font-bold leading-snug tracking-[-0.015em] text-[--text] group-hover:text-[--brand] transition-colors">
              {project.title}
            </h3>
            <p className="text-[13px] font-semibold mt-1 mb-2.5" style={{ color: theme.color }}>
              {project.tagline}
            </p>
            <p className="text-[13.5px] leading-relaxed text-[--text-muted] line-clamp-2 mb-4">
              {project.description}
            </p>

            {project.stats?.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {project.stats.slice(0, 2).map(s => (
                  <div
                    key={s.label}
                    className="text-center py-2 px-2 rounded-xl border border-[--hairline]"
                    style={{
                      background: `linear-gradient(155deg, color-mix(in srgb, ${theme.color} 10%, var(--card)), color-mix(in srgb, var(--card) 55%, transparent))`,
                    }}
                  >
                    <div className="text-[14.5px] font-mono font-extrabold" style={{ color: theme.color }}>
                      {s.value}
                    </div>
                    <div className="text-[10px] text-[--text-dim] mt-0.5 truncate uppercase tracking-wider font-mono">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mb-4">
              {project.tech.slice(0, 4).map(t => (
                <span key={t} className="skill-pill text-[11px] px-2.5 py-0.5">
                  {t}
                </span>
              ))}
              {project.tech.length > 4 && (
                <span className="skill-pill text-[11px] px-2.5 py-0.5 text-[--text-dim]">
                  +{project.tech.length - 4}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3.5 mt-auto border-t border-[--hairline] pointer-events-auto relative z-10">
              <Link
                href={`/projects/${project.id}`}
                className="btn btn-primary text-xs flex-1 py-2"
              >
                Case Study →
              </Link>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={e => { e.stopPropagation(); onQuickView(project) }}
                className="px-3 h-9 rounded-full border border-[--hairline-strong] text-[11px] font-mono font-semibold text-[--text-muted] hover:text-[--text] hover:bg-[--accent-soft] transition-colors cursor-pointer"
              >
                Specs
              </motion.button>

              <motion.a
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                href={safeHref(project.github)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                onClick={e => e.stopPropagation()}
                className="w-9 h-9 rounded-full border border-[--hairline] grid place-items-center text-[--text-muted] hover:text-[--text] hover:border-[--border-hi] hover:bg-[--accent-soft] transition-colors"
              >
                <GitHubIcon />
              </motion.a>

              {hasLiveDemo && (
                <motion.a
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  href={safeHref(project.live)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} live demo`}
                  onClick={e => e.stopPropagation()}
                  className="w-9 h-9 rounded-full border border-[--hairline] grid place-items-center text-[--text-muted] hover:text-[--text] hover:border-[--border-hi] hover:bg-[--accent-soft] transition-colors"
                >
                  <ExternalIcon />
                </motion.a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
})

export default function Projects() {
  const { db } = usePortfolioData()
  const projects = db.projects
  const [filter, setFilter] = useState('All')
  const [quickProject, setQuickProject] = useState<ProjectItem | null>(null)

  useEffect(() => {
    if (!quickProject) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickProject(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quickProject])

  const handleFilter = useCallback((f: string) => {
    setFilter(f)
  }, [])

  const filtered = filter === 'All'
    ? projects
    : projects.filter(p => p.category === filter)

  const flagships = projects.slice(0, 3)

  return (
    <section id="projects" className="section">
      <div className="container-x">
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="04"
              title="Featured"
              emphasis="Projects"
              standfirst="Production case studies spanning multi-agent orchestration, hybrid RAG retrieval, LLM gateways, and full-stack AI systems."
            />

            <div className="space-y-4 min-w-0">
              {/* Vibrant 3-Up Flagship Spotlight Card */}
              {flagships.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, ease: ATELIER_EASE }}
                  className="bento-card"
                >
                  <div className="bento-card-inner p-6 sm:p-7 relative overflow-hidden">
                    <div className="flex items-start justify-between gap-4 mb-5 relative z-10">
                      <div>
                        <p className="bento-kicker">FLAGSHIP AI SYSTEMS</p>
                        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[--text] mt-1">
                          {projects.length} production systems, {flagships.length} flagship AI architectures
                        </h3>
                      </div>
                      <a
                        href={safeHref(db.profile.github)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open GitHub repositories"
                        className="bento-arrow-btn"
                      >
                        ↗
                      </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 relative z-10">
                      {flagships.map((p, idx) => {
                        const style = FLAGSHIP_STYLES[idx % FLAGSHIP_STYLES.length]
                        const initial = p.title.trim().charAt(0).toUpperCase()
                        return (
                          <motion.div
                            key={p.id}
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.42, delay: idx * 0.08, ease: ATELIER_EASE }}
                            whileHover={{ y: -4, scale: 1.01 }}
                          >
                            <Link
                              href={`/projects/${p.id}`}
                              className="bento-subcard group p-5 flex flex-col justify-between min-h-[178px] h-full"
                            >
                              <span
                                className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-35 blur-2xl pointer-events-none transition-opacity duration-300 group-hover:opacity-60"
                                style={{ background: style.gradient }}
                                aria-hidden="true"
                              />
                              <div className="relative z-10">
                                <div className="flex items-center justify-between mb-4">
                                  <span
                                    className="w-10 h-10 rounded-xl grid place-items-center text-sm font-extrabold text-white shadow-md"
                                    style={{ background: style.gradient, boxShadow: `0 8px 20px -6px ${style.color}` }}
                                  >
                                    {initial}
                                  </span>
                                  <span
                                    className="text-[11.5px] font-mono font-bold px-2.5 py-0.5 rounded-full"
                                    style={{
                                      background: `color-mix(in srgb, ${style.color} 16%, transparent)`,
                                      color: style.color,
                                      border: `1px solid color-mix(in srgb, ${style.color} 38%, transparent)`,
                                    }}
                                  >
                                    {p.stats?.[0]?.value || p.year}
                                  </span>
                                </div>
                                <div className="text-[16px] font-bold text-[--text] group-hover:text-[--brand] transition-colors leading-snug">
                                  {p.title}
                                </div>
                                <p className="text-[12.5px] leading-relaxed text-[--text-muted] line-clamp-2 mt-1.5">
                                  {p.description}
                                </p>
                              </div>
                            </Link>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Colorful Aurora Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter projects by category">
                  {FILTERS.map(f => {
                    const on = filter === f
                    const count = f === 'All' ? projects.length : projects.filter(p => p.category === f).length
                    return (
                      <motion.button
                        key={f}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        role="tab"
                        aria-selected={on}
                        onClick={() => handleFilter(f)}
                        className="relative isolate px-4 py-1.5 text-[12.5px] font-semibold rounded-full transition-colors duration-200 cursor-pointer"
                        style={{ color: on ? 'var(--pill-active-fg)' : 'var(--text-muted)' }}
                      >
                        {on && (
                          <motion.span
                            layoutId="proj-filter-pill"
                            className="absolute inset-0 rounded-full z-0"
                            style={{
                              background: 'var(--pill-active-bg)',
                              boxShadow: 'var(--pill-active-sh)',
                            }}
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          />
                        )}
                        {!on && (
                          <span
                            className="absolute inset-0 rounded-full z-0 border border-[--hairline]"
                            style={{ background: 'var(--bento-bg-solid)' }}
                          />
                        )}
                        <span className="relative z-10">
                          {f} <span className="opacity-75 ml-0.5">({count})</span>
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              {/* Full Filterable Bento Grid */}
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {filtered.map((p, idx) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      index={idx}
                      onQuickView={setQuickProject}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Specs Quick-View Modal */}
      <AnimatePresence>
        {quickProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickProject(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={`${quickProject.title} technical specifications`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={e => e.stopPropagation()}
              className="bento-card max-w-2xl w-full"
            >
              <div className="bento-card-inner p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 mb-4 relative z-10">
                  <div>
                    <p className="bento-kicker mb-1.5">{quickProject.category} · {quickProject.year}</p>
                    <h3 className="text-2xl sm:text-3xl font-bold text-[--text]">
                      {quickProject.title}
                    </h3>
                    <p className="text-[15px] mt-1 font-semibold gradient-text">
                      {quickProject.tagline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickProject(null)}
                    className="w-9 h-9 rounded-full border border-[--hairline-strong] grid place-items-center text-sm font-mono cursor-pointer text-[--text-muted] hover:text-[--text]"
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <p className="text-[14.5px] text-[--text-muted] leading-relaxed mb-5 relative z-10">
                  {quickProject.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5 relative z-10">
                  {quickProject.stats.map(s => (
                    <div
                      key={s.label}
                      className="p-3 rounded-xl text-center border border-[--hairline]"
                      style={{ background: 'color-mix(in srgb, var(--card) 60%, transparent)' }}
                    >
                      <div className="text-lg font-mono font-extrabold gradient-text">
                        {s.value}
                      </div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[--text-dim]">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>

                <ul className="space-y-2 mb-6 relative z-10">
                  {quickProject.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[14px] text-[--text-muted]">
                      <span className="text-[--cyber] font-mono font-bold">✓</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[--hairline] relative z-10">
                  <Link
                    href={`/projects/${quickProject.id}`}
                    onClick={() => setQuickProject(null)}
                    className="btn btn-primary text-xs py-2.5 px-5"
                  >
                    Open Full Case Study →
                  </Link>
                  <a
                    href={safeHref(quickProject.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost text-xs py-2.5 px-4"
                  >
                    <GitHubIcon /> GitHub Repository
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
