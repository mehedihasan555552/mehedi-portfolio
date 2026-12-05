'use client'
import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { useCountUp } from '@/hooks/useCountUp'
import { safeHref } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const AgenticHolodeck3D = dynamic(() => import('./AgenticHolodeck3D'), {
  loading: () => <div className="h-[380px] rounded-2xl border border-[--hairline] bg-[--bento-bg-solid] animate-pulse" aria-hidden="true" />,
})

const METRIC_THEMES = [
  {
    gradient: 'linear-gradient(135deg, #818cf8 0%, #c084fc 100%)',
    glow: 'rgba(129, 140, 248, 0.28)',
    strip: 'linear-gradient(90deg, #6366f1, #c084fc)',
    badge: '#818cf8',
  },
  {
    gradient: 'linear-gradient(135deg, #22d3ee 0%, #38bdf8 100%)',
    glow: 'rgba(34, 211, 238, 0.26)',
    strip: 'linear-gradient(90deg, #06b6d4, #38bdf8)',
    badge: '#22d3ee',
  },
  {
    gradient: 'linear-gradient(135deg, #f472b6 0%, #fb923c 100%)',
    glow: 'rgba(244, 114, 182, 0.25)',
    strip: 'linear-gradient(90deg, #ec4899, #fb923c)',
    badge: '#f472b6',
  },
  {
    gradient: 'linear-gradient(135deg, #34d399 0%, #2dd4bf 100%)',
    glow: 'rgba(52, 211, 153, 0.25)',
    strip: 'linear-gradient(90deg, #10b981, #2dd4bf)',
    badge: '#34d399',
  },
]

function MetricCard({
  target,
  suffix,
  label,
  sub,
  animated,
  index,
}: {
  target: number
  suffix: string
  label: string
  sub: string
  animated: boolean
  index: number
}) {
  const count = useCountUp(target, animated, 1150)
  const theme = METRIC_THEMES[index % METRIC_THEMES.length]

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-30px' }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: ATELIER_EASE }}
      className="bento-card"
    >
      <div className="bento-card-inner p-6 sm:p-7 relative overflow-hidden h-full">
        {/* Top colorful aurora bar */}
        <span
          className="absolute top-0 inset-x-0 h-[3px]"
          style={{ background: theme.strip }}
          aria-hidden="true"
        />
        {/* Soft corner glow orb */}
        <span
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-65"
          style={{ background: theme.glow }}
          aria-hidden="true"
        />
        <div className="relative z-10">
          <div
            className="text-4xl sm:text-[42px] font-extrabold tracking-tight tabular-nums bg-clip-text text-transparent leading-none"
            style={{ backgroundImage: theme.gradient }}
          >
            {count}
            {suffix}
          </div>
          <div className="text-[14.5px] font-semibold text-[--text] mt-3">{label}</div>
          <div className="text-[12px] font-mono text-[--text-dim] mt-0.5">{sub}</div>
        </div>
      </div>
    </motion.div>
  )
}

