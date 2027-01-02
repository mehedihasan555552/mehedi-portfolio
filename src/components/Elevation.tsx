/**
 * Draws a concrete wall with geometric openings cut through it.
 * Pure server-rendered SVG: no image bytes, no client JavaScript, themed by CSS variables.
 * Each project gets its own arrangement, drawn from how that system actually works.
 */
type Direction = 'up' | 'down' | 'left' | 'right'

export type Opening = { lit?: boolean } & (
  | { s: 'circle'; x: number; y: number; r: number }
  | { s: 'half'; x: number; y: number; r: number; dir: Direction }
  | { s: 'rect'; x: number; y: number; w: number; h: number }
  | { s: 'arch'; x: number; y: number; w: number; h: number }
  | { s: 'tri'; x: number; y: number; w: number; h: number; dir: Direction }
)

interface Plan {
  openings: Opening[]
  /** Marble inlay joining related openings. */
  inlay?: string
}

const row = (n: number, make: (i: number) => Opening): Opening[] => Array.from({ length: n }, (_, i) => make(i))

const PLANS: Record<string, Plan> = {
  // Three chats, and the order that comes out of them.
  'insafe-ai': {
    openings: [
      ...row(3, i => ({ s: 'circle', x: 76 + i * 124, y: 92, r: 50 }) as Opening),
      { s: 'rect', x: 112, y: 210, w: 176, h: 164, lit: true },
    ],
    inlay: 'M76 142V178H324V142M200 142V210',
  },
  // A shop front: the awning, two windows, and the door that is open.
  'mh-shop': {
    openings: [
      ...row(5, i => ({ s: 'half', x: 68 + i * 66, y: 62, r: 29, dir: 'down' }) as Opening),
      { s: 'rect', x: 39, y: 138, w: 92, h: 150 },
      { s: 'arch', x: 155, y: 138, w: 90, h: 232, lit: true },
      { s: 'rect', x: 269, y: 138, w: 92, h: 150 },
    ],
    inlay: 'M30 382H370',
  },
  // One supervisor above three workers.
  'multi-agent-orchestrator': {
    openings: [
      { s: 'circle', x: 200, y: 118, r: 90, lit: true },
      ...row(3, i => ({ s: 'arch', x: 52 + i * 112, y: 278, w: 72, h: 112 }) as Opening),
    ],
    inlay: 'M200 208V244M88 278V244H312V278M200 244V278',
  },
  // Two kinds of search, narrowed to a few results.
  'hybrid-rag-knowledge-mesh': {
    openings: [
      { s: 'circle', x: 108, y: 104, r: 66 },
      ...row(5, i => ({ s: 'rect', x: 218, y: 38 + i * 29, w: 134, h: 16 }) as Opening),
      { s: 'tri', x: 92, y: 224, w: 216, h: 164, dir: 'down', lit: true },
    ],
  },
  // One gateway over four providers, with one circuit open.
  'resilient-llm-gateway': {
    openings: [
      { s: 'rect', x: 34, y: 36, w: 332, h: 34, lit: true },
      ...row(4, i => ({ s: 'arch', x: 34 + i * 88, y: 118, w: 68, h: 272, lit: i !== 2 }) as Opening),
    ],
  },
  // Two hemispheres and one finding.
  'brain-tumor-detection': {
    openings: [
      { s: 'half', x: 188, y: 200, r: 142, dir: 'left' },
      { s: 'half', x: 212, y: 200, r: 142, dir: 'right' },
      { s: 'circle', x: 272, y: 150, r: 30, lit: true },
    ],
  },
  // A catalogue with a few recommended items.
  'ecommerce-platform': {
    openings: row(16, i => ({
      s: 'rect',
      x: 38 + (i % 4) * 86,
      y: 38 + Math.floor(i / 4) * 86,
      w: 66,
      h: 66,
      lit: i === 5 || i === 6 || i === 11,
    }) as Opening),
  },
  // Books on a shelf.
  'library-management': {
    openings: [150, 214, 182, 250, 132, 226, 196].map((h, i) => ({
      s: 'rect',
      x: 36 + i * 49,
      y: 350 - h,
      w: 33,
      h,
      lit: i === 3,
    }) as Opening),
    inlay: 'M30 362H372',
  },
  // Twelve languages.
  'nlp-sentiment-api': {
    openings: row(12, i => ({
      s: 'circle',
      x: 68 + (i % 4) * 88,
      y: 112 + Math.floor(i / 4) * 88,
      r: 34,
      lit: [1, 2, 4, 7, 9].includes(i),
    }) as Opening),
  },
  // Question and answer, facing each other.
  'llm-chatbot-rag': {
    openings: [
      { s: 'half', x: 150, y: 190, r: 112, dir: 'up' },
      { s: 'half', x: 250, y: 214, r: 112, dir: 'down', lit: true },
    ],
  },
  // Steps that lead to an action.
  'task-automation': {
    openings: [
      { s: 'rect', x: 34, y: 286, w: 78, h: 78 },
      { s: 'rect', x: 132, y: 206, w: 78, h: 78 },
      { s: 'rect', x: 230, y: 126, w: 78, h: 78 },
      { s: 'tri', x: 300, y: 36, w: 72, h: 84, dir: 'right', lit: true },
    ],
  },
  // Nine architectures, each of them different.
  'multiple-rag-architectures': {
    openings: [
      { s: 'circle', x: 84, y: 84, r: 46 },
      { s: 'rect', x: 154, y: 38, w: 92, h: 92 },
      { s: 'tri', x: 270, y: 38, w: 92, h: 92, dir: 'up' },
      { s: 'arch', x: 38, y: 154, w: 92, h: 92 },
      { s: 'circle', x: 200, y: 200, r: 46, lit: true },
      { s: 'half', x: 293, y: 200, r: 46, dir: 'right' },
      { s: 'tri', x: 38, y: 270, w: 92, h: 92, dir: 'down' },
      { s: 'half', x: 200, y: 339, r: 46, dir: 'up' },
      { s: 'rect', x: 270, y: 270, w: 92, h: 92 },
    ],
  },
  // One book that someone likes, and four that are close to it.
  'book-recommendation-system': {
    openings: [
      { s: 'rect', x: 34, y: 84, w: 110, h: 244, lit: true },
      ...row(4, i => ({ s: 'rect', x: 172 + i * 52, y: 164, w: 36, h: 164 }) as Opening),
    ],
    inlay: 'M30 346H368',
  },
  // People around one table.
  studybuddy: {
    openings: [
      { s: 'circle', x: 200, y: 200, r: 90, lit: true },
      ...row(4, i => ({ s: 'circle', x: i % 2 ? 326 : 74, y: i < 2 ? 88 : 312, r: 42 }) as Opening),
    ],
  },
  // Three totals above the list of orders.
  'seller-admin-panel': {
    openings: [
      ...row(3, i => ({ s: 'rect', x: 38 + i * 112, y: 44, w: 100, h: 100, lit: i === 0 }) as Opening),
      ...row(4, i => ({ s: 'rect', x: 38, y: 184 + i * 46, w: 324, h: 26 }) as Opening),
    ],
  },
}

