import fs from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { holeParts, planFor } from '@/components/Elevation'

/** The 1200 × 630 card shown when a page is shared. Always the night view, which stands out in a feed. */
export const shareSize = { width: 1200, height: 630 }

const NIGHT = { wall: '#072933', shade: '#04222b', ink: '#e6f3f4', ink2: '#a5c4c8', light: '#f7ca70', line: '#2c5f6b' }

const svgUrl = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

function elevationUrl(id: string) {
  const { openings, inlay } = planFor(id)
  const holes = openings.map((o, i) => {
    const { d, curved, sides, shift } = holeParts(o)
    const [soffit, side, inside] = o.lit ? ['#a87c37', '#ffe4a6', NIGHT.light] : ['#12404c', '#2c5f6b', '#00131c']
    return `<clipPath id="c${i}"><path d="${d}"/></clipPath><g clip-path="url(#c${i})"><path d="${d}" fill="${
      curved ? `url(#${o.lit ? 'lit' : 'dark'})` : soffit
    }"/>${sides.map(s => `<path d="${s}" fill="${side}"/>`).join('')}<path d="${d}" transform="${shift}" fill="${inside}"/></g>`
  })
  const shade = (name: string, from: string, to: string) =>
    `<linearGradient id="${name}" x1=".25" y1="0" x2="1" y2=".6"><stop offset=".2" stop-color="${from}"/><stop offset=".75" stop-color="${to}"/></linearGradient>`
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs>${shade('lit', '#a87c37', '#ffe4a6')}${shade('dark', '#12404c', '#2c5f6b')}</defs>${
      inlay ? `<path d="${inlay}" fill="none" stroke="${NIGHT.line}" stroke-width="4"/>` : ''
    }${holes.join('')}</svg>`
  )
}

const MONOGRAM = svgUrl(
  `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="48" viewBox="0 0 44 24"><path fill="${NIGHT.ink}" d="M0 23V1h4.4L12 13.7 19.6 1H24v22h-4.2V8.7L13.2 19.6h-2.4L4.2 8.7V23H0ZM27 1h4.4v8.8h8.2V1H44v22h-4.4v-9H31.4v9H27V1Z"/><circle cx="35.5" cy="4" r="3" fill="${NIGHT.light}"/></svg>`
)
const BACKDROP = svgUrl(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path d="M890 0H1200V630H440Z" fill="${NIGHT.shade}"/></svg>`
)

/** The site's typeface as TTF. Without a network at build time the card falls back to the default face. */
async function loadFont() {
  try {
    const css = await fetch('https://fonts.googleapis.com/css2?family=Jost:wght@500').then(r => r.text())
    const url = css.match(/src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/)?.[1]
    if (!url) return undefined
    const data = await fetch(url).then(r => r.arrayBuffer())
    return [{ name: 'Jost', data, weight: 500 as const, style: 'normal' as const }]
  } catch {
    return undefined
  }
}

async function portraitUrl() {
  try {
    const file = await fs.readFile(path.join(process.cwd(), 'src', 'assets', 'portrait-760.webp'))
    return `data:image/jpeg;base64,${(await sharp(file).resize(440).jpeg({ quality: 82 }).toBuffer()).toString('base64')}`
  } catch {
    return null
  }
}

interface Card {
  title: string
  note: string
  /** Draws that project's wall. Leave out for the portrait. */
  drawing?: string
}

export async function shareImage({ title, note, drawing }: Card) {
  const [fonts, portrait] = await Promise.all([loadFont(), drawing ? null : portraitUrl()])
  const size = title.length > 84 ? 48 : title.length > 52 ? 58 : title.length > 26 ? 72 : 104
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'stretch',
          backgroundColor: NIGHT.wall,
          backgroundImage: `url("${BACKDROP}")`,
          color: NIGHT.ink,
          fontFamily: 'Jost',
          padding: 64,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: portrait ? 560 : 620 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: size, lineHeight: 1.06, letterSpacing: '-0.03em' }}>{title}</div>
            <div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 26, color: NIGHT.ink2 }}>{note}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 28 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={MONOGRAM} width={66} height={36} alt="" style={{ marginRight: 18 }} />
            Mehedi Hasan
          </div>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
          {portrait ? (
            <div
              style={{
                display: 'flex',
                position: 'relative',
                overflow: 'hidden',
                width: 420,
                height: 420,
                borderRadius: 210,
                backgroundImage: 'linear-gradient(125deg, #a87c37 35%, #ffe4a6 75%)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrait}
                width={420}
                height={420}
                alt=""
                style={{ position: 'absolute', left: -19, top: 16, borderRadius: 210 }}
              />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={elevationUrl(drawing ?? 'home')} width={420} height={420} alt="" />
          )}
        </div>
      </div>
    ),
    { ...shareSize, fonts }
  )
}
