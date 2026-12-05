'use client'
import { useState, useEffect, useRef, memo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { useCountUp } from '@/hooks/useCountUp'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import type { SkillProficiency, SkillCategory } from '@/data/defaultDb'
import { ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const SkillSphere3D = dynamic(() => import('./SkillSphere3D'), {
  loading: () => <div className="h-[390px] rounded-2xl border border-[--hairline] bg-[--bento-bg-solid] animate-pulse" aria-hidden="true" />,
})

const SKILL_BAR_GRADIENTS = [
  { bar: 'linear-gradient(90deg, #6366f1, #c084fc)', text: '#818cf8' },
  { bar: 'linear-gradient(90deg, #06b6d4, #38bdf8)', text: '#22d3ee' },
  { bar: 'linear-gradient(90deg, #a855f7, #f472b6)', text: '#c084fc' },
  { bar: 'linear-gradient(90deg, #10b981, #2dd4bf)', text: '#34d399' },
  { bar: 'linear-gradient(90deg, #f59e0b, #fb7185)', text: '#fbbf24' },
  { bar: 'linear-gradient(90deg, #ec4899, #818cf8)', text: '#f472b6' },
]

const CAT_GRADIENTS = [
  { color: '#818cf8', strip: 'linear-gradient(90deg, #6366f1, #a855f7)' },
  { color: '#22d3ee', strip: 'linear-gradient(90deg, #06b6d4, #38bdf8)' },
  { color: '#c084fc', strip: 'linear-gradient(90deg, #a855f7, #f472b6)' },
  { color: '#34d399', strip: 'linear-gradient(90deg, #10b981, #2dd4bf)' },
  { color: '#f472b6', strip: 'linear-gradient(90deg, #ec4899, #fb923c)' },
  { color: '#fbbf24', strip: 'linear-gradient(90deg, #f59e0b, #22d3ee)' },
]

const SkillBar = memo(function SkillBar({
  skill, animated, index,
}: { skill: SkillProficiency; animated: boolean; index: number }) {
  const count = useCountUp(skill.level, animated, 1100)
  const tone = SKILL_BAR_GRADIENTS[index % SKILL_BAR_GRADIENTS.length]

  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-[14px] font-semibold text-[--text]">
          {skill.name}
        </span>
        <span
          className="text-[13px] font-mono font-bold tabular-nums"
          style={{ color: tone.text }}
        >
          {count}%
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={skill.level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${skill.name} proficiency`}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: tone.bar,
            boxShadow: `0 0 12px ${tone.text}`,
          }}
          initial={{ width: 0 }}
          animate={{ width: animated ? `${skill.level}%` : '0%' }}
          transition={{
            duration: 1.05,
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
  const on = active === index
  const dimmed = active !== null && !on
  const theme = CAT_GRADIENTS[index % CAT_GRADIENTS.length]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.42, delay: index * 0.05, ease: ATELIER_EASE }}
      onClick={() => onToggleLock(index)}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={onLeave}
      className="bento-card cursor-pointer transition-opacity duration-200 h-full"
      style={{ opacity: dimmed ? 0.48 : 1 }}
    >
      <div className="bento-card-inner p-5 flex flex-col justify-between h-full relative overflow-hidden">
        <span
          className="absolute top-0 inset-x-0 h-[2.5px]"
          style={{ background: theme.strip }}
          aria-hidden="true"
        />
        <span
          className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-opacity duration-300"
          style={{ background: theme.color, opacity: on ? 0.34 : 0.14 }}
          aria-hidden="true"
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3.5">
            <h3
              className="text-[16px] font-bold tracking-tight flex items-center gap-2"
              style={{ color: on ? theme.color : 'var(--text)' }}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: theme.color, boxShadow: `0 0 8px ${theme.color}` }}
              />
              {cat.title}
            </h3>
            <span
              className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold"
              style={{
                background: `color-mix(in srgb, ${theme.color} 15%, transparent)`,
                color: theme.color,
                border: `1px solid color-mix(in srgb, ${theme.color} 35%, transparent)`,
              }}
            >
              {locked && on ? 'LOCKED' : String(cat.skills.length).padStart(2, '0')}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {cat.skills.map(skill => (
              <motion.span
                key={skill}
                whileHover={{ y: -2, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                className="skill-pill text-[11.5px] px-2.5 py-0.5"
                style={{
                  color: on ? 'var(--text)' : 'var(--text-muted)',
                  borderColor: on ? theme.color : 'var(--hairline)',
                }}
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
})

export default function Skills() {
  const barsRef = useRef<HTMLDivElement>(null)
  const { db } = usePortfolioData()
  const [animated, setAnimated] = useState(false)
  const [hoveredCat, setHoveredCat] = useState<number | null>(null)
  const [lockedCat, setLockedCat] = useState<number | null>(null)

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
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimated(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="skills" className="section">
      <div className="container-x">
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="05"
              title="Tech"
              emphasis="Toolbox"
              standfirst="Core engineering proficiencies, interactive 3D capability sphere, and the production stack I reach for every day."
            />

            <div className="space-y-4 min-w-0">
              {/* Top Row: Core Proficiencies + Interactive 3D Skill Cloud */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
                <motion.div
                  ref={barsRef}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.48, ease: ATELIER_EASE }}
                  className="xl:col-span-5 bento-card"
                >
                  <div className="bento-card-inner p-6 flex flex-col justify-between h-full relative overflow-hidden">
                    <span
                      className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-25"
                      style={{ background: 'radial-gradient(circle, #34d399, #22d3ee, transparent 70%)' }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10">
                      <p className="bento-kicker">PROFICIENCIES</p>
                      <h3 className="text-lg font-bold tracking-tight text-[--text] mt-1 mb-5">
                        Core architecture mastery
                      </h3>
                      <div className="space-y-4">
                        {db.proficiencies.map((s, idx) => (
                          <SkillBar key={s.name} skill={s} animated={animated} index={idx} />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.48, delay: 0.08, ease: ATELIER_EASE }}
                  className="xl:col-span-7"
                >
                  <SkillSphere3D activeCategory={activeCat} />
                </motion.div>
              </div>

              {/* Bottom Row: 6 Colorful Stack Categories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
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
        </div>
      </div>
    </section>
  )
}
