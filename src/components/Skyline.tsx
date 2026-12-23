/** The closing view: the whole complex at the water's edge, with its lit openings reflected. */
const GROUND = 250

interface Block {
  x: number
  w: number
  h: number
  /** Openings as [shape, x, y, size, lit], measured from the block's top left. */
  o: [shape: 'c' | 't' | 's' | 'a', x: number, y: number, size: number, lit: boolean][]
}

const BLOCKS: Block[] = [
  { x: 70, w: 96, h: 92, o: [['s', 26, 24, 44, false], ['s', 56, 24, 44, true]] },
  { x: 178, w: 150, h: 158, o: [['c', 75, 76, 46, true]] },
  { x: 340, w: 104, h: 118, o: [['a', 22, 30, 88, false], ['a', 58, 30, 88, true]] },
  { x: 456, w: 210, h: 196, o: [['t', 30, 34, 150, true]] },
  { x: 678, w: 236, h: 226, o: [['c', 118, 112, 80, true]] },
  { x: 926, w: 176, h: 176, o: [['a', 26, 40, 136, true], ['a', 72, 40, 136, false], ['a', 118, 40, 136, true]] },
  { x: 1114, w: 124, h: 128, o: [['t', 24, 34, 74, false]] },
  { x: 1250, w: 118, h: 88, o: [['s', 26, 24, 42, true], ['s', 56, 24, 42, false], ['s', 86, 24, 42, true]] },
]

function shape([kind, x, y, s]: Block['o'][number]): string {
  if (kind === 'c') return `M${x - s} ${y}a${s} ${s} 0 1 1 ${s * 2} 0a${s} ${s} 0 1 1 ${-s * 2} 0Z`
  if (kind === 't') return `M${x + s / 2} ${y}L${x + s} ${y + s * 0.86}H${x}Z`
  if (kind === 's') return `M${x} ${y}h14v${s}h-14Z`
  return `M${x} ${y + s}V${y + 15}a15 15 0 0 1 30 0V${y + s}Z`
}

const spread = ([kind, x, , s]: Block['o'][number]) =>
  kind === 'c' ? [x - s, x + s] : kind === 't' ? [x, x + s] : kind === 's' ? [x, x + 14] : [x, x + 30]

/** Six rows of strokes under the lit openings, one path per row. */
const REFLECTION = [0.55, 0.95, 0.8, 1, 0.6, 0.34].map((reach, k) => {
  const y = GROUND + 9 + k * 12 + k * k
  const drift = k % 2 ? 4 : -4
  return BLOCKS.flatMap(b =>
    b.o
      .filter(o => o[4])
      .map(o => {
        const [from, to] = spread(o).map(v => v + b.x)
        const [mid, half] = [(from + to) / 2, ((to - from) / 2) * reach]
        return `M${(mid - half + drift).toFixed(1)} ${y}H${(mid + half + drift).toFixed(1)}`
      })
  ).join('')
})

export default function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      {BLOCKS.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${GROUND - b.h})`}>
          <path className="sky-front" d={`M0 0H${b.w}V${b.h}H0Z`} />
          <path className="sky-side" d={`M${b.w - 12} 0H${b.w}V${b.h}H${b.w - 12}Z`} />
          {b.o.map((o, n) => (
            <path key={n} className={o[4] ? 'sky-hole sky-lit' : 'sky-hole'} d={shape(o)} />
          ))}
        </g>
      ))}
      <path className="sky-water" d={`M0 ${GROUND}H1440V340H0Z`} />
      {REFLECTION.map((d, k) => (
        <path key={k} className="sky-reflection" d={d} opacity={(0.72 - k * 0.11).toFixed(2)} />
      ))}
    </svg>
  )
}
