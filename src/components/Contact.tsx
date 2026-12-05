'use client'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'
import SectionHeader from './SectionHeader'

const GlobeBeacon3D = dynamic(() => import('./GlobeBeacon3D'), {
  loading: () => <div className="h-[168px] rounded-2xl border border-[--hairline] bg-[--bento-bg] animate-pulse" aria-hidden="true" />,
})

const EASE = [0.16, 1, 0.3, 1] as const

type Status = 'idle' | 'sending' | 'sent' | 'error'

function Field({
  id, name, label, type = 'text', required, rows, value, placeholder, focused, onChange, onFocus, onBlur, trailing,
}: {
  id: string; name: string; label: string; type?: string; required?: boolean; rows?: number
  value: string; placeholder: string; focused: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  onFocus: () => void; onBlur: () => void
  trailing?: React.ReactNode
}) {
  const shared = {
    id, name, value, placeholder, required,
    onChange, onFocus, onBlur,
    className: 'w-full px-4 py-3 text-[14.5px] font-medium bg-transparent outline-none placeholder:text-[--text-dim] resize-none',
    style: { color: 'var(--text)' },
  }

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center justify-between text-[11px] font-mono font-semibold uppercase tracking-[0.14em]"
        style={{ color: focused ? '#818cf8' : 'var(--text-dim)', transition: 'color 0.2s ease' }}
      >
        <span>{label}</span>
        {trailing}
      </label>
      <div
        className="input-box rounded-xl transition-all duration-200"
        style={{
          background: 'color-mix(in srgb, var(--card) 60%, transparent)',
          border: `1px solid ${focused ? '#818cf8' : 'var(--hairline-strong)'}`,
          boxShadow: focused
            ? '0 0 0 3px rgba(129, 140, 248, 0.18), 0 6px 20px -10px rgba(34, 211, 238, 0.35)'
            : 'none',
        }}
      >
        {rows ? <textarea {...shared} rows={rows} /> : <input {...shared} type={type} />}
      </div>
    </div>
  )
}

