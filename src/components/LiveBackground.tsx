'use client'
import { useEffect, useRef, memo } from 'react'
import { useTheme } from '@/context/ThemeContext'

interface ConstellationNode {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  colorIdx: number
  isHub: boolean
}

interface SignalPulse {
  fromIdx: number
  toIdx: number
  progress: number
  speed: number
  colorIdx: number
}

/**
 * LiveBackground v2 (Lightweight Edition):
 * - 14 nodes desktop / 8 mobile (~91 pair checks, <0.04ms)
 * - Throttled to ~24fps to maximize scrolling speed & battery life
 * - Clean dot-constellation mesh without cluttered floating text labels
 */
function LiveBackgroundComponent() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const isDarkRef = useRef(isDark)

  useEffect(() => {
    isDarkRef.current = isDark
  }, [isDark])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let animFrame = 0
    let isVisible = true

    let nodes: ConstellationNode[] = []
    let pulses: SignalPulse[] = []
    let maxDist = 210
    let pulseTimer = 0

    const initCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight

      canvas.width = width
      canvas.height = height
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      const isMobile = width < 768
      maxDist = isMobile ? 140 : 210
      const count = isMobile ? 8 : 14
      const hubCount = isMobile ? 3 : 5

      nodes = []
      for (let i = 0; i < count; i++) {
        const isHub = i < hubCount
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          radius: isHub ? 2.6 : 1.7,
          colorIdx: i % 3,
          isHub,
        })
      }
      pulses = []
    }

    initCanvas()
    window.addEventListener('resize', initCanvas, { passive: true })

    const handleVisibilityChange = () => {
      isVisible = !document.hidden
      if (isVisible && !prefersReducedMotion) {
        lastTime = performance.now()
        animFrame = requestAnimationFrame(render)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    let lastTime = performance.now()
    let lastDraw = 0

    const render = (now: number) => {
      if (!isVisible) return

      // ~24fps cap keeps CPU & GPU idle for smooth 60/120fps scrolling
      if (!prefersReducedMotion && now - lastDraw < 40) {
        animFrame = requestAnimationFrame(render)
        return
      }
      lastDraw = now

      const dt = Math.min(now - lastTime, 60)
      lastTime = now
      const step = dt / 16.666

      ctx.clearRect(0, 0, width, height)
      const dark = isDarkRef.current

      const nodePalette = dark
        ? ['rgba(56, 189, 248, 0.72)', 'rgba(129, 140, 248, 0.65)', 'rgba(192, 132, 252, 0.58)']
        : ['rgba(37, 99, 235, 0.52)', 'rgba(79, 70, 229, 0.48)', 'rgba(124, 58, 237, 0.42)']

      const ringColor = dark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(37, 99, 235, 0.16)'
      const pulseColors = dark
        ? ['#38bdf8', '#818cf8', '#34d399']
        : ['#2563eb', '#4f46e5', '#059669']

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.x += n.vx * step
        n.y += n.vy * step

        if (n.x < -20) n.x = width + 20
        else if (n.x > width + 20) n.x = -20
        if (n.y < -20) n.y = height + 20
        else if (n.y > height + 20) n.y = -20
      }

      const connectedPairs: Array<[number, number]> = []
      ctx.lineWidth = 1

      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j]
          const dist = Math.hypot(n2.x - n1.x, n2.y - n1.y)

          if (dist < maxDist) {
            connectedPairs.push([i, j])
            const alpha = (1 - dist / maxDist) * (dark ? 0.11 : 0.08)
            ctx.strokeStyle = dark
              ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
              : `rgba(37, 99, 235, ${alpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(n1.x, n1.y)
            ctx.lineTo(n2.x, n2.y)
            ctx.stroke()
          }
        }
      }

      pulseTimer += step
      if (pulseTimer > 28 && connectedPairs.length > 0 && pulses.length < 5) {
        pulseTimer = 0
        const pair = connectedPairs[Math.floor(Math.random() * connectedPairs.length)]
        const flip = Math.random() > 0.5
        pulses.push({
          fromIdx: flip ? pair[0] : pair[1],
          toIdx: flip ? pair[1] : pair[0],
          progress: 0,
          speed: 0.011 + Math.random() * 0.009,
          colorIdx: Math.floor(Math.random() * 3),
        })
      }

      for (let p = pulses.length - 1; p >= 0; p--) {
        const pkt = pulses[p]
        pkt.progress += pkt.speed * step
        if (pkt.progress >= 1) {
          pulses.splice(p, 1)
          continue
        }
        const nFrom = nodes[pkt.fromIdx]
        const nTo = nodes[pkt.toIdx]
        if (!nFrom || !nTo) {
          pulses.splice(p, 1)
          continue
        }

        const px = nFrom.x + (nTo.x - nFrom.x) * pkt.progress
        const py = nFrom.y + (nTo.y - nFrom.y) * pkt.progress

        ctx.fillStyle = pulseColors[pkt.colorIdx]
        ctx.beginPath()
        ctx.arc(px, py, 2.0, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]

        if (n.isHub) {
          ctx.strokeStyle = ringColor
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.radius * 2.4, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.fillStyle = nodePalette[n.colorIdx]
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!prefersReducedMotion) {
        animFrame = requestAnimationFrame(render)
      }
    }

    if (prefersReducedMotion) {
      render(performance.now())
    } else {
      animFrame = requestAnimationFrame(render)
    }

    return () => {
      cancelAnimationFrame(animFrame)
      window.removeEventListener('resize', initCanvas)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Layer 1: GPU-Composited Celestial Studio Ambient Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 65% 50% at 18% 8%, rgba(37, 99, 235, 0.16) 0%, transparent 58%), ' +
              'radial-gradient(ellipse 55% 45% at 84% 16%, rgba(56, 189, 248, 0.11) 0%, transparent 55%), ' +
              'radial-gradient(circle at 20% 82%, rgba(129, 140, 248, 0.08) 0%, transparent 48%), ' +
              'radial-gradient(circle at 82% 86%, rgba(168, 85, 247, 0.07) 0%, transparent 48%)'
            : 'radial-gradient(ellipse 65% 50% at 15% 8%, rgba(37, 99, 235, 0.08) 0%, transparent 58%), ' +
              'radial-gradient(ellipse 55% 45% at 86% 14%, rgba(14, 165, 233, 0.07) 0%, transparent 55%), ' +
              'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.90) 0%, transparent 65%), ' +
              'radial-gradient(circle at 18% 85%, rgba(99, 102, 241, 0.06) 0%, transparent 48%), ' +
              'radial-gradient(circle at 85% 86%, rgba(124, 58, 237, 0.05) 0%, transparent 48%)',
        }}
      />

      {/* Layer 2: Precision Architectural Dot Matrix */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(148, 163, 184, 0.11) 1px, transparent 1px)'
            : 'radial-gradient(rgba(15, 23, 42, 0.065) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage: 'radial-gradient(ellipse 86% 78% at 50% 45%, #000 30%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(ellipse 86% 78% at 50% 45%, #000 30%, transparent 90%)',
        }}
      />

      {/* Layer 3: Lightweight Constellation Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none block"
      />
    </div>
  )
}

export default memo(LiveBackgroundComponent)
