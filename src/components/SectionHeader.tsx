'use client'
import { motion } from 'framer-motion'

/**
 * Editorial Section Masthead:
 * Architectural monospace index + bold Space Grotesk title + Instrument Serif italic emphasis + expanding precision rule.
 */
export default function SectionHeader({
  index,
  title,
  emphasis,
  standfirst,
}: {
  index: string
  title: string
  emphasis: string
  standfirst?: string
}) {
  const cleanIdx = index.replace(/[^0-9A-Za-z]/g, '').trim()

  return (
    <motion.header
      initial={{ opacity: 0, y: 24, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformPerspective: 900 }}
      className="mb-12 md:mb-16"
    >
      <div className="flex items-center gap-3 mb-3">
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="eyebrow"
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
          SEC // {cleanIdx || index}
        </motion.span>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left' }}
          className="rule"
          aria-hidden="true"
        />
      </div>

      <h2
        className="text-[clamp(2.25rem,4.9vw,3.85rem)] font-bold tracking-[-0.03em] leading-[1.06]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}{' '}
        <span
          className="editorial-serif font-normal text-[1.12em] gradient-text inline-block"
        >
          {emphasis}
        </span>
      </h2>

      {standfirst && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[17.5px] sm:text-[19px] font-semibold leading-relaxed max-w-2xl text-[--text-muted]"
        >
          {standfirst}
        </motion.p>
      )}
    </motion.header>
  )
}