export default function Contact() {
  const { db } = usePortfolioData()
  const { profile } = db
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', hp: '' })
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [copiedContact, setCopiedContact] = useState<string | null>(null)

  const copyValue = async (e: React.MouseEvent, label: string, val: string) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(val)
      setCopiedContact(label)
      setTimeout(() => setCopiedContact(prev => (prev === label ? null : prev)), 1800)
    } catch {}
  }

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
      if (errorMsg) setErrorMsg(null)
    },
    [errorMsg]
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const trimmedName = form.name.trim()
    const trimmedEmail = form.email.trim()
    const trimmedMessage = form.message.trim()

    if (trimmedName.length < 2) {
      setStatus('error')
      setErrorMsg('Please enter your name (at least 2 characters).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setStatus('error')
      setErrorMsg('Please enter a valid email address.')
      return
    }
    if (trimmedMessage.length < 10) {
      setStatus('error')
      setErrorMsg('Please enter a message (at least 10 characters).')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: form.subject.trim(),
          message: trimmedMessage,
          hp: form.hp,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.ok) {
        setStatus('error')
        setErrorMsg(data?.error || 'Failed to send message. Please try again.')
        return
      }

      setStatus('sent')
      setForm({ name: '', email: '', subject: '', message: '', hp: '' })
      setTimeout(() => setStatus('idle'), 4500)
    } catch {
      setStatus('error')
      setErrorMsg('Network error while sending message. Please try again.')
    }
  }

  const contactItems = [
    { label: 'Email', value: profile.email, href: safeHref(`mailto:${profile.email}`, { allowMailto: true }), copyable: true, color: '#818cf8' },
    { label: 'Phone (Primary)', value: profile.phonePrimary, href: safeHref(`tel:${profile.phonePrimary.replace(/[^+\d]/g, '')}`, { allowTel: true }), copyable: true, color: '#22d3ee' },
    { label: 'Phone (Alt)', value: profile.phoneSecondary, href: safeHref(`tel:${profile.phoneSecondary.replace(/[^+\d]/g, '')}`, { allowTel: true }), copyable: true, color: '#c084fc' },
    { label: 'Location', value: profile.address, href: null, copyable: false, color: '#34d399' },
  ]

  const socials = [
    { name: 'LinkedIn', href: safeHref(profile.linkedin), color: '#38bdf8' },
    { name: 'GitHub', href: safeHref(profile.github), color: '#a855f7' },
    { name: 'Twitter / X', href: safeHref(profile.twitter), color: '#22d3ee' },
    { name: 'Facebook', href: safeHref(profile.facebook), color: '#818cf8' },
  ]

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <div className="section-band border-b-0">
          <div className="bento-rail">
            <SectionHeader
              index="08"
              title="Get in"
              emphasis="Touch"
              standfirst="Building an ambitious Multi-Agent, Hybrid RAG, or distributed AI platform? Let's architect it together."
            />

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 min-w-0">
              {/* Left Column: 3D Globe + Direct Channels + Socials */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, ease: EASE }}
                className="xl:col-span-5 space-y-4"
              >
                <GlobeBeacon3D />

                <div className="bento-card">
                  <div className="bento-card-inner p-6 relative overflow-hidden">
                    <div
                      className="absolute top-0 inset-x-0 h-[2.5px]"
                      style={{ background: 'linear-gradient(90deg, #34d399, #22d3ee, #818cf8)' }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute -bottom-16 -right-12 w-48 h-48 rounded-full pointer-events-none blur-3xl opacity-75"
                      style={{ background: 'radial-gradient(circle, rgba(52, 211, 153, 0.20) 0%, transparent 72%)' }}
                      aria-hidden="true"
                    />

                    <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
                      <p className="bento-kicker">DIRECT CHANNELS</p>
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold"
                        style={{
                          background: 'rgba(52, 211, 153, 0.14)',
                          border: '1px solid rgba(52, 211, 153, 0.36)',
                          color: '#34d399',
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" style={{ boxShadow: '0 0 8px #34d399' }} aria-hidden="true" />
                        GMT+6 · Active
                      </span>
                    </div>

                    <dl className="divide-y divide-[--hairline] relative z-10">
                      {contactItems.map(item => {
                        const isCopied = copiedContact === item.label
                        return (
                          <div key={item.label} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <dt className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[--text-dim]">
                                <span
                                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }}
                                  aria-hidden="true"
                                />
                                {item.label}
                              </dt>
                              <dd className="text-[14px] font-semibold text-[--text] break-words mt-0.5 pl-3.5">
                                {item.href ? (
                                  <a href={item.href} className="hover:text-[--brand] transition-colors">
                                    {item.value}
                                  </a>
                                ) : (
                                  item.value
                                )}
                              </dd>
                            </div>
                            {item.copyable && (
                              <motion.button
                                type="button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.94 }}
                                onClick={e => copyValue(e, item.label, item.value)}
                                className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold transition-colors cursor-pointer flex-shrink-0"
                                style={{
                                  background: isCopied ? 'rgba(52, 211, 153, 0.16)' : 'var(--bg-2)',
                                  border: `1px solid ${isCopied ? 'rgba(52, 211, 153, 0.45)' : 'var(--hairline-strong)'}`,
                                  color: isCopied ? '#34d399' : 'var(--text-muted)',
                                }}
                              >
                                {isCopied ? 'Copied ✓' : 'Copy'}
                              </motion.button>
                            )}
                          </div>
                        )
                      })}
                    </dl>

                    <div className="grid grid-cols-2 gap-2 pt-4 mt-2 border-t border-[--hairline] relative z-10">
                      {socials.map(s => (
                        <motion.a
                          key={s.name}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                          className="bento-subcard px-3.5 py-2.5 flex items-center justify-between text-[13px] font-semibold text-[--text-muted] hover:text-[--text]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }}
                              aria-hidden="true"
                            />
                            {s.name}
                          </span>
                          <span className="font-mono text-xs" style={{ color: s.color }}>↗</span>
                        </motion.a>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right Column: Direct Inquiry Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
                className="xl:col-span-7 bento-card"
              >
                <div className="bento-card-inner p-6 sm:p-8 h-full relative overflow-hidden">
                  <div
                    className="absolute top-0 inset-x-0 h-[3px]"
                    style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7, #22d3ee, #34d399)' }}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute -top-20 -right-16 w-60 h-60 rounded-full pointer-events-none blur-3xl opacity-75"
                    style={{ background: 'radial-gradient(circle, rgba(129, 140, 248, 0.22) 0%, rgba(168, 85, 247, 0.14) 55%, transparent 75%)' }}
                    aria-hidden="true"
                  />

                  <div className="relative z-10">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
                      <div>
                        <p className="bento-kicker">DIRECT INQUIRY</p>
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[--text] mt-1">
                          Send a <span className="gradient-text">message</span>
                        </h3>
                        <p className="text-[14px] text-[--text-muted] mt-1">
                          Share your system design challenge, AI roadmap, or engineering role.
                        </p>
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold"
                        style={{
                          background: 'rgba(129, 140, 248, 0.12)',
                          border: '1px solid rgba(129, 140, 248, 0.34)',
                          color: '#818cf8',
                        }}
                      >
                        Reply SLA · &lt; 24h
                      </span>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field
                          id="contact-name" name="name" label="Name" required
                          value={form.name} placeholder="Alex Rivera"
                          focused={focused === 'name'} onChange={handleChange}
                          onFocus={() => setFocused('name')} onBlur={() => setFocused(null)}
                        />
                        <Field
                          id="contact-email" name="email" label="Email" type="email" required
                          value={form.email} placeholder="alex@company.com"
                          focused={focused === 'email'} onChange={handleChange}
                          onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                        />
                      </div>

                      <Field
                        id="contact-subject" name="subject" label="Subject"
                        value={form.subject} placeholder="Multi-Agent Architecture / Advisory / Engineering Role"
                        focused={focused === 'subject'} onChange={handleChange}
                        onFocus={() => setFocused('subject')} onBlur={() => setFocused(null)}
                      />

                      <Field
                        id="contact-message" name="message" label="Message" required rows={5}
                        value={form.message} placeholder="Share your architecture goals, timeline, or engineering challenge..."
                        focused={focused === 'message'} onChange={handleChange}
                        onFocus={() => setFocused('message')} onBlur={() => setFocused(null)}
                        trailing={
                          <span className="font-mono font-normal normal-case tracking-normal text-[--text-dim]">
                            {form.message.length} chars
                          </span>
                        }
                      />

                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="contact-hp">Website</label>
                        <input
                          id="contact-hp"
                          name="hp"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={form.hp}
                          onChange={handleChange}
                        />
                      </div>

                      <AnimatePresence>
                        {errorMsg && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            role="alert"
                            className="px-4 py-3 rounded-xl text-xs font-mono font-semibold"
                            style={{
                              background: 'rgba(239, 68, 68, 0.14)',
                              border: '1px solid rgba(239, 68, 68, 0.42)',
                              color: '#f87171',
                            }}
                          >
                            {errorMsg}
                          </motion.div>
                        )}
                        {status === 'sent' && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            role="status"
                            className="px-4 py-3 rounded-xl text-xs font-mono font-semibold"
                            style={{
                              background: 'rgba(52, 211, 153, 0.14)',
                              border: '1px solid rgba(52, 211, 153, 0.42)',
                              color: '#34d399',
                            }}
                          >
                            Message delivered successfully! I will follow up shortly.
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <motion.button
                        type="submit"
                        disabled={status === 'sending' || status === 'sent'}
                        aria-busy={status === 'sending'}
                        whileHover={{ scale: status === 'idle' || status === 'error' ? 1.01 : 1 }}
                        whileTap={{ scale: status === 'idle' || status === 'error' ? 0.98 : 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="btn btn-primary w-full h-12 text-sm font-semibold disabled:cursor-not-allowed"
                      >
                        {status === 'sending' ? 'Sending…'
                          : status === 'sent' ? 'Message Sent ✓'
                          : <>Send Message <span aria-hidden="true">→</span></>}
                      </motion.button>
                    </form>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