/** Projects added later in the admin get one of these, chosen by their id. */
const FALLBACKS: Plan[] = [
  { openings: [{ s: 'circle', x: 200, y: 200, r: 130, lit: true }] },
  {
    openings: [
      { s: 'tri', x: 60, y: 60, w: 280, h: 250, dir: 'up', lit: true },
      { s: 'rect', x: 60, y: 336, w: 280, h: 24 },
    ],
  },
  {
    openings: [
      { s: 'arch', x: 48, y: 70, w: 130, h: 290 },
      { s: 'circle', x: 278, y: 142, r: 72, lit: true },
      { s: 'rect', x: 206, y: 250, w: 144, h: 110 },
    ],
  },
  {
    openings: [
      { s: 'half', x: 200, y: 180, r: 130, dir: 'up', lit: true },
      { s: 'rect', x: 70, y: 214, w: 118, h: 136 },
      { s: 'rect', x: 212, y: 214, w: 118, h: 136 },
    ],
  },
]

export function planFor(id: string): Plan {
  if (PLANS[id]) return PLANS[id]
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return FALLBACKS[hash % FALLBACKS.length]
}

type Point = [number, number]

function polygon(o: Opening): Point[] | null {
  if (o.s === 'rect') return [[o.x, o.y], [o.x + o.w, o.y], [o.x + o.w, o.y + o.h], [o.x, o.y + o.h]]
  if (o.s === 'tri') {
    const { x, y, w, h } = o
    if (o.dir === 'up') return [[x + w / 2, y], [x + w, y + h], [x, y + h]]
    if (o.dir === 'down') return [[x, y], [x + w, y], [x + w / 2, y + h]]
    if (o.dir === 'left') return [[x + w, y], [x + w, y + h], [x, y + h / 2]]
    return [[x, y], [x + w, y + h / 2], [x, y + h]]
  }
  return null
}

