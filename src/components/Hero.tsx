'use client'
import { useCallback, memo, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SocialIcon from './SocialIcon'
import HeroAvatar3D from './HeroAvatar3D'
import { openCommandPalette } from './CommandPalette'
import { SpatialCard3D, ATELIER_EASE } from './Spatial3D'
import { useTypewriter } from '@/hooks/useTypewriter'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'

const SYN = {
  kw:  '#7dd3fc',
  fn:  '#c084fc',
  str: '#34d399',
  dim: '#64748b',
  txt: '#cbd5e1',
}

type TerminalTabKey = 'sysdesign' | 'orchestrator' | 'rag' | 'telemetry'

const TERMINAL_TABS: Record<
  TerminalTabKey,
  { label: string; badge: string; lines: { text: string; color: string }[] }
> = {
  sysdesign: {
    label: 'system_design.py',
    badge: '14ms Cache Hit',
    lines: [
      { text: 'class DistributedAIGateway(SystemDesign):',       color: SYN.kw  },
      { text: '    cache = RedisSemanticCache(threshold=0.96)',  color: SYN.txt },
      { text: '    queue = CeleryStreams(brokers=3, shards=8)',  color: SYN.txt },
      { text: '',                                                color: ''      },
      { text: '    async def handle(self, req: TenantRequest):', color: SYN.fn  },
      { text: '        await self.lua_rate_limit(req.tenant)',   color: SYN.txt },
      { text: '        if hit := await self.cache.get(req):',    color: SYN.kw  },
      { text: '            return stream_sse(hit)  # 14ms',      color: SYN.str },
      { text: '        return await self.circuit_route(req)',    color: SYN.str },
      { text: '',                                                color: ''      },
      { text: '>>> SLA: 99.99% Uptime | 10K+ RPM | -38% Cost',   color: SYN.kw  },
    ],
  },
  orchestrator: {
    label: 'agent_dag.py',
    badge: '99.4% Verified',
    lines: [
      { text: 'class AgenticSystem(Orchestrator):',           color: SYN.kw  },
      { text: '    stack = ["Python", "LangGraph", "FastAPI"]', color: SYN.txt },
      { text: '    agents = [Supervisor(), RAG(), Evals()]',   color: SYN.txt },
      { text: '',                                              color: ''      },
      { text: '    async def deploy(self, goal) -> System:',   color: SYN.fn  },
      { text: '        graph = self.compose_agents(goal)',     color: SYN.txt },
      { text: '        score = await self.evals.audit(graph)', color: SYN.txt },
      { text: '        return self.ship_with_guardrails()',    color: SYN.str },
      { text: '',                                              color: ''      },
      { text: '>>> AgenticSystem().deploy("Enterprise AI")',   color: SYN.fn  },
      { text: '"Production Ready. 99.4% Verified."',          color: SYN.kw  },
    ],
  },
  rag: {
    label: 'hybrid_rag.py',
    badge: '38ms P95',
    lines: [
      { text: 'async def retrieve_hybrid(query: str) -> Context:', color: SYN.fn },
      { text: '    dense, sparse = await asyncio.gather(',         color: SYN.txt },
      { text: '        qdrant.search_dense(query, top_k=50),',     color: SYN.txt },
      { text: '        bm25.search_lexical(query, top_k=50)',      color: SYN.txt },
      { text: '    )',                                             color: SYN.txt },
      { text: '    fused = reciprocal_rank_fusion(dense, sparse)', color: SYN.kw  },
      { text: '    reranked = await cohere.rerank(fused, top_n=6)',color: SYN.str },
      { text: '    return ParentDocResolver.expand(reranked)',     color: SYN.kw  },
      { text: '',                                                  color: ''      },
      { text: '>>> await retrieve_hybrid("ERR-8092 OAuth")',       color: SYN.fn  },
      { text: '"Recall: 97.4% | Latency: 38ms p95"',              color: SYN.kw  },
    ],
  },
  telemetry: {
    label: 'evals_ci.sh',
    badge: 'CI Gate Pass',
    lines: [
      { text: '$ ragas-ci --suite golden_500 --gate-pr',           color: SYN.fn  },
      { text: '[✓] Faithfulness Score      : 0.982 (PASS)',        color: SYN.kw  },
      { text: '[✓] Context Precision       : 0.946 (PASS)',        color: SYN.kw  },
      { text: '[✓] Answer Relevance        : 0.961 (PASS)',        color: SYN.kw  },
      { text: '[✓] NeMo Guardrail Shield   : 99.8% Blocked',       color: SYN.str },
      { text: '[✓] LiteLLM Failover Router : <180ms SLA',          color: SYN.txt },
      { text: '',                                                  color: ''      },
      { text: '>>> STATUS: ALL PRODUCTION GATES VERIFIED',         color: SYN.kw  },
    ],
  },
}

const FIXED_TERMINAL_ROWS = 11

/**
 * Lightweight, zero-layout-shift Execution Console.
 * Uses GPU-accelerated staggered Framer Motion lines instead of a 41fps timer loop.
 */
function TerminalWindow() {
  const [activeTab, setActiveTab] = useState<TerminalTabKey>('sysdesign')
  const [copied, setCopied]       = useState(false)

  const currentTab = TERMINAL_TABS[activeTab]
  const currentLines = currentTab.lines

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentLines.map(l => l.text).join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }, [currentLines])

  return (
    <SpatialCard3D
      intensity={4.5}
      lift={-3}
      className="w-full overflow-hidden border-beam atelier-reticle terminal-window relative"
      style={{
        borderRadius: 'var(--r-lg)',
        background: '#080d1a',
        border: '1px solid rgba(56, 189, 248, 0.26)',
        boxShadow: '0 24px 56px -12px rgba(2, 6, 23, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b terminal-titlebar relative z-10"
        style={{ background: '#0c1326', borderColor: 'rgba(148, 163, 184, 0.14)' }}
      >
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="w-[9px] h-[9px] rounded-full" style={{ background: '#fb7185' }} />
          <span className="w-[9px] h-[9px] rounded-full" style={{ background: '#fbbf24' }} />
          <span className="w-[9px] h-[9px] rounded-full" style={{ background: '#34d399' }} />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {(Object.keys(TERMINAL_TABS) as TerminalTabKey[]).map(key => {
            const on = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className="relative px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                style={{ color: on ? '#e0f2fe' : '#94a3b8' }}
              >
                {on && (
                  <motion.span
                    layoutId="hero-terminal-tab-pill"
                    className="absolute inset-0 rounded-md -z-10"
                    style={{
                      background: 'rgba(56, 189, 248, 0.14)',
                      border: '1px solid rgba(56, 189, 248, 0.34)',
                    }}
                    transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                  />
                )}
                {TERMINAL_TABS[key].label}
              </button>
            )
          })}
        </div>

        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={handleCopy}
          aria-label="Copy snippet"
          className="hidden sm:inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold cursor-pointer flex-shrink-0 transition-colors"
          style={{
            border: '1px solid rgba(148, 163, 184, 0.2)',
            color: copied ? '#34d399' : '#94a3b8',
            background: 'rgba(15, 23, 42, 0.6)',
          }}
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </motion.button>
      </div>

      {/* Fixed height container prevents any vertical jump when switching tabs */}
      <div
        className="relative z-10 p-4 sm:p-5 font-mono text-[12px] sm:text-[13px] font-medium overflow-x-auto scrollbar-none terminal-body"
        style={{ background: '#080d1a' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="min-w-0"
          >
            {Array.from({ length: FIXED_TERMINAL_ROWS }).map((_, i) => {
              const line = currentLines[i]
              const isLastActiveLine = i === currentLines.length - 1
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24, delay: i * 0.032, ease: ATELIER_EASE }}
                  className="flex items-center h-[22px] leading-[22px] min-w-0"
                >
                  <span className="select-none mr-3.5 w-4 text-right flex-shrink-0 text-[10px] opacity-60" style={{ color: '#64748b' }}>
                    {line ? i + 1 : ''}
                  </span>
                  <span style={{ color: line?.color || 'transparent', whiteSpace: 'pre' }}>
                    {line?.text || ' '}
                    {isLastActiveLine && (
                      <span
                        className="inline-block w-[7px] h-[12px] ml-1 align-middle rounded-[1px]"
                        style={{ background: '#38bdf8', animation: 'blink 1.05s steps(1) infinite' }}
                      />
                    )}
                  </span>
                </motion.div>
              )
            })}
          </motion.div>
        </AnimatePresence>

        <div
          className="mt-3 pt-2.5 border-t flex items-center justify-between text-[11px] font-mono"
          style={{ borderColor: 'rgba(148, 163, 184, 0.14)' }}
        >
          <span className="font-semibold" style={{ color: '#64748b' }}>STUDIO // LIVE RUNTIME</span>
          <span style={{ color: '#34d399' }} className="font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: '#34d399', boxShadow: '0 0 8px #34d399' }} />
            {currentTab.badge}
          </span>
        </div>
      </div>
    </SpatialCard3D>
  )
}