export default function About() {
  const { db } = usePortfolioData()
  const { profile } = db
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null)
  const [metricsInView, setMetricsInView] = useState(false)
  const metricsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = metricsRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMetricsInView(true)
          obs.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedLabel(label)
      setTimeout(() => setCopiedLabel(prev => (prev === label ? null : prev)), 1800)
    } catch {}
  }

  const facts = [
    { label: 'Current Role', value: `${profile.currentRole} @ ${profile.currentCompany}`, href: safeHref(profile.currentCompanyUrl), copyable: false, dot: '#818cf8' },
    { label: 'Email', value: profile.email, href: safeHref(`mailto:${profile.email}`, { allowMailto: true }), copyable: true, dot: '#22d3ee' },
    { label: 'Phone', value: profile.phoneSecondary, href: safeHref(`tel:${profile.phoneSecondary.replace(/[^+\d]/g, '')}`, { allowTel: true }), copyable: true, dot: '#34d399' },
    { label: 'Location', value: profile.location, href: null, copyable: false, dot: '#c084fc' },
    { label: 'Venture', value: profile.companyBadge, href: null, copyable: false, dot: '#f472b6' },
  ]

  return (
    <section id="about" className="section">
      <div className="container-x">
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="01"
              title="At a"
              emphasis="glance"
              standfirst="5+ years shipping production AI systems and distributed Python backends across startups, enterprises, and global teams."
            />

            <div className="space-y-4 min-w-0">
              {/* Row 1: 4 Vibrant Colorful Aurora Metric Cards */}
              <div
                ref={metricsRef}
                className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <MetricCard
                  target={5}
                  suffix="+"
                  label="Years shipping"
                  sub="Since 2021"
                  animated={metricsInView}
                  index={0}
                />
                <MetricCard
                  target={40}
                  suffix="+"
                  label="Systems shipped"
                  sub="AI, RAG & full-stack"
                  animated={metricsInView}
                  index={1}
                />
                <MetricCard
                  target={db.experiences.length || 6}
                  suffix=""
                  label="Roles & ventures"
                  sub="Senior LLM & Founder"
                  animated={metricsInView}
                  index={2}
                />
                <MetricCard
                  target={99}
                  suffix="%"
                  label="Client satisfaction"
                  sub="30+ global deliveries"
                  animated={metricsInView}
                  index={3}
                />
              </div>

              {/* Row 2: Colorful Editorial Overview + Direct Snapshot Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, ease: ATELIER_EASE }}
                  className="xl:col-span-7 bento-card"
                >
                  <div className="bento-card-inner p-6 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden">
                    <span
                      className="absolute -top-16 -right-16 w-56 h-56 rounded-full blur-3xl pointer-events-none opacity-35"
                      style={{ background: 'radial-gradient(circle, #818cf8, #c084fc, transparent 70%)' }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10 space-y-4">
                      <p className="bento-kicker">ABOUT MEHEDI</p>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[--text]">
                        {profile.aboutTitle}{' '}
                        <span className="gradient-text">{profile.aboutHighlight}</span>
                      </h3>
                      <p className="text-[15px] leading-[1.74] text-[--text-muted]">
                        {profile.aboutBio1}
                      </p>
                      <p className="text-[15px] leading-[1.74] text-[--text-muted]">
                        {profile.aboutBio2}
                      </p>
                    </div>

                    <div
                      className="relative z-10 p-4 rounded-xl flex items-start gap-3"
                      style={{
                        background: 'linear-gradient(135deg, rgb(var(--accent-rgb) / 0.10), rgb(var(--cyber-rgb) / 0.08))',
                        border: '1px solid rgb(var(--accent-rgb) / 0.26)',
                      }}
                    >
                      <span
                        className="w-1 self-stretch rounded-full flex-shrink-0"
                        style={{ background: 'linear-gradient(to bottom, #818cf8, #22d3ee, #34d399)' }}
                        aria-hidden="true"
                      />
                      <p className="text-[14.5px] font-medium text-[--text] leading-relaxed">
                        &ldquo;{profile.aboutQuote}&rdquo;
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: 0.08, ease: ATELIER_EASE }}
                  className="xl:col-span-5 bento-card"
                >
                  <div className="bento-card-inner p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
                    <span
                      className="absolute -bottom-16 -right-12 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-30"
                      style={{ background: 'radial-gradient(circle, #22d3ee, #34d399, transparent 70%)' }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <p className="bento-kicker">DIRECT SNAPSHOT</p>
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold"
                          style={{
                            background: 'rgba(16, 185, 129, 0.14)',
                            border: '1px solid rgba(52, 211, 153, 0.35)',
                            color: 'var(--emerald)',
                          }}
                        >
                          <span className="status-dot" aria-hidden="true" />
                          Available
                        </span>
                      </div>

                      <dl className="divide-y divide-[--hairline]">
                        {facts.map(item => (
                          <div key={item.label} className="py-3 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ background: item.dot, boxShadow: `0 0 10px ${item.dot}` }}
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <dt className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[--text-dim]">
                                  {item.label}
                                </dt>
                                <dd className="text-[14px] font-semibold text-[--text] truncate mt-0.5">
                                  {item.href ? (
                                    <a
                                      href={item.href}
                                      target={item.href.startsWith('http') ? '_blank' : undefined}
                                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                                      className="hover:text-[--brand] transition-colors"
                                    >
                                      {item.value}
                                    </a>
                                  ) : (
                                    item.value
                                  )}
                                </dd>
                              </div>
                            </div>
                            {item.copyable && (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                type="button"
                                onClick={() => handleCopy(item.label, item.value)}
                                className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border border-[--hairline-strong] text-[--text-muted] hover:text-[--text] hover:bg-[--accent-soft] transition-colors cursor-pointer flex-shrink-0"
                              >
                                {copiedLabel === item.label ? 'Copied ✓' : 'Copy'}
                              </motion.button>
                            )}
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Row 3: Interactive 3D Multi-Agent & Hybrid RAG Holodeck */}
              <AgenticHolodeck3D />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
