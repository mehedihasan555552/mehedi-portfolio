'use client'
import { useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref, safeImageSrc } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D, ScrollDepth3D, ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const AgenticHolodeck3D = dynamic(() => import('./AgenticHolodeck3D'), {
  loading: () => <div className="mt-16 h-[420px] glass-card animate-pulse" aria-hidden="true" />,
})

const MARQUEE_ROW_1 = [
  'Python 3.12','LangGraph','Multi-Agent Systems','Hybrid RAG','FastAPI','LiteLLM','Ragas Evals','NeMo Guardrails',
  'Qdrant','Docker','PostgreSQL','Redis Streams','OpenAI','Anthropic Claude','Celery','TypeScript',
]

const MARQUEE_ROW_2 = [
  'BM25 + Dense RRF','Cohere Rerank','Pydantic V2','Langfuse Tracing','OpenTelemetry','vLLM','Django DRF','Next.js 16',
  'Pinecone','PyTorch','Hugging Face','SSE Streaming','WebSockets','AWS Bedrock','GitHub Actions CI','Nginx',
]

export default function About() {
  const { db } = usePortfolioData()
  const { profile } = db
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null)

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedLabel(label)
      setTimeout(() => setCopiedLabel(prev => (prev === label ? null : prev)), 1800)
    } catch {}
  }

  const facts = [
    { label: 'Email',    value: profile.email,          href: safeHref(`mailto:${profile.email}`, { allowMailto: true }), copyable: true },
    { label: 'Phone',    value: profile.phoneSecondary, href: safeHref(`tel:${profile.phoneSecondary.replace(/[^+\d]/g, '')}`, { allowTel: true }), copyable: true },
    { label: 'Location', value: profile.location,       href: null, copyable: false },
    { label: 'Venture',  value: profile.companyBadge,   href: null, copyable: false },
  ]

  return (
    <section id="about" className="section">
      <div className="container-x">
        <SectionHeader index="01" title="Who I" emphasis="Am" />

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Portrait Editorial 3D Card */}
          <MotionReveal3D direction="left" className="lg:col-span-5 relative">
            <SpatialCard3D
              intensity={6}
              lift={-4}
              className="relative h-[450px] overflow-hidden group about-photo-frame atelier-reticle"
              style={{
                borderRadius: 'var(--r-xl)',
                border: '1px solid var(--border-hi)',
                boxShadow: 'var(--sh-3)',
              }}
            >
              <Image
                src={safeImageSrc(profile.aboutImage, 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=85&auto=format')}
                alt={`${profile.name} — AI and LLM engineering`}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width:1024px) 100vw, 42vw"
                loading="lazy"
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to top, rgb(7 8 13 / 0.90) 0%, rgb(7 8 13 / 0.25) 48%, transparent 80%)' }}
                aria-hidden="true"
              />
              <blockquote className="absolute bottom-7 left-7 right-7 z-10">
                <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-1.5" style={{ color: '#f5b942' }}>
                  Engineering Philosophy
                </span>
                <p className="editorial-serif text-2xl md:text-[27px] leading-snug text-white/95">
                  &ldquo;{profile.aboutImageQuote}&rdquo;
                </p>
              </blockquote>
            </SpatialCard3D>

            <ScrollDepth3D offset={14} className="absolute -top-5 -right-3 hidden sm:block z-20">
              <SpatialCard3D
                intensity={10}
                lift={-3}
                className="glass-card border-beam px-5 py-3.5 cursor-default"
                style={{ boxShadow: 'var(--sh-3)' }}
              >
                <div
                  className="text-3xl sm:text-4xl font-bold"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}
                >
                  {profile.yearsExperience}
                </div>
                <div className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-[--text-dim] mt-0.5 font-bold">
                  Years Experience
                </div>
              </SpatialCard3D>
            </ScrollDepth3D>

            <ScrollDepth3D offset={18} className="absolute -top-5 -left-3 hidden sm:block z-20">
              <SpatialCard3D
                intensity={10}
                lift={-3}
                className="glass-card px-4 py-3 cursor-default"
                style={{ boxShadow: 'var(--sh-3)' }}
              >
                <div className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[--text-dim] font-bold">
                  Current Seat
                </div>
                <div className="font-bold text-[14.5px] mt-0.5" style={{ color: 'var(--text)' }}>
                  {profile.currentRole}
                </div>
                <a
                  href={safeHref(profile.currentCompanyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12.5px] font-mono font-bold transition-colors duration-200 hover:underline underline-offset-2 relative z-10"
                  style={{ color: 'var(--accent)' }}
                >
                  @ {profile.currentCompany}
                </a>
              </SpatialCard3D>
            </ScrollDepth3D>
          </MotionReveal3D>

          {/* Copy & Bento Quick Specs */}
          <MotionReveal3D direction="right" delay={0.08} className="lg:col-span-7 space-y-6">
            <h3
              className="text-[clamp(1.85rem,3.4vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.025em]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {profile.aboutTitle}{' '}
              <span className="editorial-serif font-normal text-[1.12em] gradient-text">
                {profile.aboutHighlight}
              </span>
            </h3>

            <p className="text-[17px] sm:text-[18.5px] font-semibold leading-relaxed text-[--text-muted]">
              {profile.aboutBio1}
            </p>

            <p className="text-[17px] sm:text-[18.5px] font-semibold leading-relaxed text-[--text-muted]">
              {profile.aboutBio2}
            </p>

            <SpatialCard3D
              intensity={4}
              lift={-2}
              className="glass-card p-5 relative overflow-hidden"
              style={{ borderLeft: '3px solid var(--accent)' }}
            >
              <span
                className="editorial-serif text-5xl leading-none absolute right-4 top-2 opacity-20 select-none"
                style={{ color: 'var(--accent)' }}
                aria-hidden="true"
              >
                &rdquo;
              </span>
              <p className="editorial-serif text-[20px] sm:text-[22px] leading-snug text-[--text] relative z-10">
                &ldquo;{profile.aboutQuote}&rdquo;
              </p>
            </SpatialCard3D>

            <dl className="grid sm:grid-cols-2 gap-3.5 pt-2">
              {facts.map((item, idx) => (
                <SpatialCard3D
                  key={item.label}
                  reveal
                  revealDelay={idx * 0.05}
                  intensity={6}
                  lift={-3}
                  className="glass-card px-4 py-3.5 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 relative z-10">
                    <dt className="text-[11px] font-mono uppercase tracking-[0.16em] text-[--text-dim] font-bold">
                      {item.label}
                    </dt>
                    <dd className="text-[14.5px] sm:text-[15.5px] font-bold mt-0.5 truncate" style={{ color: 'var(--text)' }}>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="transition-colors duration-200 hover:text-[--accent]"
                        >
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                  {item.copyable && (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      onClick={() => handleCopy(item.label, item.value)}
                      className="relative z-10 px-2 py-1 rounded text-[10px] font-mono font-bold border border-[--border] text-[--text-dim] hover:text-[--accent] hover:border-[--accent-line] transition-colors cursor-pointer flex-shrink-0"
                    >
                      {copiedLabel === item.label ? 'Copied ✓' : 'Copy'}
                    </motion.button>
                  )}
                </SpatialCard3D>
              ))}
            </dl>
          </MotionReveal3D>
        </div>

        {/* Interactive 3D Multi-Agent & RAG Holodeck */}
        <AgenticHolodeck3D />

        {/* Dual-Direction Infinite Skill Marquees */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.6, ease: ATELIER_EASE }}
          className="mt-16 space-y-3"
        >
          <div className="flex items-center gap-4 mb-5">
            <span className="flex-1 h-px" style={{ background: 'var(--border)' }} aria-hidden="true" />
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] font-bold text-[--text-dim] whitespace-nowrap">
              Production AI &amp; Backend Ecosystem
            </span>
            <span className="flex-1 h-px" style={{ background: 'var(--border)' }} aria-hidden="true" />
          </div>
          <div className="marquee-viewport">
            <div className="marquee-track" aria-hidden="true">
              {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((t, i) => (
                <span key={i} className="skill-pill flex-shrink-0">{t}</span>
              ))}
            </div>
          </div>
          <div className="marquee-viewport">
            <div className="marquee-track-rev" aria-hidden="true">
              {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((t, i) => (
                <span key={i} className="skill-pill flex-shrink-0">{t}</span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
