'use client'
import { useEffect, useRef } from 'react'

interface SphereTag {
  label: string
  catIndex: number
  x: number
  y: number
  z: number
}

const SPHERE_SKILLS: Array<{ label: string; cat: number }> = [
  { label: 'System Design', cat: 0 },
  { label: 'Distributed AI', cat: 0 },
  { label: 'Circuit Breaker', cat: 0 },
  { label: 'Redis Cache', cat: 0 },
  { label: 'Load Sharding', cat: 0 },
  { label: 'LangGraph', cat: 1 },
  { label: 'Agentic AI', cat: 1 },
  { label: 'Supervisor DAG', cat: 1 },
  { label: 'Pydantic V2', cat: 1 },
  { label: 'Tool Calling', cat: 1 },
  { label: 'LiteLLM', cat: 2 },
  { label: 'vLLM Serving', cat: 2 },
  { label: 'OpenAI / Claude', cat: 2 },
  { label: 'SSE Streams', cat: 2 },
  { label: 'Hybrid RAG', cat: 3 },
  { label: 'BM25 + RRF', cat: 3 },
  { label: 'Qdrant HNSW', cat: 3 },
  { label: 'Cohere Rerank', cat: 3 },
  { label: 'Pinecone', cat: 3 },
  { label: 'Ragas Evals', cat: 4 },
  { label: 'Guardrails', cat: 4 },
  { label: 'Langfuse', cat: 4 },
  { label: 'OpenTelemetry', cat: 4 },
  { label: 'Python 3.12', cat: 5 },
  { label: 'FastAPI', cat: 5 },
  { label: 'AsyncIO', cat: 5 },
  { label: 'Celery', cat: 5 },
  { label: 'PostgreSQL', cat: 5 },
  { label: 'Docker', cat: 5 },
  { label: 'Django DRF', cat: 5 },
]

const CAT_COLORS_DARK = ['#7b7eff', '#22d3ee', '#a78bfa', '#34d399', '#f472b6', '#fbbf24']
const CAT_COLORS_LIGHT = ['#5554e8', '#0891b2', '#7c3aed', '#059669', '#db2777', '#d97706']