/**
 * Isolated TypedRole:
 * - Owns its own useTypewriter state so typing never re-renders the entire Hero!
 * - Fixed height container (`h-[60px] sm:h-[42px]`) with `items-start` prevents ANY layout shift when text wraps or changes.
 */
const TypedRole = memo(function TypedRole({ roles }: { roles: string[] }) {
  const text = useTypewriter(roles)

  return (
    <div className="flex items-start gap-3 mb-5 h-[60px] sm:h-[42px] overflow-hidden">
      <span
        className="px-2 py-0.5 rounded-md font-mono text-[12px] font-bold flex-shrink-0 mt-1"
        style={{
          background: 'var(--accent-soft)',
          border: '1px solid var(--accent-line)',
          color: 'var(--accent)',
        }}
        aria-hidden="true"
      >
        ›_
      </span>
      <span
        className="text-[16px] sm:text-[18.5px] md:text-[20px] font-mono font-bold type-cursor leading-[1.45] sm:whitespace-nowrap"
        style={{ color: 'var(--accent)' }}
        aria-live="polite"
      >
        {text}
      </span>
    </div>
  )
})

const DhakaClock = memo(function DhakaClock() {
  const [dhakaTime, setDhakaTime] = useState('')

  useEffect(() => {
    const updateClock = () => {
      try {
        const str = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
        setDhakaTime(`${str} UTC+6`)
      } catch {
        setDhakaTime('UTC+6')
      }
    }
    updateClock()
    const id = window.setInterval(updateClock, 30000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[--border] bg-[--bg-2] font-bold">
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--cyber)' }} />
      {dhakaTime || 'DHAKA · UTC+6'}
    </span>
  )
})

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const HERO_STAGGER = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.02,
    },
  },
}

