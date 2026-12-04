'use client'
import { useRef, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeImageSrc } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import me from '../../images/professional-mehedi.png'

export interface TechBadgeItem {
  label: string
  angle: number
  index: number
  delay: number
  isSpecial?: boolean
}

export const TECH_STACK: TechBadgeItem[] = [
  { label: 'System Design', angle: -35, index: 0, delay: 0 },
  { label: 'LangGraph',     angle:  25, index: 1, delay: 0.5 },
  { label: 'LLM Gateways',  angle:  85, index: 2, delay: 1.0 },
  { label: 'Hybrid RAG',    angle: 145, index: 3, delay: 1.5 },
  { label: 'FastAPI',       angle: 205, index: 4, delay: 2.0 },
  { label: 'Agentic AI',    angle: 265, index: 5, delay: 2.5, isSpecial: true },
]

function GeodesicCoreCanvas({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ nx: number; ny: number }>
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const size = 400
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const t = (1 + Math.sqrt(5)) / 2
    const rawVertices = [
      [-1,  t,  0], [ 1,  t,  0], [-1, -t,  0], [ 1, -t,  0],
      [ 0, -1,  t], [ 0,  1,  t], [ 0, -1, -t], [ 0,  1, -t],
      [ t,  0, -1], [ t,  0,  1], [-t,  0, -1], [-t,  0,  1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z)
      return [x / len, y / len, z / len] as [number, number, number]
    })

    const edges: [number, number][] = []
    for (let i = 0; i < rawVertices.length; i++) {
      for (let j = i + 1; j < rawVertices.length; j++) {
        const d = Math.hypot(
          rawVertices[i][0] - rawVertices[j][0],
          rawVertices[i][1] - rawVertices[j][1],
          rawVertices[i][2] - rawVertices[j][2]
        )
        if (d < 1.15) edges.push([i, j])
      }
    }

    const innerOct: [number, number, number][] = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
    ]
    const innerEdges: [number, number][] = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ]

    let animId = 0
    let isInView = true
    let angleY = 0
    let angleX = 0.35
    let lastDraw = 0

    const projectSet = (
      pts: [number, number, number][],
      aY: number,
      aX: number,
      rad: number,
      cx: number,
      cy: number
    ) => {
      const cosY = Math.cos(aY), sinY = Math.sin(aY)
      const cosX = Math.cos(aX), sinX = Math.sin(aX)
      return pts.map(([vx, vy, vz]) => {
        const x1 = vx * cosY - vz * sinY
        const z1 = vz * cosY + vx * sinY
        const y2 = vy * cosX - z1 * sinX
        const z2 = z1 * cosX + vy * sinX
        const scale = 2.8 / (2.8 + z2)
        return {
          sx: cx + x1 * rad * scale,
          sy: cy + y2 * rad * scale,
          z: z2,
          scale,
        }
      })
    }

    const render = (now: number) => {
      if (!isInView) return
      if (!prefersReduced && now - lastDraw < 30) {
        animId = requestAnimationFrame(render)
        return
      }
      lastDraw = now

      ctx.clearRect(0, 0, size, size)
      const isDark = document.documentElement.classList.contains('dark')
      const { nx, ny } = pointerRef.current
      angleY += 0.009 + nx * 0.014
      angleX += 0.0045 + ny * 0.009

      const cx = size * 0.5
      const cy = size * 0.5

      const proj = projectSet(rawVertices, angleY, angleX, 168, cx, cy)
      const projInner = projectSet(innerOct, -angleY * 1.25, angleX * 0.85, 126, cx, cy)

      ctx.lineWidth = 1.15
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(37, 99, 235, 0.18)'
      ctx.beginPath()
      for (const [i, j] of edges) {
        ctx.moveTo(proj[i].sx, proj[i].sy)
        ctx.lineTo(proj[j].sx, proj[j].sy)
      }
      ctx.stroke()

      ctx.lineWidth = 1.0
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.22)' : 'rgba(79, 70, 229, 0.16)'
      ctx.beginPath()
      for (const [i, j] of innerEdges) {
        ctx.moveTo(projInner[i].sx, projInner[i].sy)
        ctx.lineTo(projInner[j].sx, projInner[j].sy)
      }
      ctx.stroke()

      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.82)' : 'rgba(37, 99, 235, 0.72)'
      for (const p of proj) {
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 2.3 * p.scale, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = isDark ? 'rgba(167, 139, 250, 0.76)' : 'rgba(124, 58, 237, 0.62)'
      for (const p of projInner) {
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 1.9 * p.scale, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(render)
      }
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
    }
  }, [pointerRef])

  return (
    <canvas
      ref={canvasRef}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] pointer-events-none"
      aria-hidden="true"
    />
  )
}

function OrbitingBadge({ item }: { item: TechBadgeItem }) {
  const rad = (item.angle * Math.PI) / 180
  const x = 50 + 50 * Math.cos(rad)
  const y = 50 + 50 * Math.sin(rad)

  return (
    <div
      className="hero-orbit-counter absolute pointer-events-auto"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <div
        style={{
          animation: `badgeFloat ${4.2 + item.index * 0.35}s ease-in-out ${item.delay}s infinite`,
        }}
      >
        <span
          className={`skill-pill orbit-pill orbit-pill-${item.index} inline-flex items-center gap-2 text-[11px] sm:text-[12px] px-3.5 py-1.5 whitespace-nowrap`}
        >
          {item.isSpecial ? (
            <span className="relative flex h-2 w-2 flex-shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: 'var(--emerald)' }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: 'var(--emerald)' }} />
            </span>
          ) : (
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: 'var(--dot, var(--accent))', boxShadow: '0 0 8px var(--dot, var(--accent))' }}
              aria-hidden="true"
            />
          )}
          <span className="font-semibold tracking-tight">{item.label}</span>
        </span>
      </div>
    </div>
  )
}

