'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface AgentNode3D {
  id: string
  label: string
  role: string
  metric: string
  desc: string
  x: number
  y: number
  z: number
  color: string
}

const AGENT_NODES: AgentNode3D[] = [
  {
    id: 'supervisor',
    label: 'Supervisor DAG',
    role: 'Central State Router',
    metric: '99.4% Convergence',
    desc: 'Pydantic-typed LangGraph state orchestrator routing tasks across specialized workers with strict step budgets.',
    x: 0,
    y: 0,
    z: 0,
    color: '#38bdf8',
  },
  {
    id: 'rag',
    label: 'Hybrid RAG Engine',
    role: 'BM25 + Dense + Rerank',
    metric: '38ms p95 · 97.4% Recall',
    desc: 'Reciprocal Rank Fusion over Qdrant dense embeddings and lexical BM25, filtered by Cross-Encoder reranking.',
    x: 1.05,
    y: 0.45,
    z: 0.55,
    color: '#818cf8',
  },
  {
    id: 'sandbox',
    label: 'Tool Sandbox',
    role: 'Isolated Code & SQL',
    metric: '99.1% Schema Valid',
    desc: 'Self-healing tool execution runtime with Pydantic V2 validation, idempotency guards, and error reflection loops.',
    x: -1.05,
    y: 0.5,
    z: 0.45,
    color: '#a78bfa',
  },
  {
    id: 'evals',
    label: 'Ragas & Judge CI',
    role: 'Continuous Evaluation',
    metric: '500+ Golden Cases',
    desc: 'Automated Faithfulness, Answer Relevance, and Context Precision scoring gating every pull request.',
    x: 0.85,
    y: -0.68,
    z: -0.6,
    color: '#c084fc',
  },
  {
    id: 'guardrails',
    label: 'NeMo Guardrails',
    role: 'Security & PII Shield',
    metric: '99.8% Injection Block',
    desc: 'Multi-tier defense against indirect prompt injection, jailbreaks, and sensitive PII leakage at the wire.',
    x: -0.9,
    y: -0.62,
    z: -0.55,
    color: '#34d399',
  },
  {
    id: 'gateway',
    label: 'LiteLLM Gateway',
    role: 'Multi-Model Failover',
    metric: '99.99% Uptime SLA',
    desc: 'Latency-based routing across OpenAI, Anthropic Claude, and AWS Bedrock with Redis semantic caching.',
    x: 0,
    y: 1.08,
    z: -0.75,
    color: '#2dd4bf',
  },
]

const EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 3], [2, 4], [5, 1], [5, 2], [3, 4],
]