function outline(o: Opening): string {
  if (o.s === 'circle') return `M${o.x - o.r} ${o.y}a${o.r} ${o.r} 0 1 1 ${o.r * 2} 0a${o.r} ${o.r} 0 1 1 ${-o.r * 2} 0Z`
  if (o.s === 'half') {
    const { x, y, r } = o
    if (o.dir === 'up') return `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
    if (o.dir === 'down') return `M${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}Z`
    if (o.dir === 'left') return `M${x} ${y + r}A${r} ${r} 0 0 1 ${x} ${y - r}Z`
    return `M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`
  }
  if (o.s === 'arch') {
    const r = o.w / 2
    return `M${o.x} ${o.y + o.h}V${o.y + r}A${r} ${r} 0 0 1 ${o.x + o.w} ${o.y + r}V${o.y + o.h}Z`
  }
  return `M${polygon(o)!.map(p => p.join(' ')).join('L')}Z`
}

const span = (o: Opening) => ('r' in o ? o.r * 2 : Math.min(o.w, o.h))
const round = (n: number) => Math.round(n * 10) / 10

/**
 * Splits one hole into what is drawn: its outline, the faces of the wall's thickness that catch
 * the light, and how far the far edge is shifted. Also used for the share images.
 */
export function holeParts(o: Opening) {
  // Seen from below and to the left, so the far edge of the hole shifts down and left.
  const depth = Math.max(4, Math.min(17, span(o) * 0.15))
  const [dx, dy] = [round(-depth), round(depth * 0.8)]
  const points = polygon(o)
  const sides = (points ?? []).flatMap((a, i, all) => {
    const b = all[(i + 1) % all.length]
    // Light comes from the upper left, so only faces turned that way are bright.
    if (b[1] - a[1] <= (b[0] - a[0]) * 0.35) return []
    return `M${a.join(' ')}L${b.join(' ')}L${round(b[0] + dx)} ${round(b[1] + dy)}L${round(a[0] + dx)} ${round(a[1] + dy)}Z`
  })
  return { d: outline(o), curved: !points, sides, shift: `translate(${dx} ${dy})` }
}

function Hole({ o, id }: { o: Opening; id: string }) {
  const { d, curved, sides, shift } = holeParts(o)
  return (
    <g clipPath={`url(#${id})`} className={o.lit ? 'lit' : undefined}>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} className="el-soffit" fill={curved ? `url(#reveal${o.lit ? '-lit' : ''})` : undefined} />
      {sides.map(side => (
        <path key={side} className="el-side" d={side} />
      ))}
      <path d={d} transform={shift} className={o.lit ? 'el-in el-lit' : 'el-in'} />
    </g>
  )
}

/** Shared shading for curved openings. Rendered once per page, next to <body>. */
export function ElevationDefs() {
  return (
    <svg className="defs" width="0" height="0" aria-hidden="true" focusable="false">
      <linearGradient id="reveal" x1="0.25" y1="0" x2="1" y2="0.6">
        <stop offset="0.2" stopColor="var(--soffit)" />
        <stop offset="0.75" stopColor="var(--side)" />
      </linearGradient>
      <linearGradient id="reveal-lit" x1="0.25" y1="0" x2="1" y2="0.6">
        <stop offset="0.2" stopColor="var(--soffit-lit)" />
        <stop offset="0.75" stopColor="var(--side-lit)" />
      </linearGradient>
    </svg>
  )
}

/** Openings in a wall of any size and color. `id` has to be different for every wall on a page. */
export function Openings({ id, openings, lit, ...svg }: { id: string; openings: Opening[]; lit?: boolean } & React.ComponentProps<'svg'>) {
  return (
    <svg {...svg} aria-hidden="true" focusable="false">
      {openings.map((o, i) => (
        <Hole key={i} o={{ ...o, lit }} id={`${id}-${i}`} />
      ))}
    </svg>
  )
}

export default function Elevation({
  id,
  flat = false,
}: {
  id: string
  /** Shapes without wall thickness, which stay crisp at thumbnail size. */
  flat?: boolean
}) {
  const plan = planFor(id)
  return (
    <svg className="elevation" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      {plan.inlay && <path d={plan.inlay} className="el-inlay" />}
      {plan.openings.map((o, i) =>
        flat ? (
          <path key={i} d={outline(o)} className={o.lit ? 'el-in el-lit' : 'el-in el-flat'} />
        ) : (
          <Hole key={i} o={o} id={`el-${id}-${i}`} />
        )
      )}
    </svg>
  )
}
