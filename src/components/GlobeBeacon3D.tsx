'use client'
import { useEffect, useRef } from 'react'
import { SpatialCard3D } from './Spatial3D'

export default function GlobeBeacon3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const spinRef = useRef({
    rotY: -1.4,
    tilt: 0.28,
    vy: 0.0045,
    vx: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = 320
    const height = 220
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const dots: [number, number, number][] = []
    for (let lat = -70; lat <= 70; lat += 14) {
      const phi = (lat * Math.PI) / 180
      const count = Math.max(8, Math.floor(Math.cos(phi) * 28))
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2
        dots.push([
          Math.cos(phi) * Math.cos(theta),
          Math.sin(phi),
          Math.cos(phi) * Math.sin(theta),
        ])
      }
    }

    const hubs: Array<{ lat: number; lon: number; name: string; isHome?: boolean }> = [
      { lat: 23.81, lon: 90.41, name: 'Dhaka HQ', isHome: true },
      { lat: 37.77, lon: -122.41, name: 'San Francisco' },
      { lat: 51.50, lon: -0.12, name: 'London' },
      { lat: 1.35, lon: 103.82, name: 'Singapore' },
      { lat: 35.67, lon: 139.65, name: 'Tokyo' },
    ]

    const toVec = (lat: number, lon: number): [number, number, number] => {
      const phi = (-lat * Math.PI) / 180
      const theta = (lon * Math.PI) / 180
      return [
        Math.cos(phi) * Math.cos(theta),
        Math.sin(phi),
        Math.cos(phi) * Math.sin(theta),
      ]
    }

    const hubVecs = hubs.map(h => ({ ...h, vec: toVec(h.lat, h.lon) }))

    let animId = 0
    let isInView = true

    const render = (now: number) => {
      if (!isInView) return
      ctx.clearRect(0, 0, width, height)
      const isDark = document.documentElement.classList.contains('dark')
      const s = spinRef.current
      if (!s.dragging) {
        s.rotY += s.vy
        s.tilt = Math.max(-0.55, Math.min(0.65, s.tilt + s.vx))
        s.vy = s.vy * 0.96 + 0.0045 * 0.04
        s.vx *= 0.92
      }

      const cx = width / 2
      const cy = height / 2 + 6
      const r = 84

      const project = ([x, y, z]: [number, number, number]) => {
        const cosY = Math.cos(s.rotY), sinY = Math.sin(s.rotY)
        const x1 = x * cosY - z * sinY
        const z1 = z * cosY + x * sinY
        const cosX = Math.cos(s.tilt), sinX = Math.sin(s.tilt)
        const y2 = y * cosX - z1 * sinX
        const z2 = z1 * cosX + y * sinX
        return { sx: cx + x1 * r, sy: cy + y2 * r, z: z2 }
      }

      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(37, 99, 235, 0.24)'
      ctx.lineWidth = 1.2
      ctx.stroke()

      for (const d of dots) {
        const p = project(d)
        if (p.z > 0.15) continue
        const alpha = Math.max(0.12, (0.2 - p.z) * (isDark ? 0.55 : 0.42))
        ctx.fillStyle = isDark ? `rgba(203, 213, 225, ${alpha})` : `rgba(51, 65, 85, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, 1.35, 0, Math.PI * 2)
        ctx.fill()
      }

      const homeProj = project(hubVecs[0].vec)

      for (let i = 1; i < hubVecs.length; i++) {
        const target = project(hubVecs[i].vec)
        const midX = (homeProj.sx + target.sx) * 0.5
        const midY = Math.min(homeProj.sy, target.sy) - 26

        ctx.beginPath()
        ctx.moveTo(homeProj.sx, homeProj.sy)
        ctx.quadraticCurveTo(midX, midY, target.sx, target.sy)
        ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.42)' : 'rgba(79, 70, 229, 0.34)'
        ctx.lineWidth = 1.2
        ctx.stroke()

        const t = ((now * 0.0006 + i * 0.25) % 1)
        const px = (1 - t) * (1 - t) * homeProj.sx + 2 * (1 - t) * t * midX + t * t * target.sx
        const py = (1 - t) * (1 - t) * homeProj.sy + 2 * (1 - t) * t * midY + t * t * target.sy
        ctx.fillStyle = isDark ? '#38bdf8' : '#2563eb'
        ctx.beginPath()
        ctx.arc(px, py, 2.3, 0, Math.PI * 2)
        ctx.fill()
      }

      for (const h of hubVecs) {
        const p = project(h.vec)
        if (p.z > 0.35 && !h.isHome) continue
        ctx.fillStyle = h.isHome ? (isDark ? '#34d399' : '#059669') : (isDark ? '#38bdf8' : '#2563eb')
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, h.isHome ? 4 : 2.5, 0, Math.PI * 2)
        ctx.fill()

        if (h.isHome) {
          const pulseR = 4 + ((now * 0.012) % 12)
          ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.52)' : 'rgba(5, 150, 105, 0.45)'
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.arc(p.sx, p.sy, pulseR, 0, Math.PI * 2)
          ctx.stroke()

          ctx.font = '700 10px ui-monospace, monospace'
          ctx.fillStyle = isDark ? '#34d399' : '#059669'
          ctx.fillText('● DHAKA, BD (UTC+6)', p.sx + 8, p.sy + 3)
        }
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
    }
  }, [])

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    spinRef.current.dragging = true
    spinRef.current.lastX = e.clientX
    spinRef.current.lastY = e.clientY
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!spinRef.current.dragging) return
    const dx = e.clientX - spinRef.current.lastX
    const dy = e.clientY - spinRef.current.lastY
    spinRef.current.lastX = e.clientX
    spinRef.current.lastY = e.clientY
    spinRef.current.rotY += dx * 0.01
    spinRef.current.tilt = Math.max(-0.55, Math.min(0.65, spinRef.current.tilt + dy * 0.008))
    spinRef.current.vy = dx * 0.0018
    spinRef.current.vx = dy * 0.0012
  }

  const onPointerUp = () => {
    spinRef.current.dragging = false
  }

  return (
    <SpatialCard3D
      reveal
      intensity={4.5}
      lift={-2}
      className="glass-card spotlight atelier-reticle p-4 flex items-center justify-between gap-4 overflow-hidden"
    >
      <div className="space-y-1.5 pl-1 relative z-10">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[--accent]">
          <span className="status-dot" />
          Global Remote Telemetry
        </div>
        <div className="text-[15px] font-extrabold" style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}>
          Dhaka, BD → Worldwide
        </div>
        <p className="text-[13px] font-semibold text-[--text-muted] leading-snug max-w-[220px]">
          Shipping production AI &amp; distributed systems for teams across US, EU &amp; APAC timezones.
        </p>
        <div className="text-[10px] font-mono uppercase tracking-wider text-[--text-dim]">
          Drag globe to orbit
        </div>
      </div>
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="w-[160px] h-[110px] sm:w-[200px] sm:h-[135px] flex-shrink-0 cursor-grab active:cursor-grabbing touch-none relative z-10"
        aria-label="Interactive 3D global remote network globe"
      />
    </SpatialCard3D>
  )
}