export default function HeroAvatar3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ nx: 0, ny: 0 })
  const { db } = usePortfolioData()
  const { profile } = db

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springConfig = { stiffness: 180, damping: 24 }
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig)
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig)

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(nx)
    mouseY.set(ny)
    pointerRef.current.nx = nx
    pointerRef.current.ny = ny
  }, [mouseX, mouseY])

  const handlePointerLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
    pointerRef.current.nx = 0
    pointerRef.current.ny = 0
  }, [mouseX, mouseY])

  const customAvatar =
    profile.avatarImage && profile.avatarImage !== '/images/professional-mehedi.png'
      ? safeImageSrc(profile.avatarImage, '/images/professional-mehedi.png')
      : null

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.94, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, ease: ATELIER_EASE }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-orbit-stage relative flex flex-col items-center w-full pt-8 sm:pt-10 select-none"
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative flex flex-col items-center"
      >
        <div
          className="relative w-52 h-52 sm:w-60 sm:h-60 lg:w-64 lg:h-64"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Layer 0: Interactive 3D Geodesic Core */}
          <GeodesicCoreCanvas pointerRef={pointerRef} />

          {/* Layer 1: Subtle Ambient Back-Glow & Precision Sonar Pulse */}
          <div
            className="absolute -inset-6 rounded-full pointer-events-none opacity-45 blur-2xl"
            style={{
              background: 'radial-gradient(circle, rgb(var(--accent-rgb) / 0.35) 0%, rgb(var(--cyber-rgb) / 0.22) 55%, transparent 75%)',
            }}
            aria-hidden="true"
          />
          <div
            className="hero-sonar-ring absolute -inset-5 rounded-full pointer-events-none"
            style={{ border: '1px solid rgb(var(--accent-rgb) / 0.32)' }}
            aria-hidden="true"
          />

          {/* Layer 2: Circular Spinning Prismatic Energy Halo */}
          <div
            className="absolute -inset-3.5 rounded-full animate-spin-slow pointer-events-none opacity-80"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0deg, var(--accent) 90deg, var(--cyber) 180deg, transparent 260deg, var(--signal) 330deg, transparent 360deg)',
              maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
              WebkitMaskImage: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1.5px))',
            }}
            aria-hidden="true"
          />

          {/* Layer 3: Precision Orbital Track */}
          <div
            className="absolute rounded-full border border-dashed animate-spin-slow pointer-events-none"
            style={{
              inset: '-46px',
              borderColor: 'rgb(var(--accent-rgb) / 0.26)',
            }}
            aria-hidden="true"
          >
            <span
              className="absolute w-2.5 h-2.5 rounded-full -top-1.5 left-1/2 -translate-x-1/2"
              style={{ background: 'var(--accent)', boxShadow: '0 0 12px var(--accent)' }}
            />
            <span
              className="absolute w-2 h-2 rounded-full -bottom-1 left-1/2 -translate-x-1/2"
              style={{ background: 'var(--signal)', boxShadow: '0 0 10px var(--signal)' }}
            />
          </div>

          {/* Layer 4: Sculpted 3D Portrait Frame */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-full h-full rounded-[30px] overflow-hidden hero-photo-ring cursor-pointer group"
            style={{
              border: '2px solid var(--border-hi)',
              boxShadow: 'var(--sh-3), 0 0 0 6px rgb(var(--accent-rgb) / 0.10)',
              transform: 'translateZ(30px)',
            }}
          >
            {customAvatar ? (
              <Image
                src={customAvatar}
                alt={`${profile.name} — ${profile.currentRole}`}
                fill
                priority
                unoptimized
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width:640px) 208px, (max-width:1024px) 240px, 256px"
              />
            ) : (
              <Image
                src={me}
                alt={`${profile.name} — ${profile.currentRole}`}
                fill
                priority
                fetchPriority="high"
                quality={90}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width:640px) 208px, (max-width:1024px) 240px, 256px"
              />
            )}

            <div
              className="absolute inset-0 pointer-events-none opacity-20 group-hover:opacity-35 transition-opacity"
              style={{
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.22) 0%, transparent 50%, rgba(129, 140, 248, 0.22) 100%)',
              }}
              aria-hidden="true"
            />
          </motion.div>

          {/* Layer 6: Clean Wide Orbit Track (zero overlap with portrait or nameplate) */}
          <div
            className="hero-orbit-ring absolute pointer-events-none"
            style={{ inset: '-56px' }}
          >
            {TECH_STACK.map(item => (
              <OrbitingBadge key={item.label} item={item} />
            ))}
          </div>
        </div>

        {/* Executive Nameplate below the outer orbital track */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="relative z-10 mt-14 sm:mt-16 px-6 py-3 glass-card border-beam atelier-reticle text-center"
          style={{
            borderColor: 'var(--border-hi)',
            boxShadow: 'var(--sh-3)',
            transform: 'translateZ(46px)',
          }}
        >
          <div className="flex items-center justify-center gap-2 mb-0.5">
            <span className="status-dot" aria-hidden="true" />
            <span
              className="font-bold text-[15px] sm:text-[16px] tracking-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
            >
              {profile.name}
            </span>
            <svg className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--accent)' }} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
          </div>
          <div
            className="font-mono text-[11px] sm:text-[12px] font-semibold tracking-wide"
            style={{ color: 'var(--accent)' }}
          >
            {profile.currentRole} @ {profile.currentCompany}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
