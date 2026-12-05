'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import SectionHeader from './SectionHeader'
import swpuCampus from '../../images/swpu.png'

const EASE = [0.16, 1, 0.3, 1] as const

const MILESTONE_PALETTES = [
  {
    color: '#818cf8',
    gradient: 'linear-gradient(90deg, #6366f1, #a855f7, #22d3ee)',
    soft: 'rgba(129, 140, 248, 0.14)',
    border: 'rgba(129, 140, 248, 0.38)',
    orb: 'radial-gradient(circle, rgba(129, 140, 248, 0.24) 0%, transparent 70%)',
  },
  {
    color: '#22d3ee',
    gradient: 'linear-gradient(90deg, #06b6d4, #38bdf8, #818cf8)',
    soft: 'rgba(34, 211, 238, 0.14)',
    border: 'rgba(34, 211, 238, 0.36)',
    orb: 'radial-gradient(circle, rgba(34, 211, 238, 0.22) 0%, transparent 70%)',
  },
  {
    color: '#34d399',
    gradient: 'linear-gradient(90deg, #10b981, #2dd4bf, #38bdf8)',
    soft: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.36)',
    orb: 'radial-gradient(circle, rgba(52, 211, 153, 0.20) 0%, transparent 70%)',
  },
  {
    color: '#f472b6',
    gradient: 'linear-gradient(90deg, #ec4899, #f472b6, #fbbf24)',
    soft: 'rgba(244, 114, 182, 0.14)',
    border: 'rgba(244, 114, 182, 0.36)',
    orb: 'radial-gradient(circle, rgba(244, 114, 182, 0.20) 0%, transparent 70%)',
  },
]

const CERT_PALETTES = [
  {
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, #6366f1, #a855f7)',
    strip: 'linear-gradient(90deg, #6366f1, #c084fc)',
    soft: 'rgba(129, 140, 248, 0.14)',
    border: 'rgba(129, 140, 248, 0.36)',
  },
  {
    color: '#22d3ee',
    gradient: 'linear-gradient(135deg, #06b6d4, #6366f1)',
    strip: 'linear-gradient(90deg, #22d3ee, #818cf8)',
    soft: 'rgba(34, 211, 238, 0.14)',
    border: 'rgba(34, 211, 238, 0.36)',
  },
  {
    color: '#38bdf8',
    gradient: 'linear-gradient(135deg, #0284c7, #2dd4bf)',
    strip: 'linear-gradient(90deg, #38bdf8, #34d399)',
    soft: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.36)',
  },
  {
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, #f59e0b, #10b981)',
    strip: 'linear-gradient(90deg, #fbbf24, #34d399)',
    soft: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.36)',
  },
]

const STAT_PALETTES = [
  { gradient: 'linear-gradient(135deg, #818cf8, #22d3ee)', soft: 'rgba(129, 140, 248, 0.12)', border: 'rgba(129, 140, 248, 0.32)' },
  { gradient: 'linear-gradient(135deg, #c084fc, #f472b6)', soft: 'rgba(192, 132, 252, 0.12)', border: 'rgba(192, 132, 252, 0.32)' },
  { gradient: 'linear-gradient(135deg, #fbbf24, #34d399)', soft: 'rgba(251, 191, 36, 0.12)', border: 'rgba(251, 191, 36, 0.32)' },
]