export default function AgenticHolodeck3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [selectedId, setSelectedId] = useState<string>('supervisor')
  const [autoRotate, setAutoRotate] = useState(true)

  const rotRef = useRef({ x: 0.24, y: 0.45, vx: 0, vy: 0.0055, dragging: false, lastX: 0, lastY: 0 })
  const projectedRef = useRef<Array<{ id: string; sx: number; sy: number; r: number; z: number }>>([])
  const selectedRef = useRef(selectedId)
  const autoRotateRef = useRef(autoRotate)

  useEffect(() => {
    selectedRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    autoRotateRef.current = autoRotate
  }, [autoRotate])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let animId = 0

    const pulses = EDGES.map(([from, to], idx) => ({
      from,
      to,
      t: (idx * 0.19) % 1,
      speed: 0.006 + (idx % 3) * 0.0025,
    }))

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 540
      height = 340
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    let isInView = true

    const render = (now: number) => {
      if (!isInView) return
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')
      const rot = rotRef.current

      if (!rot.dragging) {
        if (autoRotateRef.current) {
          rot.y += 0.0055
          rot.x = 0.22 + Math.sin(now * 0.0007) * 0.12
        } else {
          rot.y += rot.vy
          rot.x += rot.vx
          rot.vy *= 0.94
          rot.vx *= 0.94
        }
      }

      const cx = width * 0.5
      const cy = height * 0.5
      const scaleRadius = Math.min(width, height) * 0.34
      const fov = 3.0

      const proj = AGENT_NODES.map(n => {
        const cosY = Math.cos(rot.y), sinY = Math.sin(rot.y)
        const x1 = n.x * cosY - n.z * sinY
        const z1 = n.z * cosY + n.x * sinY

        const cosX = Math.cos(rot.x), sinX = Math.sin(rot.x)
        const y2 = n.y * cosX - z1 * sinX
        const z2 = z1 * cosX + n.y * sinX

        const persp = fov / (fov + z2)
        const sx = cx + x1 * scaleRadius * persp
        const sy = cy + y2 * scaleRadius * persp
        const r = (n.id === 'supervisor' ? 16 : 11.5) * persp

        return { ...n, sx, sy, z: z2, persp, r }
      })

      projectedRef.current = proj.map(p => ({ id: p.id, sx: p.sx, sy: p.sy, r: p.r + 12, z: p.z }))

      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(1, Math.max(0.28, Math.abs(Math.sin(rot.x)) * 0.65 + 0.25))
      ctx.beginPath()
      ctx.arc(0, 0, scaleRadius * 1.12, 0, Math.PI * 2)
      ctx.strokeStyle = isDark ? 'rgba(123, 126, 255, 0.20)' : 'rgba(85, 84, 232, 0.16)'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 6])
      ctx.stroke()
      ctx.restore()

      for (const [i, j] of EDGES) {
        const p1 = proj[i]
        const p2 = proj[j]
        const isHighlighted = p1.id === selectedRef.current || p2.id === selectedRef.current
        const alpha = isHighlighted ? (isDark ? 0.65 : 0.50) : (isDark ? 0.18 : 0.14)

        ctx.strokeStyle = isHighlighted
          ? (isDark ? '#7b7eff' : '#5554e8')
          : (isDark ? `rgba(161, 161, 170, ${alpha})` : `rgba(82, 82, 91, ${alpha})`)
        ctx.lineWidth = isHighlighted ? 1.8 : 1.1
        ctx.beginPath()
        ctx.moveTo(p1.sx, p1.sy)
        ctx.lineTo(p2.sx, p2.sy)
        ctx.stroke()
      }

      for (const pulse of pulses) {
        pulse.t = (pulse.t + pulse.speed) % 1
        const p1 = proj[pulse.from]
        const p2 = proj[pulse.to]
        const px = p1.sx + (p2.sx - p1.sx) * pulse.t
        const py = p1.sy + (p2.sy - p1.sy) * pulse.t

        ctx.fillStyle = isDark ? '#22d3ee' : '#5554e8'
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }

      const sorted = [...proj].sort((a, b) => b.z - a.z)

      for (const node of sorted) {
        const isSel = node.id === selectedRef.current

        if (isSel) {
          const halo = ctx.createRadialGradient(node.sx, node.sy, 2, node.sx, node.sy, node.r * 2.8)
          halo.addColorStop(0, isDark ? 'rgba(123, 126, 255, 0.44)' : 'rgba(85, 84, 232, 0.28)')
          halo.addColorStop(1, 'transparent')
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(node.sx, node.sy, node.r * 2.8, 0, Math.PI * 2)
          ctx.fill()
        }

        const sphereGrad = ctx.createRadialGradient(
          node.sx - node.r * 0.3,
          node.sy - node.r * 0.3,
          node.r * 0.1,
          node.sx,
          node.sy,
          node.r
        )
        sphereGrad.addColorStop(0, '#ffffff')
        sphereGrad.addColorStop(0.35, node.color)
        sphereGrad.addColorStop(1, isDark ? '#09090b' : '#18181b')

        ctx.fillStyle = sphereGrad
        ctx.beginPath()
        ctx.arc(node.sx, node.sy, node.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.lineWidth = isSel ? 2.2 : 1.2
        ctx.strokeStyle = isSel ? '#ffffff' : (isDark ? 'rgba(255,255,255,0.32)' : '#18181b')
        ctx.stroke()

        ctx.font = `${isSel ? '700' : '600'} ${Math.round(11 * node.persp)}px ui-monospace, monospace`
        ctx.textAlign = 'center'
        ctx.fillStyle = isSel
          ? (isDark ? '#7b7eff' : '#5554e8')
          : (isDark ? 'rgba(244, 244, 245, 0.88)' : 'rgba(9, 9, 11, 0.88)')
        ctx.fillText(node.label, node.sx, node.sy + node.r + 14)
      }

      animId = requestAnimationFrame(render)
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting
        if (isInView) {
          cancelAnimationFrame(animId)
          animId = requestAnimationFrame(render)
        } else {
          cancelAnimationFrame(animId)
        }
      },
      { threshold: 0.05 }
    )
    obs.observe(canvas)

    return () => {
      obs.disconnect()
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const hit = [...projectedRef.current]
      .sort((a, b) => a.z - b.z)
      .find(n => Math.hypot(n.sx - x, n.sy - y) <= n.r + 6)

    if (hit) {
      setSelectedId(hit.id)
    }

    rotRef.current.dragging = true
    rotRef.current.lastX = e.clientX
    rotRef.current.lastY = e.clientY
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!rotRef.current.dragging) return
    const dx = e.clientX - rotRef.current.lastX
    const dy = e.clientY - rotRef.current.lastY
    rotRef.current.lastX = e.clientX
    rotRef.current.lastY = e.clientY
    rotRef.current.y += dx * 0.008
    rotRef.current.x = Math.max(-0.85, Math.min(0.85, rotRef.current.x + dy * 0.008))
    rotRef.current.vy = dx * 0.001
    rotRef.current.vx = dy * 0.001
  }

  const handlePointerUp = () => {
    rotRef.current.dragging = false
  }

  const activeNode = AGENT_NODES.find(n => n.id === selectedId) || AGENT_NODES[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="bento-card"
    >
      <div className="bento-card-inner p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5 relative z-10">
          <div>
            <p className="bento-kicker">INTERACTIVE 3D TOPOLOGY</p>
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight mt-1 text-[--text]">
              Multi-Agent &amp; Hybrid RAG Holodeck
            </h3>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono text-[--text-dim] hidden sm:inline">
              Drag to orbit · Click nodes
            </span>
            <button
              type="button"
              onClick={() => setAutoRotate(v => !v)}
              className="px-3 py-1.5 rounded-full text-xs font-mono font-semibold transition-colors cursor-pointer"
              style={{
                background: autoRotate ? 'var(--accent-soft)' : 'var(--card)',
                color: autoRotate ? 'var(--brand)' : 'var(--text-muted)',
                border: '1px solid var(--hairline-strong)',
              }}
            >
              {autoRotate ? '⟳ Orbit: ON' : '⏸ Orbit: PAUSED'}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-center relative z-10">
          <div
            className="lg:col-span-7 relative rounded-xl overflow-hidden cursor-grab active:cursor-grabbing"
            style={{
              background: 'color-mix(in srgb, var(--bg) 70%, transparent)',
              border: '1px solid var(--hairline)',
            }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="block w-full h-[320px] touch-none"
            />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between pointer-events-none text-[11px] font-mono text-[--text-dim]">
              <span>3D Spatial DAG Projection</span>
              <span style={{ color: 'var(--brand)' }}>Active: {activeNode.label}</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {AGENT_NODES.map(node => {
                const on = node.id === selectedId
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className="text-left px-3 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer flex items-center gap-2"
                    style={{
                      background: on ? 'var(--accent-soft)' : 'color-mix(in srgb, var(--card) 55%, transparent)',
                      border: `1px solid ${on ? 'var(--accent-line)' : 'var(--hairline)'}`,
                      color: on ? 'var(--text)' : 'var(--text-muted)',
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: node.color, boxShadow: on ? `0 0 8px ${node.color}` : 'none' }}
                    />
                    <span className="truncate">{node.label}</span>
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="p-4 sm:p-5 rounded-xl"
                style={{
                  background: 'color-mix(in srgb, var(--card) 60%, transparent)',
                  border: '1px solid var(--hairline)',
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider" style={{ color: activeNode.color }}>
                    {activeNode.role}
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold"
                    style={{
                      background: 'var(--accent-soft)',
                      color: 'var(--brand)',
                      border: '1px solid var(--accent-line)',
                    }}
                  >
                    {activeNode.metric}
                  </span>
                </div>
                <h4 className="text-base font-bold mb-1.5 text-[--text]">
                  {activeNode.label}
                </h4>
                <p className="text-[13.5px] leading-relaxed text-[--text-muted]">
                  {activeNode.desc}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
