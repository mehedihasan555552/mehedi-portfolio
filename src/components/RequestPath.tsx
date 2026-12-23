import type { Layer } from '@/data/architecture'

/**
 * A request drawn as light passing through four walls. It arrives scattered and leaves as one ray.
 * Wall thickness follows the time spent in that layer, on a log scale.
 */
const milliseconds = (latency: string) => (/^[\d.]+ms$/.test(latency) ? parseFloat(latency) : null)

/** Offsets of the rays entering each gap, as a share of the opening. */
const RAYS = [
  [-1, -0.74, -0.5, -0.24, 0.02, 0.28, 0.52, 0.76, 1],
  [-0.86, -0.5, -0.16, 0.2, 0.56, 0.88],
  [-0.72, -0.24, 0.26, 0.74],
  [-0.4, 0.4],
  [0],
]
const OPENING = [92, 66, 44, 25]
const SPREAD = [86, 56, 34, 15, 0]

const round = (n: number) => Math.round(n * 10) / 10

function Rays({ gap, from, to }: { gap: number; from: number; to: number }) {
  const next = SPREAD[gap]
  // Rays start spread out and land inside the next, smaller opening.
  const start = gap === 0 ? 150 : OPENING[gap - 1] * 0.8
  return (
    <path
      className="rays"
      data-gap={gap}
      style={{ animationDelay: `${gap * 150}ms` }}
      d={RAYS[gap].map(r => `M${from} ${round(221 + (gap === 4 ? 0 : r * start))}L${to} ${round(221 + r * next)}`).join('')}
    />
  )
}

function Slab({ x, t, r, ci }: { x: number; t: number; r: number; ci: boolean }) {
  const [dx, dy, top, bottom] = [112, 78, 110, 410]
  const right = x + t
  return (
    <g className={ci ? 'slab slab-ci' : 'slab'}>
      <path className="slab-top" d={`M${x} ${top}H${right}L${right + dx} ${top - dy}H${x + dx}Z`} />
      <path className="slab-side" d={`M${right} ${top}L${right + dx} ${top - dy}V${bottom - dy}L${right} ${bottom}Z`} />
      <path className="slab-front" d={`M${x} ${top}H${right}V${bottom}H${x}Z`} />
      <g transform={`matrix(${dx / 200} ${-dy / 200} 0 1 ${right} ${top})`}>
        <circle className="slab-hole" cx="100" cy="150" r={r} />
        <path className="slab-rim" d={`M${100 + r * 0.5} ${round(150 - r * 0.866)}A${r} ${r} 0 0 1 ${100 + r * 0.5} ${round(150 + r * 0.866)}`} />
      </g>
    </g>
  )
}

export function PathDrawing({ layers }: { layers: Layer[] }) {
  const slabs = layers.slice(0, 4).map((layer, i) => {
    const ms = milliseconds(layer.latency)
    return { x: 120 + i * 275, t: Math.round(12 + 17 * Math.log10(1 + (ms ?? 4))), r: OPENING[i], ci: ms === null }
  })
  const centre = (i: number) => slabs[i].x + slabs[i].t + 56
  return (
    <svg className="path-wide" viewBox="0 0 1200 420" aria-hidden="true" focusable="false">
      <Rays gap={0} from={0} to={slabs[0].x + 56} />
      {slabs.map((s, i) => (
        <g key={i}>
          <Slab {...s} />
          <Rays gap={i + 1} from={centre(i)} to={i < 3 ? slabs[i + 1].x + 56 : 1200} />
        </g>
      ))}
    </svg>
  )
}

/** The same drawing turned on end for phones: light falling through four floors. */
export function PathDrawingTall({ layers }: { layers: Layer[] }) {
  const [w, dx, dy, step] = [104, 44, 30, 150]
  const floors = layers.slice(0, 4).map((layer, i) => {
    const ms = milliseconds(layer.latency)
    return { y: 74 + i * step, t: Math.round(7 + 9 * Math.log10(1 + (ms ?? 4))), r: OPENING[i] / 92, ci: ms === null }
  })
  const mid = (w + dx) / 2 + 2
  const holeY = (i: number) => floors[i].y - dy / 2
  const rays = (gap: number, from: number, to: number) => (
    <path
      className="rays"
      data-gap={gap}
      style={{ animationDelay: `${gap * 150}ms` }}
      d={RAYS[gap]
        .map(r => `M${round(mid + r * (gap === 0 ? 60 : 30 * floors[gap - 1].r))} ${from}L${round(mid + r * SPREAD[gap] * 0.36)} ${to}`)
        .join('')}
    />
  )
  return (
    <svg
      className="path-tall"
      viewBox={`0 0 ${w + dx + 4} ${step * 4}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {[...floors].reverse().map((f, n) => {
        const i = 3 - n
        return (
          <g key={i}>
            {i === 3 && rays(4, f.y + f.t, step * 4)}
            <g className={f.ci ? 'slab slab-ci' : 'slab'}>
              <path className="slab-top" d={`M2 ${f.y}L${2 + dx} ${f.y - dy}H${2 + dx + w}L${2 + w} ${f.y}Z`} />
              <path className="slab-side" d={`M${2 + w} ${f.y}l${dx} ${-dy}v${f.t}l${-dx} ${dy}Z`} />
              <path className="slab-front" d={`M2 ${f.y}h${w}v${f.t}H2Z`} />
              <ellipse className="slab-hole" cx={mid} cy={holeY(i)} rx={33 * f.r} ry={11 * f.r} />
            </g>
            {rays(i, i === 0 ? 0 : floors[i - 1].y + floors[i - 1].t, holeY(i))}
          </g>
        )
      })}
    </svg>
  )
}