export default function SkillSphere3D({ activeCategory }: { activeCategory: number | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeCatRef = useRef<number | null>(activeCategory)

  useEffect(() => {
    activeCatRef.current = activeCategory
  }, [activeCategory])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let animId = 0

    const n = SPHERE_SKILLS.length
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const tags: SphereTag[] = SPHERE_SKILLS.map((item, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const radiusAtY = Math.sqrt(1 - y * y)
      const theta = goldenAngle * i
      return {
        label: item.label,
        catIndex: item.cat,
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY,
      }
    })

    const edges: [number, number][] = []
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const d = Math.hypot(tags[i].x - tags[j].x, tags[i].y - tags[j].y, tags[i].z - tags[j].z)
        if (d < 0.68) edges.push([i, j])
      }
    }

    const rot = {
      x: 0.18,
      y: 0,
      vx: 0.002,
      vy: 0.0065,
      dragging: false,
      lastX: 0,
      lastY: 0,
    }

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect()
      width = rect ? rect.width : 480
      height = 380
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    const onPointerDown = (e: PointerEvent) => {
      rot.dragging = true
      rot.lastX = e.clientX
      rot.lastY = e.clientY
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!rot.dragging) {
        const rect = canvas.getBoundingClientRect()
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
          const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
          rot.vy = nx * 0.014
          rot.vx = -ny * 0.01
        }
        return
      }
      const dx = e.clientX - rot.lastX
      const dy = e.clientY - rot.lastY
      rot.lastX = e.clientX
      rot.lastY = e.clientY
      rot.y += dx * 0.009
      rot.x += dy * 0.009
      rot.vy = dx * 0.002
      rot.vx = dy * 0.002
    }

    const onPointerUp = () => {
      rot.dragging = false
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })

    let isInView = true

    const render = () => {
      if (!isInView) return
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')
      const palette = isDark ? CAT_COLORS_DARK : CAT_COLORS_LIGHT
      const activeCat = activeCatRef.current

      if (!rot.dragging) {
        rot.y += rot.vy
        rot.x += rot.vx
        rot.vy = rot.vy * 0.98 + 0.0055 * 0.02
        rot.vx = rot.vx * 0.98 + 0.0015 * 0.02
      }

      const cx = width * 0.5
      const cy = height * 0.5
      const radius = Math.min(width, height) * 0.40
      const fov = 2.8

      const proj = tags.map(t => {
        const cosY = Math.cos(rot.y), sinY = Math.sin(rot.y)
        const x1 = t.x * cosY - t.z * sinY
        const z1 = t.z * cosY + t.x * sinY

        const cosX = Math.cos(rot.x), sinX = Math.sin(rot.x)
        const y2 = t.y * cosX - z1 * sinX
        const z2 = z1 * cosX + t.y * sinX

        const scale = fov / (fov + z2)
        return {
          ...t,
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          scale,
        }
      })

      for (const [i, j] of edges) {
        const p1 = proj[i]
        const p2 = proj[j]
        const avgZ = (p1.z + p2.z) * 0.5
        if (avgZ > 0.65) continue
        const matchCat = activeCat !== null && (p1.catIndex === activeCat || p2.catIndex === activeCat)
        const baseAlpha = Math.max(0.03, (1 - avgZ) * (isDark ? 0.16 : 0.10))
        ctx.strokeStyle = matchCat
          ? palette[activeCat]
          : (isDark ? `rgba(123, 126, 255, ${baseAlpha.toFixed(3)})` : `rgba(85, 84, 232, ${baseAlpha.toFixed(3)})`)
        ctx.lineWidth = matchCat ? 1.4 : 0.85
        ctx.beginPath()
        ctx.moveTo(p1.sx, p1.sy)
        ctx.lineTo(p2.sx, p2.sy)
        ctx.stroke()
      }

      const sorted = [...proj].sort((a, b) => b.z - a.z)

      for (const p of sorted) {
        const isHighlighted = activeCat === null || p.catIndex === activeCat
        const depthAlpha = p.z > 0.28
          ? Math.max(0.10, (1.15 - p.z) * 0.32)
          : Math.max(0.28, Math.min(1, (1.3 - p.z) * 0.72))
        const finalAlpha = isHighlighted ? depthAlpha : depthAlpha * 0.22
        const color = palette[p.catIndex % palette.length]

        ctx.globalAlpha = finalAlpha
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 3.0 * p.scale, 0, Math.PI * 2)
        ctx.fill()

        const fontSize = Math.max(8.5, Math.round(10.5 * p.scale))
        ctx.font = `700 ${fontSize}px ui-monospace, monospace`
        ctx.textAlign = 'center'
        ctx.fillStyle = isHighlighted
          ? (p.z < 0 ? (isDark ? '#f8fafc' : '#0f172a') : color)
          : (isDark ? '#64748b' : '#94a3b8')
        ctx.fillText(p.label, p.sx, p.sy - 7 * p.scale)
      }
      ctx.globalAlpha = 1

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
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  return (
    <div className="bento-card h-full">
      <div className="bento-card-inner p-6 flex flex-col justify-between h-full">
        <div className="flex items-start justify-between gap-2 relative z-10">
          <div>
            <p className="bento-kicker">TOOLBOX</p>
            <h3 className="text-lg font-semibold tracking-tight text-[--text] mt-1">
              The stack I reach for
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[--text-dim]">
            Drag or hover 3D
          </span>
        </div>
        <div className="relative w-full h-[320px] cursor-grab active:cursor-grabbing z-10">
          <canvas ref={canvasRef} className="block w-full h-full touch-none" />
        </div>
      </div>
    </div>
  )
}
