'use client'
import { motion } from 'framer-motion'

const SECTION_ACCENTS: Record<string, { dot: string; gradient: string; soft: string; border: string }> = {
  '01': { dot: '#818cf8', gradient: 'linear-gradient(90deg, #818cf8, #22d3ee)', soft: 'rgba(129, 140, 248, 0.14)', border: 'rgba(129, 140, 248, 0.36)' },
  '02': { dot: '#22d3ee', gradient: 'linear-gradient(90deg, #22d3ee, #818cf8)', soft: 'rgba(34, 211, 238, 0.14)', border: 'rgba(34, 211, 238, 0.36)' },
  '03': { dot: '#f472b6', gradient: 'linear-gradient(90deg, #f472b6, #fb923c)', soft: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.36)' },
  '04': { dot: '#c084fc', gradient: 'linear-gradient(90deg, #c084fc, #22d3ee)', soft: 'rgba(192, 132, 252, 0.14)', border: 'rgba(192, 132, 252, 0.36)' },
  '05': { dot: '#34d399', gradient: 'linear-gradient(90deg, #34d399, #22d3ee)', soft: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.36)' },
  '06': { dot: '#a855f7', gradient: 'linear-gradient(90deg, #a855f7, #f472b6)', soft: 'rgba(168, 85, 247, 0.14)', border: 'rgba(168, 85, 247, 0.36)' },
  '07': { dot: '#fbbf24', gradient: 'linear-gradient(90deg, #818cf8, #22d3ee, #fbbf24)', soft: 'rgba(251, 191, 36, 0.14)', border: 'rgba(251, 191, 36, 0.38)' },
  '08': { dot: '#34d399', gradient: 'linear-gradient(90deg, #34d399, #818cf8)', soft: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.36)' },
}

/**
 * Sticky Left Rail Masthead with per-section aurora color identity and Framer Motion entrance.
 */
export default function SectionHeader({
  index,
  title,
  emphasis,
  standfirst,
}: {
  index: string
  title: string
  emphasis?: string
  standfirst?: string
}) {
  const cleanIdx = index.replace(/[^0-9A-Za-z]/g, '').trim()
  const tone = SECTION_ACCENTS[cleanIdx] || SECTION_ACCENTS['01']

  return (
    <motion.header
      initial={{ opacity: 0, x: -18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="bento-rail-sticky space-y-3"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[11px] font-bold tracking-[0.14em]"
        style={{
          background: tone.soft,
          border: `1px solid ${tone.border}`,
          color: tone.dot,
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: tone.dot, boxShadow: `0 0 10px ${tone.dot}` }}
          aria-hidden="true"
        />
        SEC // {cleanIdx || index}
      </motion.div>

      <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.03em] leading-[1.15] text-[--text]">
        <span>{title}</span>
        {emphasis && (
          <>
            {' '}
            <span className="gradient-text">{emphasis}</span>
          </>
        )}
      </h2>

      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'left', background: tone.gradient }}
        className="h-[2.5px] w-16 rounded-full"
        aria-hidden="true"
      />

      {standfirst && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="text-[14px] leading-[1.68] text-[--text-muted] max-w-[270px]"
        >
          {standfirst}
        </motion.p>
      )}
    </motion.header>
  )
}
