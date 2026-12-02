'use client'
import { useState, memo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import type { ExperienceItem } from '@/data/defaultDb'
import { safeCssColor, safeHref } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D, ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const DetailPanel = memo(function DetailPanel({ exp }: { exp: ExperienceItem }) {
  const tone = safeCssColor(exp.tone, 'var(--accent)')
  return (
    <motion.article
      key={exp.id}
      initial={{ opacity: 0, y: 16, rotateX: 6, rotateY: -3 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
      exit={{ opacity: 0, y: -14, rotateX: -6, rotateY: 3 }}
      transition={{ duration: 0.36, ease: ATELIER_EASE }}
      style={{ transformPerspective: 1100 }}
    >
      <SpatialCard3D
        intensity={4.5}
        lift={-3}
        className="glass-card spotlight atelier-reticle p-6 md:p-8 h-full"
        style={{
          borderColor: `color-mix(in srgb, ${tone} 42%, var(--border))`,
        }}
      >
        <div
          className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-6 relative z-10"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="min-w-0">
            <h3
              className="text-2xl md:text-3xl font-bold leading-tight tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
            >
              {exp.role}
            </h3>
            <div className="flex items-center gap-2 mt-2 font-mono font-bold text-[15.5px] sm:text-[16.5px]">
              <span style={{ color: tone }}>@</span>
              {exp.companyUrl ? (
                <a
                  href={safeHref(exp.companyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-serif text-[1.28em] font-normal hover:underline underline-offset-4 transition-colors"
                  style={{ color: tone }}
                >
                  {exp.company}
                </a>
              ) : (
                <span className="editorial-serif text-[1.28em] font-normal" style={{ color: tone }}>
                  {exp.company}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <span
              className="px-3 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-[0.1em]"
              style={{
                background: `color-mix(in srgb, ${tone} 15%, transparent)`,
                color: tone,
                border: `1px solid color-mix(in srgb, ${tone} 40%, transparent)`,
              }}
            >
              {exp.type}
            </span>
            <span className="text-[12.5px] font-mono font-bold text-[--text-dim]">{exp.period}</span>
          </div>
        </div>

        <p className="text-[16.5px] sm:text-[17.5px] font-semibold leading-relaxed text-[--text-muted] mb-8 relative z-10">
          {exp.description}
        </p>

        <h4 className="text-[12.5px] font-mono font-extrabold uppercase tracking-[0.18em] mb-4 flex items-center gap-2 relative z-10" style={{ color: tone }}>
          <span className="w-1.5 h-3 rounded-full" style={{ background: tone }} aria-hidden="true" />
          Engineering Impact
        </h4>
        <ul className="space-y-3 mb-8 relative z-10">
          {exp.highlights.map((h, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.32, delay: i * 0.05, ease: ATELIER_EASE }}
              className="flex items-start gap-3.5 p-3 rounded-xl border border-[--border]"
              style={{ background: 'var(--bg-2)' }}
            >
              <span
                className="mt-[2px] flex-shrink-0 w-6 h-6 rounded-md grid place-items-center text-[11.5px] font-mono font-extrabold"
                style={{
                  background: `color-mix(in srgb, ${tone} 16%, transparent)`,
                  color: tone,
                  border: `1px solid color-mix(in srgb, ${tone} 38%, transparent)`,
                }}
                aria-hidden="true"
              >
                0{i + 1}
              </span>
              <span className="text-[15.5px] sm:text-[16.5px] font-semibold leading-relaxed text-[--text-muted]">{h}</span>
            </motion.li>
          ))}
        </ul>

        <h4 className="text-[11.5px] font-mono font-bold uppercase tracking-[0.18em] mb-3 flex items-center gap-2 relative z-10" style={{ color: tone }}>
          <span className="w-1.5 h-3 rounded-full" style={{ background: tone }} aria-hidden="true" />
          Core Stack
        </h4>
        <div className="flex flex-wrap gap-2 relative z-10">
          {exp.stack.map((tech) => (
            <motion.span
              key={tech}
              whileHover={{ y: -2, scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              className="px-3 py-1.5 text-[12px] sm:text-[12.5px] font-mono font-bold cursor-default"
              style={{
                borderRadius: 'var(--r-xs)',
                background: 'var(--bg-2)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            >
              {tech}
            </motion.span>
          ))}
        </div>
      </SpatialCard3D>
    </motion.article>
  )
})

export default function Experience() {
  const { db } = usePortfolioData()
  const experiences = db.experiences
  const [active, setActive] = useState(0)

  const safeActive = active < experiences.length ? active : 0

  const handleSelect = useCallback((i: number) => {
    setActive(i)
  }, [])

  if (!experiences.length) return null

  return (
    <section id="experience" className="section">
      <div className="container-x">
        <SectionHeader
          index="03"
          title="Career"
          emphasis="Dossier"
          standfirst="Architectural ownership, production AI platforms, and end-to-end engineering leadership across startups and enterprise teams."
        />

        <div className="grid lg:grid-cols-5 gap-8">
          <MotionReveal3D direction="left" className="lg:col-span-2">
            <div className="relative space-y-2" role="tablist" aria-label="Roles">
              {experiences.map((e, i) => {
                const on = safeActive === i
                const itemTone = safeCssColor(e.tone, 'var(--accent)')
                return (
                  <motion.button
                    key={`${e.id}-${i}`}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    role="tab"
                    aria-selected={on}
                    onClick={() => handleSelect(i)}
                    className="w-full text-left p-4 relative group rounded-[var(--r-md)] transition-colors duration-200 cursor-pointer flex items-start gap-3.5"
                    style={{
                      background: on ? 'var(--card)' : 'transparent',
                      border: on ? `1.5px solid ${itemTone}` : '1.5px solid var(--border)',
                      boxShadow: on ? 'var(--sh-2)' : 'none',
                    }}
                  >
                    {on && (
                      <motion.span
                        layoutId="exp-active-rail"
                        aria-hidden="true"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full"
                        style={{ background: itemTone }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      />
                    )}
                    <span
                      className="mt-0.5 w-7 h-7 rounded-md grid place-items-center text-[11px] font-mono font-bold flex-shrink-0 transition-colors"
                      style={{
                        background: on ? itemTone : 'var(--bg-2)',
                        color: on ? 'var(--on-accent)' : 'var(--text-dim)',
                        border: on ? 'none' : '1px solid var(--border)',
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <span
                        className="block text-[15.5px] font-bold leading-snug"
                        style={{ color: 'var(--text)', fontFamily: 'var(--font-display)' }}
                      >
                        {e.role}
                      </span>
                      <span
                        className="block text-[13.5px] font-semibold mt-0.5"
                        style={{ color: on ? itemTone : 'var(--text-muted)' }}
                      >
                        @ {e.company}
                      </span>
                      <span
                        className="block text-[11.5px] font-mono font-bold mt-1"
                        style={{ color: on ? itemTone : 'var(--text-dim)' }}
                      >
                        {e.period}
                      </span>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </MotionReveal3D>

          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <DetailPanel key={safeActive} exp={experiences[safeActive]} />
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
