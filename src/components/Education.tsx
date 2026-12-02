'use client'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeCssColor } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D, ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'
import swpu from '../../images/swpu.png'

export default function Education() {
  const { db } = usePortfolioData()
  const { education, certifications, educationStats } = db

  return (
    <section id="education" className="section">
      <div className="container-x">
        <SectionHeader
          index="07"
          title="Education"
          emphasis="Journey"
          standfirst="Academic foundations in Computer Science & Engineering, graduate ML research, and verified cloud credentials."
        />

        <div className="grid lg:grid-cols-2 gap-12">
          <MotionReveal3D direction="left">
            <div className="relative">
              <motion.span
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: ATELIER_EASE }}
                className="absolute left-[7px] top-4 bottom-4 w-px origin-top"
                style={{
                  background: 'linear-gradient(to bottom, var(--c-1), var(--c-2), var(--c-3), var(--c-5))',
                  opacity: 0.45,
                }}
                aria-hidden="true"
              />

              <div className="space-y-4">
                {education.map((edu, i) => {
                  const tone = safeCssColor(edu.tone, 'var(--c-1)')
                  return (
                    <div key={i} className="relative pl-9 group">
                      <motion.span
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: i * 0.08 }}
                        className="absolute left-0 top-6 w-[15px] h-[15px] rounded-full"
                        style={{
                          background: 'var(--bg)',
                          border: `2px solid ${tone}`,
                        }}
                        aria-hidden="true"
                      />

                      <SpatialCard3D
                        reveal
                        revealDelay={i * 0.07}
                        intensity={5}
                        lift={-3}
                        className="glass-card p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2 relative z-10">
                          <div className="min-w-0">
                            <h3
                              className="text-[18px] sm:text-[19.5px] font-bold leading-snug tracking-[-0.015em]"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {edu.degree}
                            </h3>
                            <div className="text-[14.5px] sm:text-[15px] font-semibold mt-0.5" style={{ color: tone }}>
                              {edu.field}
                            </div>
                          </div>
                          <span
                            className="px-3 py-1 text-[12px] font-mono font-bold flex-shrink-0"
                            style={{
                              borderRadius: 'var(--r-sm)',
                              background: 'var(--accent-soft)',
                              border: '1px solid var(--accent-line)',
                              color: 'var(--accent)',
                            }}
                          >
                            {edu.period}
                          </span>
                        </div>

                        <div className="text-[14px] font-mono font-bold text-[--text-dim] mb-2.5 relative z-10">
                          {edu.institution}
                        </div>

                        <p className="text-[15.5px] sm:text-[16px] font-semibold leading-relaxed text-[--text-muted] relative z-10">
                          {edu.desc}
                        </p>
                      </SpatialCard3D>
                    </div>
                  )
                })}
              </div>
            </div>
          </MotionReveal3D>

          <MotionReveal3D direction="right" delay={0.08} className="space-y-6">
            <SpatialCard3D
              intensity={6}
              lift={-4}
              className="relative h-56 overflow-hidden group atelier-reticle"
              style={{
                borderRadius: 'var(--r-xl)',
                border: '1px solid var(--border-hi)',
                boxShadow: 'var(--sh-3)',
              }}
            >
              <Image
                src={swpu}
                alt="Southwest Petroleum University campus"
                fill
                loading="lazy"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width:1024px) 100vw, 50vw"
              />
              <span
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to top, rgb(7 8 13 / 0.88), rgb(7 8 13 / 0.18) 58%, transparent)' }}
                aria-hidden="true"
              />
              <span
                className="absolute top-4 left-4 px-3 py-1 text-[11.5px] font-mono font-bold z-10"
                style={{
                  borderRadius: 'var(--r-xs)',
                  background: 'rgb(7 8 13 / 0.82)',
                  border: '1px solid rgb(var(--accent-rgb) / 0.55)',
                  color: '#f5b942',
                }}
              >
                Chengdu, China
              </span>
              <blockquote className="absolute bottom-5 left-5 right-5 z-10">
                <p className="editorial-serif text-[20px] sm:text-[22px] text-white/95 leading-snug">
                  &ldquo;Learning never exhausts the mind.&rdquo;
                </p>
              </blockquote>
            </SpatialCard3D>

            <div className="grid grid-cols-3 gap-3">
              {educationStats.map((stat, idx) => (
                <SpatialCard3D
                  key={stat.label}
                  reveal
                  revealDelay={idx * 0.06}
                  intensity={8}
                  lift={-3}
                  className="glass-card p-4 text-center cursor-default"
                >
                  <div
                    className="text-[26px] sm:text-[28px] font-bold relative z-10"
                    style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)' }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-[11px] sm:text-[11.5px] font-mono uppercase tracking-[0.1em] text-[--text-dim] mt-1 relative z-10">
                    {stat.label}
                  </div>
                </SpatialCard3D>
              ))}
            </div>

            <div>
              <h3 className="flex items-center gap-2.5 text-[13px] font-mono font-bold uppercase tracking-[0.16em] mb-4 text-[--text-muted]">
                <span className="w-1 h-4 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                Certifications
              </h3>
              <div className="space-y-2.5">
                {certifications.map((cert, i) => (
                  <SpatialCard3D
                    key={i}
                    reveal
                    revealDelay={i * 0.05}
                    intensity={5}
                    lift={-3}
                    className="flex items-center gap-3.5 glass-card px-4 py-3 group cursor-default"
                  >
                    <span
                      className="w-9 h-9 rounded-md grid place-items-center flex-shrink-0 font-mono text-[12px] font-bold relative z-10"
                      style={{
                        background: 'var(--accent-soft)',
                        border: '1px solid var(--accent-line)',
                        color: 'var(--accent)',
                      }}
                      aria-hidden="true"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0 relative z-10">
                      <div className="text-[14.5px] sm:text-[15px] font-semibold truncate" style={{ color: 'var(--text)' }}>
                        {cert.name}
                      </div>
                      <div className="text-[12.5px] text-[--text-dim] mt-0.5">{cert.issuer}</div>
                    </div>
                    <span className="text-[12.5px] font-mono flex-shrink-0 text-[--text-dim] relative z-10">
                      {cert.year}
                    </span>
                  </SpatialCard3D>
                ))}
              </div>
            </div>
          </MotionReveal3D>
        </div>
      </div>
    </section>
  )
}