const HERO_ITEM = {
  hidden: { opacity: 0, y: 16, rotateX: 6 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.5, ease: ATELIER_EASE },
  },
}

export default function Hero() {
  const { db } = usePortfolioData()
  const { profile } = db
  const roles = profile.roles?.length ? profile.roles : ['Senior AI/LLM Engineer']

  const handleScroll = useCallback(
    (id: string) => (e: React.MouseEvent) => {
      e.preventDefault()
      scrollTo(id)
    },
    []
  )

  const socials = [
    { href: safeHref(profile.linkedin), name: 'linkedin' as const, label: 'LinkedIn' },
    { href: safeHref(profile.github),   name: 'github'   as const, label: 'GitHub'   },
    { href: safeHref(profile.twitter),  name: 'twitter'  as const, label: 'Twitter'  },
    { href: safeHref(profile.facebook), name: 'facebook' as const, label: 'Facebook' },
  ]

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden pt-28 pb-16"
      aria-label="Hero section"
    >
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
        <div className="grid-bg absolute inset-0" />
        <div
          className="absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full opacity-25 blur-[96px]"
          style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-[-12%] right-[-6%] w-[460px] h-[460px] rounded-full opacity-22 blur-[100px]"
          style={{ background: 'radial-gradient(circle, var(--cyber) 0%, transparent 70%)' }}
        />
      </div>

      <div className="container-x w-full relative">
        {/* Top Atelier Status Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: ATELIER_EASE }}
          className="flex flex-wrap items-center justify-between gap-3 mb-9 pb-4 border-b border-[--border]"
        >
          <div className="announce-badge">
            <span className="status-dot" aria-hidden="true" />
            <span>{profile.heroBadge}</span>
          </div>

          <div className="flex items-center gap-3 text-[12px] font-mono font-bold text-[--text-dim]">
            <DhakaClock />
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={openCommandPalette}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[--border] bg-[--bg-2] hover:border-[--accent-line] hover:text-[--accent] transition-colors cursor-pointer font-bold"
            >
              <span>Quick Jump</span>
              <kbd className="text-[10.5px] opacity-85">⌘K</kbd>
            </motion.button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.96fr] gap-12 lg:gap-16 xl:gap-20 items-center">
          {/* LEFT EDITORIAL COLUMN */}
          <motion.div
            variants={HERO_STAGGER}
            initial="hidden"
            animate="show"
            style={{ transformPerspective: 1100 }}
            className="order-1"
          >
            <motion.p variants={HERO_ITEM} className="font-mono text-[12.5px] sm:text-[13.5px] text-[--accent] mb-3 font-bold uppercase tracking-[0.2em]">
              {profile.heroGreeting}
            </motion.p>

            <motion.h1
              variants={HERO_ITEM}
              className="text-[clamp(3.25rem,8.4vw,5.65rem)] font-bold leading-[0.98] tracking-[-0.036em] mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span>{profile.firstName}</span>{' '}
              <br className="hidden sm:block" />
              <span className="editorial-serif gradient-text font-normal text-[1.12em]">
                {profile.lastName}
              </span>
            </motion.h1>

            <motion.p variants={HERO_ITEM} className="font-mono text-[13px] sm:text-[14px] text-[--text-dim] mb-5 font-medium leading-relaxed">
              {profile.heroSubtitle}
            </motion.p>

            <motion.div variants={HERO_ITEM}>
              <TypedRole roles={roles} />
            </motion.div>

            <motion.p variants={HERO_ITEM} className="text-[16.5px] sm:text-[17.5px] font-normal leading-[1.76] max-w-xl mb-6 text-[--text-muted]">
              {profile.heroBio}
            </motion.p>

            {/* Core Architectural Pillar Chips */}
            <motion.div variants={HERO_ITEM} className="flex flex-wrap gap-2.5 mb-7">
              {[
                { label: 'System Design', tone: 'var(--c-1)' },
                { label: 'LLM Engineering', tone: 'var(--c-2)' },
                { label: 'Hybrid RAG', tone: 'var(--c-3)' },
                { label: 'Agentic AI', tone: 'var(--c-5)' },
              ].map(p => (
                <motion.a
                  key={p.label}
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                  href="#architecture"
                  onClick={handleScroll('architecture')}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-mono font-bold hover:border-[--accent-line]"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ background: p.tone }} />
                  {p.label}
                </motion.a>
              ))}
            </motion.div>

            {/* 3D Bento Stat Ribbon */}
            <motion.div variants={HERO_ITEM}>
              <SpatialCard3D
                intensity={5}
                lift={-2}
                className="glass-card atelier-reticle grid grid-cols-3 divide-x divide-[--border] mb-8 max-w-lg overflow-hidden"
              >
                {profile.stats.map((st, idx) => (
                  <div key={idx} className="px-3 py-4 text-center cursor-default relative z-10">
                    <div
                      className="text-2xl sm:text-[31px] font-bold tracking-tight gradient-text"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {st.value}
                    </div>
                    <div className="text-[10.5px] sm:text-[11px] font-mono uppercase tracking-[0.13em] text-[--text-dim] mt-1 font-semibold">
                      {st.label}
                    </div>
                  </div>
                ))}
              </SpatialCard3D>
            </motion.div>

            {/* CTAs */}
            <motion.div variants={HERO_ITEM} className="flex flex-wrap gap-3 mb-8 items-center">
              <motion.a
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href="#contact"
                onClick={handleScroll('contact')}
                className="btn btn-primary text-[14.5px] sm:text-[15.5px] font-bold py-3.5 px-6"
              >
                Start a Project <span aria-hidden="true">↗</span>
              </motion.a>
              <motion.a
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href="#architecture"
                onClick={handleScroll('architecture')}
                className="btn btn-ghost text-[14px] sm:text-[14.5px] font-semibold py-3.5 px-5 font-mono"
              >
                3D Blueprints
              </motion.a>
              <motion.a
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href="#projects"
                onClick={handleScroll('projects')}
                className="btn btn-ghost text-[14px] sm:text-[14.5px] font-semibold py-3.5 px-5 font-mono"
              >
                Case Studies
              </motion.a>
            </motion.div>

            {/* Social Links */}
            <motion.div variants={HERO_ITEM} className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-[0.2em] font-mono font-extrabold text-[--text-dim] flex-shrink-0">
                Connect
              </span>
              <span className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              {socials.map(s => (
                <motion.a
                  key={s.name}
                  whileHover={{ y: -3, scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-lg glass-card grid place-items-center text-[--text-muted] hover:text-[--accent]"
                >
                  <SocialIcon name={s.name} />
                </motion.a>
              ))}
            </motion.div>
          </motion.div>

          {/* RIGHT SPATIAL STAGE */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: ATELIER_EASE }}
            className="order-2 flex flex-col items-center gap-8"
          >
            <HeroAvatar3D />
            <div className="w-full">
              <TerminalWindow />
            </div>
          </motion.div>
        </div>
      </div>

      <a
        href="#about"
        onClick={handleScroll('about')}
        className="absolute bottom-5 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 group"
        aria-label="Scroll to About section"
      >
        <span className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-[--text-dim] group-hover:text-[--accent] transition-colors">
          scroll
        </span>
        <span
          className="w-5 h-8 rounded-full flex items-start justify-center pt-1.5"
          style={{ border: '1px solid var(--border-hi)' }}
        >
          <span
            className="w-[3px] h-2 rounded-full animate-bounce-slow"
            style={{ background: 'var(--accent)' }}
          />
        </span>
      </a>
    </section>
  )
}