export default function Education() {
  const { db } = usePortfolioData()
  const { education, certifications, educationStats } = db
  const ringRef = useRef<HTMLDivElement>(null)
  const [ringVisible, setRingVisible] = useState(false)

  useEffect(() => {
    const el = ringRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRingVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const graduate = education[0]
  const undergraduate = education[1]
  const circumference = 2 * Math.PI * 46

  return (
    <section id="education" className="section">
      <div className="container-x">
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="07"
              title="Academic"
              emphasis="Education"
              standfirst="Seven years of Computer Science & Engineering in China, graduate research in Applied NLP, and verified cloud & deep learning credentials."
            />

            <div className="space-y-5 min-w-0">
              {/* Row 1: Featured University Overview + SWPU Campus Spotlight */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                {/* Left: Animated SVG Progress Ring + M.Sc. / B.Sc. Synthesis */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="xl:col-span-7 bento-card"
                >
                  <div className="bento-card-inner p-6 sm:p-7 flex flex-col justify-between h-full relative overflow-hidden">
                    {/* Top prismatic strip */}
                    <div
                      className="absolute top-0 inset-x-0 h-[3px]"
                      style={{ background: 'linear-gradient(90deg, #6366f1, #c084fc, #22d3ee, #fbbf24)' }}
                      aria-hidden="true"
                    />
                    {/* Ambient aurora wash */}
                    <div
                      className="absolute -top-20 -right-16 w-64 h-64 rounded-full pointer-events-none blur-3xl opacity-75"
                      style={{ background: 'radial-gradient(circle, rgba(129, 140, 248, 0.24) 0%, rgba(34, 211, 238, 0.14) 55%, transparent 75%)' }}
                      aria-hidden="true"
                    />

                    <div className="relative z-10 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: '#818cf8' }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" style={{ boxShadow: '0 0 8px #22d3ee' }} aria-hidden="true" />
                            UNIVERSITY FOUNDATION · 2017 — 2024
                          </div>
                          <h3 className="text-xl sm:text-[23px] font-bold tracking-[-0.025em] text-[--text] mt-1.5">
                            M.Sc. &amp; B.Sc. in Computer Science &amp; Engineering
                          </h3>
                        </div>
                        <span
                          className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold"
                          style={{
                            background: 'rgba(34, 211, 238, 0.12)',
                            border: '1px solid rgba(34, 211, 238, 0.32)',
                            color: '#22d3ee',
                          }}
                        >
                          Chengdu, China
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                        {/* Animated 118x118 SVG Progress Ring (explicit hex gradient stops) */}
                        <div ref={ringRef} className="relative w-[118px] h-[118px] flex-shrink-0 grid place-items-center">
                          <svg className="w-[118px] h-[118px] -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
                            <defs>
                              <linearGradient id="edu-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#818cf8" />
                                <stop offset="50%" stopColor="#c084fc" />
                                <stop offset="100%" stopColor="#22d3ee" />
                              </linearGradient>
                            </defs>
                            <circle
                              cx="56"
                              cy="56"
                              r="46"
                              fill="none"
                              stroke="var(--hairline-strong)"
                              strokeWidth="7.5"
                            />
                            <circle
                              cx="56"
                              cy="56"
                              r="46"
                              fill="none"
                              stroke="url(#edu-ring-grad)"
                              strokeWidth="7.5"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={ringVisible ? circumference * 0.11 : circumference}
                              style={{
                                transition: 'stroke-dashoffset 1.25s cubic-bezier(0.16, 1, 0.3, 1)',
                                filter: 'drop-shadow(0 0 12px rgba(129, 140, 248, 0.65))',
                              }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span
                              className="text-[22px] font-extrabold tracking-tight leading-none"
                              style={{
                                background: 'linear-gradient(135deg, #818cf8, #c084fc, #22d3ee)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                              }}
                            >
                              {educationStats?.[0]?.value || '7 Yrs'}
                            </span>
                            <span className="text-[9.5px] font-mono font-bold uppercase tracking-[0.14em] text-[--text-dim] mt-1">
                              CSE DEGREE
                            </span>
                          </div>
                        </div>

                        {/* Graduate vs Undergraduate Synthesis */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0 w-full">
                          <div
                            className="rounded-xl p-3.5"
                            style={{
                              background: 'rgba(129, 140, 248, 0.08)',
                              border: '1px solid rgba(129, 140, 248, 0.28)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: '#818cf8' }}>
                                M.Sc. Graduate
                              </span>
                              <span className="text-[10.5px] font-mono text-[--text-dim]">
                                {graduate?.period || '2021 – 2024'}
                              </span>
                            </div>
                            <p className="text-[12.5px] leading-relaxed text-[--text-muted]">
                              Research thesis in <strong className="text-[--text] font-semibold">Applied NLP &amp; Deep Learning</strong>—directly powering my LLM &amp; RAG systems.
                            </p>
                          </div>

                          <div
                            className="rounded-xl p-3.5"
                            style={{
                              background: 'rgba(34, 211, 238, 0.08)',
                              border: '1px solid rgba(34, 211, 238, 0.28)',
                            }}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: '#22d3ee' }}>
                                B.Sc. Honors
                              </span>
                              <span className="text-[10.5px] font-mono text-[--text-dim]">
                                {undergraduate?.period || '2017 – 2021'}
                              </span>
                            </div>
                            <p className="text-[12.5px] leading-relaxed text-[--text-muted]">
                              4-year core mastery in <strong className="text-[--text] font-semibold">Algorithms, OS, Databases</strong> &amp; backend architecture.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Colorful Stat Chips Row */}
                      <div className="grid grid-cols-3 gap-2.5 pt-1">
                        {(educationStats || []).map((st, idx) => {
                          const palette = STAT_PALETTES[idx % STAT_PALETTES.length]
                          return (
                            <motion.div
                              key={st.label}
                              whileHover={{ y: -3, scale: 1.02 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                              className="rounded-xl px-3.5 py-2.5 text-center"
                              style={{
                                background: palette.soft,
                                border: `1px solid ${palette.border}`,
                              }}
                            >
                              <div
                                className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight"
                                style={{
                                  background: palette.gradient,
                                  WebkitBackgroundClip: 'text',
                                  WebkitTextFillColor: 'transparent',
                                }}
                              >
                                {st.value}
                              </div>
                              <div className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[--text-muted] mt-0.5">
                                {st.label}
                              </div>
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Right: SWPU Campus Visual Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
                  className="xl:col-span-5 bento-card"
                >
                  <div className="bento-card-inner relative h-full min-h-[290px] overflow-hidden flex flex-col justify-between p-5 sm:p-6">
                    <Image
                      src={swpuCampus}
                      alt="Southwest Petroleum University campus in Chengdu, China"
                      fill
                      sizes="(max-width: 1280px) 100vw, 42vw"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                    />
                    {/* Colorful Aurora + Deep Readability Scrim */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(10, 12, 30, 0.55) 0%, rgba(99, 102, 241, 0.22) 38%, rgba(7, 8, 22, 0.92) 100%)',
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-0 inset-x-0 h-[3px] z-10"
                      style={{ background: 'linear-gradient(90deg, #22d3ee, #818cf8, #f472b6)' }}
                      aria-hidden="true"
                    />

                    {/* Top Floating Pills */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-white backdrop-blur-md"
                        style={{
                          background: 'rgba(10, 12, 28, 0.62)',
                          border: '1px solid rgba(255, 255, 255, 0.22)',
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" style={{ boxShadow: '0 0 8px #34d399' }} aria-hidden="true" />
                        ALMA MATER · SWPU
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold text-white/90 backdrop-blur-md"
                        style={{
                          background: 'rgba(10, 12, 28, 0.56)',
                          border: '1px solid rgba(255, 255, 255, 0.18)',
                        }}
                      >
                        Class of 2024
                      </span>
                    </div>

                    {/* Bottom Campus Caption & Quote */}
                    <div className="relative z-10 space-y-2 pt-16">
                      <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#67e8f9] font-bold">
                        Chengdu · Sichuan · China
                      </div>
                      <h4 className="text-xl font-bold text-white tracking-tight leading-snug">
                        Southwest Petroleum University
                      </h4>
                      <p className="text-[13.5px] leading-relaxed text-white/85">
                        &ldquo;Seven years of rigorous computer science theory, applied NLP research, and international software engineering discipline.&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Row 2: Full Academic Progression Timeline (4 Detailed Milestones) */}
              <div className="pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center gap-2 font-mono text-[11.5px] font-bold uppercase tracking-[0.16em] text-[--text-muted]">
                    <span className="w-2 h-2 rounded-full" style={{ background: 'linear-gradient(135deg, #818cf8, #22d3ee)' }} aria-hidden="true" />
                    Academic Progression Timeline
                  </div>
                  <span className="text-[11.5px] font-mono text-[--text-dim]">
                    {education.length} Milestones · Graduate to Secondary
                  </span>
                </div>

                <div className="relative">
                  {/* Animated Vertical Aurora Spine on sm+ */}
                  <motion.div
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 1, ease: EASE }}
                    style={{
                      transformOrigin: 'top',
                      background: 'linear-gradient(180deg, #818cf8 0%, #22d3ee 36%, #34d399 70%, #f472b6 100%)',
                    }}
                    className="hidden sm:block absolute left-[19px] top-6 bottom-6 w-[2px] rounded-full opacity-70 pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="space-y-4">
                    {education.map((edu, i) => {
                      const theme = MILESTONE_PALETTES[i % MILESTONE_PALETTES.length]
                      return (
                        <motion.article
                          key={`${edu.degree}-${edu.period}`}
                          initial={{ opacity: 0, y: 22 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-40px' }}
                          transition={{ duration: 0.5, delay: i * 0.07, ease: EASE }}
                          className="relative sm:pl-12"
                        >
                          {/* Glowing Timeline Node */}
                          <div
                            className="hidden sm:grid place-items-center absolute left-0 top-6 w-10 h-10 rounded-full font-mono text-[11px] font-extrabold text-white z-10"
                            style={{
                              background: theme.gradient,
                              boxShadow: `0 0 18px ${theme.color}66`,
                            }}
                            aria-hidden="true"
                          >
                            0{i + 1}
                          </div>

                          <div className="bento-card">
                            <div className="bento-card-inner p-5 sm:p-6 relative overflow-hidden">
                              {/* Top colored bar */}
                              <div
                                className="absolute top-0 inset-x-0 h-[2.5px]"
                                style={{ background: theme.gradient }}
                                aria-hidden="true"
                              />
                              {/* Corner glow orb */}
                              <div
                                className="absolute -top-12 -right-12 w-44 h-44 rounded-full pointer-events-none blur-2xl opacity-75"
                                style={{ background: theme.orb }}
                                aria-hidden="true"
                              />

                              <div className="relative z-10 space-y-3.5">
                                {/* Top Pills Row */}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className="px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-[0.12em]"
                                      style={{
                                        background: theme.soft,
                                        border: `1px solid ${theme.border}`,
                                        color: theme.color,
                                      }}
                                    >
                                      {edu.level || (i === 0 ? 'Graduate Degree' : i === 1 ? 'Undergraduate' : 'Foundation')}
                                    </span>
                                    {edu.location && (
                                      <span className="text-[11.5px] font-mono text-[--text-dim]">
                                        {edu.location}
                                      </span>
                                    )}
                                  </div>
                                  <span
                                    className="px-3 py-0.5 rounded-full text-[11.5px] font-mono font-bold"
                                    style={{
                                      background: 'var(--bg-2)',
                                      border: '1px solid var(--hairline-strong)',
                                      color: 'var(--text)',
                                    }}
                                  >
                                    {edu.period}
                                  </span>
                                </div>

                                {/* Title + Institution */}
                                <div>
                                  <h4 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.02em] text-[--text] leading-snug">
                                    {edu.degree}
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1">
                                    <span className="text-[14.5px] font-semibold" style={{ color: theme.color }}>
                                      {edu.field}
                                    </span>
                                    <span className="text-[--text-dim]" aria-hidden="true">·</span>
                                    <span className="text-[13.5px] font-medium text-[--text-muted]">
                                      {edu.institution}
                                    </span>
                                  </div>
                                </div>

                                {/* Key Academic Highlight Banner */}
                                {edu.highlight && (
                                  <div
                                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold text-[--text]"
                                    style={{
                                      background: theme.soft,
                                      border: `1px solid ${theme.border}`,
                                    }}
                                  >
                                    <span
                                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                      style={{ background: theme.color, boxShadow: `0 0 8px ${theme.color}` }}
                                      aria-hidden="true"
                                    />
                                    <span>{edu.highlight}</span>
                                  </div>
                                )}

                                {/* Detailed Multi-Sentence Narrative */}
                                <p className="text-[14px] sm:text-[14.5px] leading-[1.7] text-[--text-muted]">
                                  {edu.desc}
                                </p>

                                {/* Core Coursework Pills */}
                                {edu.coursework && edu.coursework.length > 0 && (
                                  <div className="pt-1">
                                    <div className="text-[10.5px] font-mono font-bold uppercase tracking-[0.14em] text-[--text-dim] mb-2">
                                      Core Coursework &amp; Focus
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {edu.coursework.map(course => (
                                        <motion.span
                                          key={course}
                                          whileHover={{ y: -2, scale: 1.03 }}
                                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                                          className="px-2.5 py-1 rounded-full text-[11.5px] font-mono font-medium text-[--text-muted]"
                                          style={{
                                            background: 'var(--bg-2)',
                                            border: '1px solid var(--hairline-strong)',
                                          }}
                                        >
                                          {course}
                                        </motion.span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.article>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Row 3: Verified Certifications Bento Grid */}
              <div className="pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center gap-2 font-mono text-[11.5px] font-bold uppercase tracking-[0.16em] text-[--text-muted]">
                    <span className="w-2 h-2 rounded-full" style={{ background: 'linear-gradient(135deg, #fbbf24, #34d399)' }} aria-hidden="true" />
                    Verified Industry Credentials
                  </div>
                  <span className="text-[11.5px] font-mono text-[--text-dim]">
                    {certifications.length} Specializations &amp; Certificates
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {certifications.map((cert, i) => {
                    const cTheme = CERT_PALETTES[i % CERT_PALETTES.length]
                    return (
                      <motion.div
                        key={cert.name}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.48, delay: i * 0.06, ease: EASE }}
                        whileHover={{ y: -4 }}
                        className="bento-card"
                      >
                        <div className="bento-card-inner p-5 sm:p-6 h-full relative overflow-hidden flex flex-col justify-between">
                          <div
                            className="absolute top-0 inset-x-0 h-[2.5px]"
                            style={{ background: cTheme.strip }}
                            aria-hidden="true"
                          />
                          <div className="relative z-10 space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0">
                                <span
                                  className="w-9 h-9 rounded-xl grid place-items-center text-[12px] font-mono font-extrabold text-white flex-shrink-0"
                                  style={{
                                    background: cTheme.gradient,
                                    boxShadow: `0 6px 18px ${cTheme.color}44`,
                                  }}
                                >
                                  0{i + 1}
                                </span>
                                <div className="min-w-0">
                                  <h4 className="text-[15.5px] font-bold text-[--text] leading-snug">
                                    {cert.name}
                                  </h4>
                                  <div className="text-[12.5px] font-semibold mt-0.5" style={{ color: cTheme.color }}>
                                    {cert.issuer}
                                  </div>
                                </div>
                              </div>
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold flex-shrink-0"
                                style={{
                                  background: cTheme.soft,
                                  border: `1px solid ${cTheme.border}`,
                                  color: cTheme.color,
                                }}
                              >
                                {cert.year}
                              </span>
                            </div>

                            {cert.summary && (
                              <p className="text-[13.5px] leading-relaxed text-[--text-muted]">
                                {cert.summary}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
