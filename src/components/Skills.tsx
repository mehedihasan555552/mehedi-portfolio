'use client'
import { useState, useEffect, useRef, memo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { useCountUp } from '@/hooks/useCountUp'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import type { SkillProficiency, SkillCategory } from '@/data/defaultDb'
import { SpatialCard3D, MotionReveal3D, ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const SkillSphere3D = dynamic(() => import('./SkillSphere3D'), {
  loading: () => <div className="h-[420px] glass-card animate-pulse" aria-hidden="true" />,
})

const SkillBar = memo(function SkillBar({
  skill, animated,
}: { skill: SkillProficiency; animated: boolean }) {
  const count = useCountUp(skill.level, animated, 1100)

  return (
    <div>
      <div className="flex justify-between items-baseline mb-2">
        <span className="text-[15.5px] sm:text-[16.5px] font-extrabold" style={{ color: 'var(--text)' }}>
          {skill.name}
        </span>
        <span
          className="text-[14.5px] sm:text-[15.5px] font-mono font-extrabold tabular-nums"
          style={{ color: 'var(--accent)' }}
        >
          {count}%
        </span>
      </div>

      <div
        className="progress-track overflow-hidden"
        role="progressbar"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${skill.name} proficiency`}
      >
        <motion.div
          className="progress-fill h-full rounded-[4px]"
          initial={{ width: 0 }}
          animate={{ width: animated ? `${skill.level}%` : '0%' }}
          transition={{
            duration: 1.0,
            delay: (skill.delay || 0) / 1000,
            ease: ATELIER_EASE,
          }}
        />
      </div>
    </div>
  )
})

const CategoryCard = memo(function CategoryCard({
  cat, index, active, locked, onHover, onLeave, onToggleLock,
}: {
  cat: SkillCategory
  index: number
  active: number | null
  locked: boolean
  onHover: (i: number) => void
  onLeave: () => void
  onToggleLock: (i: number) => void
}) {
  const on     = active === index
  const dimmed = active !== null && !on

  return (
    <SpatialCard3D
      reveal
      revealDelay={index * 0.05}
      intensity={6}
      lift={-4}
      onClick={() => onToggleLock(index)}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={onLeave}
      className="glass-card p-5 cursor-pointer transition-opacity duration-200"
      style={{
        borderColor: on ? cat.tone : 'var(--border)',
        opacity:     dimmed ? 0.50 : 1,
      }}
    >
      <div className="flex items-center justify-between mb-4 relative z-10">
        <h3
          className="text-[17px] sm:text-[18px] font-bold tracking-[-0.015em]"
          style={{ fontFamily: 'var(--font-display)', color: on ? cat.tone : 'var(--text)' }}
        >
          {cat.title}
        </h3>
        <span
          className="px-2 py-0.5 rounded text-[11px] font-mono font-bold border border-[--border]"
          style={{ background: 'var(--bg-2)', color: on ? cat.tone : 'var(--text-dim)' }}
        >
          {locked && on ? 'LOCKED' : String(cat.skills.length).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 relative z-10">
        {cat.skills.map((skill) => (
          <span
            key={skill}
            className="inline-block px-2.5 py-1 text-[12px] sm:text-[12.5px] font-mono font-bold"
            style={{
              borderRadius: 'var(--r-xs)',
              background: 'var(--bg-2)',
              color:      on ? cat.tone : 'var(--text-muted)',
              border:     '1px solid var(--border)',
            }}
          >
            {skill}
          </span>
        ))}
      </div>
    </SpatialCard3D>
  )
})

export default function Skills() {
  const barsRef = useRef<HTMLDivElement>(null)
  const { db }  = usePortfolioData()
  const [animated, setAnimated]     = useState(false)
  const [hoveredCat, setHoveredCat] = useState<number | null>(null)
  const [lockedCat, setLockedCat]   = useState<number | null>(null)

  const activeCat = lockedCat !== null ? lockedCat : hoveredCat

  const handleHover = useCallback((i: number) => setHoveredCat(i), [])
  const handleLeave = useCallback(() => setHoveredCat(null), [])
  const handleToggleLock = useCallback((i: number) => {
    setLockedCat(prev => (prev === i ? null : i))
  }, [])

  useEffect(() => {
    const el = barsRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimated(true); obs.disconnect() } },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="skills" className="section">
      <div className="container-x">
        <SectionHeader
          index="04"
          title="System Design &"
          emphasis="3D Tech Matrix"
          standfirst="Explore an interactive 3D capability sphere spanning Distributed System Design, Agentic AI, Hybrid RAG, and high-throughput Python infrastructure."
        />

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 mb-16 items-stretch">
          <MotionReveal3D direction="left" className="lg:col-span-5 flex flex-col justify-between">
            <div ref={barsRef} className="w-full">
              <SpatialCard3D intensity={4} lift={-2} className="glass-card p-6 atelier-reticle">
                <h3 className="flex items-center gap-2.5 text-[12px] font-mono font-bold uppercase tracking-[0.18em] mb-6 text-[--text-muted] relative z-10">
                  <span className="w-1 h-4 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                  Core Proficiencies
                </h3>
                <div className="space-y-5 relative z-10">
                  {db.proficiencies.map(s => (
                    <SkillBar key={s.name} skill={s} animated={animated} />
                  ))}
                </div>
              </SpatialCard3D>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {db.specializations.slice(0, 4).map((s, idx) => (
                <SpatialCard3D
                  key={s.title}
                  reveal
                  revealDelay={idx * 0.05}
                  intensity={7}
                  lift={-3}
                  className="glass-card p-3.5 cursor-default"
                >
                  <div className="text-[13.5px] font-bold leading-snug text-[--text] relative z-10">{s.title}</div>
                  <div className="text-[11px] font-mono text-[--text-dim] mt-1 relative z-10">{s.desc}</div>
                </SpatialCard3D>
              ))}
            </div>
          </MotionReveal3D>

          <MotionReveal3D direction="right" delay={0.08} className="lg:col-span-7 flex flex-col gap-5">
            <SkillSphere3D activeCategory={activeCat} />

            <div className="grid sm:grid-cols-2 gap-3.5">
              {db.specializations.slice(4, 6).map((s, idx) => (
                <SpatialCard3D
                  key={s.title}
                  reveal
                  revealDelay={idx * 0.06}
                  intensity={7}
                  lift={-3}
                  className="glass-card p-4 group cursor-default"
                >
                  <div className="flex items-start gap-2.5 relative z-10">
                    <span
                      className="mt-[7px] w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[14.5px] sm:text-[15.5px] font-bold leading-snug">
                        {s.title}
                      </div>
                      <div className="text-[12.5px] text-[--text-dim] mt-1 leading-snug">
                        {s.desc}
                      </div>
                    </div>
                  </div>
                </SpatialCard3D>
              ))}
            </div>
          </MotionReveal3D>
        </div>

        <div>
          <MotionReveal3D className="mb-6">
            <h3 className="flex flex-wrap items-center gap-2.5 text-[12px] font-mono font-bold uppercase tracking-[0.18em] text-[--text-muted]">
              <span className="w-1 h-4 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
              Full Tech Stack
              <span className="normal-case tracking-normal font-normal text-[--text-dim] text-[12px]">
                — hover or click any category to spotlight nodes in the 3D sphere
              </span>
            </h3>
          </MotionReveal3D>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {db.skillCategories.map((cat, i) => (
              <CategoryCard
                key={cat.title}
                cat={cat}
                index={i}
                active={activeCat}
                locked={lockedCat === i}
                onHover={handleHover}
                onLeave={handleLeave}
                onToggleLock={handleToggleLock}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
