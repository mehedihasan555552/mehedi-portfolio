'use client'
import { memo } from 'react'

const MARQUEE_ITEMS = [
  { label: 'Multi-Agent DAGs', style: 'gradient' },
  { label: 'Hybrid RAG Mesh', style: 'outlined' },
  { label: 'LiteLLM Gateway', style: 'solid' },
  { label: 'LangGraph Runtime', style: 'outlined' },
  { label: 'Ragas CI/CD', style: 'warm' },
  { label: 'NeMo Guardrails', style: 'outlined' },
  { label: 'FastAPI Async', style: 'gradient' },
  { label: 'StyleBuzzBD', style: 'outlined' },
  { label: 'Qdrant HNSW', style: 'solid' },
  { label: 'MYai Robotics', style: 'outlined' },
  { label: 'Distributed AI', style: 'warm' },
  { label: 'OpenTelemetry', style: 'outlined' },
] as const

const STAR_COLORS = ['#818cf8', '#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#c084fc']

/**
 * Full-bleed edge-to-edge colorful typographic marquee strip alternating gradient, solid, and outlined display text.
 */
function ProductsMarqueeComponent() {
  const loop = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS]

  return (
    <section
      aria-label="Shipped systems and domains"
      className="relative w-full py-6 md:py-8 border-y border-[--hairline] overflow-hidden"
      style={{
        background: 'linear-gradient(90deg, rgb(var(--accent-rgb) / 0.08), rgb(var(--cyber-rgb) / 0.06) 50%, rgb(var(--rose-rgb) / 0.08))',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="marquee-viewport">
        <div className="marquee-track">
          {loop.map((item, idx) => {
            const starColor = STAR_COLORS[idx % STAR_COLORS.length]
            return (
              <div key={`${item.label}-${idx}`} className="inline-flex items-center gap-9 flex-shrink-0">
                <span
                  className={`text-4xl md:text-6xl font-bold tracking-[-0.035em] leading-none whitespace-nowrap ${
                    item.style === 'outlined'
                      ? 'marquee-stroke-text'
                      : item.style === 'gradient'
                        ? 'gradient-text'
                        : item.style === 'warm'
                          ? 'gradient-text-warm'
                          : 'text-[--text]/95'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className="text-xl md:text-2xl select-none"
                  style={{ color: starColor, textShadow: `0 0 14px ${starColor}` }}
                  aria-hidden="true"
                >
                  ✦
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default memo(ProductsMarqueeComponent)
