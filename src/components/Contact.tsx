'use client'
import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D } from './Spatial3D'
import SectionHeader from './SectionHeader'

const GlobeBeacon3D = dynamic(() => import('./GlobeBeacon3D'), {
  loading: () => <div className="h-[168px] glass-card animate-pulse" aria-hidden="true" />,
})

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
    className: 'w-full px-4 py-3.5 text-[15px] sm:text-[16px] font-medium bg-transparent outline-none placeholder:text-[--text-dim] resize-none',
    style: { color: 'var(--text)' },
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="flex items-center justify-between text-[12px] font-mono font-bold uppercase tracking-[0.16em] text-[--text-dim]"
      >
        <span className="flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full transition-all duration-300"
            style={{
              background: focused ? 'var(--accent)' : 'var(--text-dim)',
            }}
            aria-hidden="true"
          />
          {label}
        </span>
        {trailing}
      </label>
      <div
        className="input-box transition-all duration-200"
        style={{
          borderRadius: 'var(--r-md)',
          background: 'var(--bg-2)',
          border: `1px solid ${focused ? 'var(--accent)' : 'var(--border)'}`,
          boxShadow: focused ? '0 0 0 3px rgb(var(--accent-rgb) / 0.14)' : 'none',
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
  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '', hp: '' })
  const [status, setStatus]   = useState<Status>('idle')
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
    { label: 'Email',           value: profile.email,          href: safeHref(`mailto:${profile.email}`, { allowMailto: true }) },
    { label: 'Phone (Primary)', value: profile.phonePrimary,   href: safeHref(`tel:${profile.phonePrimary.replace(/[^+\d]/g, '')}`, { allowTel: true }) },
    { label: 'Phone (Alt)',     value: profile.phoneSecondary, href: safeHref(`tel:${profile.phoneSecondary.replace(/[^+\d]/g, '')}`, { allowTel: true }) },
    { label: 'Address',         value: profile.address,        href: null },
    { label: 'Website',         value: profile.website,        href: safeHref(`https://${profile.website.replace(/^https?:\/\//, '')}`) },
  ]

  const socials = [
    { name: 'LinkedIn', href: safeHref(profile.linkedin) },
    { name: 'GitHub',   href: safeHref(profile.github) },
    { name: 'Twitter',  href: safeHref(profile.twitter) },
    { name: 'Facebook', href: safeHref(profile.facebook) },
  ]

  return (
    <section id="contact" className="section">
      <div className="container-x">
        <SectionHeader
          index="08"
          title="Get In"
          emphasis="Touch"
          standfirst="Building an ambitious Multi-Agent, Hybrid RAG, or distributed AI platform? Let's architect it together."
        />

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12">
          <MotionReveal3D direction="left" className="space-y-3">
            <GlobeBeacon3D />

            {contactItems.map((item, idx) => {
              const Tag = item.href ? 'a' : 'div'
              const isCopyable = item.label === 'Email' || item.label.startsWith('Phone')
              return (
                <SpatialCard3D
                  key={item.label}
                  reveal
                  revealDelay={idx * 0.05}
                  intensity={5}
                  lift={-3}
                  className="glass-card px-4.5 py-3.5"
                >
                  <Tag
                    {...(item.href
                      ? {
                          href: item.href,
                          target: item.href.startsWith('http') ? '_blank' : undefined,
                          rel: item.href.startsWith('http') ? 'noopener noreferrer' : undefined,
                        }
                      : {})}
                    className="group flex items-center gap-4 relative z-10"
                  >
                    <span
                      className="w-1 self-stretch rounded-full flex-shrink-0"
                      style={{ background: 'var(--border-hi)' }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[--text-dim] mb-0.5">
                        {item.label}
                      </span>
                      <span
                        className="block text-[15px] sm:text-[15.5px] font-semibold break-words transition-colors duration-200 group-hover:text-[--accent]"
                        style={{ color: 'var(--text)' }}
                      >
                        {item.value}
                      </span>
                    </span>
                    {isCopyable && (
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={e => copyValue(e, item.label, item.value)}
                        className="relative z-10 px-2.5 py-1 rounded text-[10.5px] font-mono font-bold border border-[--border] text-[--text-dim] hover:text-[--accent] hover:border-[--accent-line] cursor-pointer flex-shrink-0"
                      >
                        {copiedContact === item.label ? 'Copied ✓' : 'Copy'}
                      </motion.button>
                    )}
                  </Tag>
                </SpatialCard3D>
              )
            })}

            <div className="pt-4">
              <div className="grid grid-cols-2 gap-2.5">
                {socials.map((s, idx) => (
                  <SpatialCard3D
                    key={s.name}
                    reveal
                    revealDelay={idx * 0.04}
                    intensity={7}
                    lift={-3}
                    className="glass-card"
                  >
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between px-4 py-3 relative z-10"
                    >
                      <span className="text-[14px] font-bold text-[--text-muted] group-hover:text-[--accent] transition-colors">
                        {s.name}
                      </span>
                      <span className="text-xs font-mono text-[--text-dim] group-hover:text-[--accent]">↗</span>
                    </a>
                  </SpatialCard3D>
                ))}
              </div>
            </div>
          </MotionReveal3D>

          <MotionReveal3D direction="right" delay={0.08}>
            <SpatialCard3D
              intensity={3}
              lift={-2}
              className="glass-card border-beam atelier-reticle p-6 sm:p-8 md:p-9 relative overflow-hidden h-full"
            >
              <h3
                className="flex items-center gap-2.5 text-2xl sm:text-[26px] font-bold tracking-[-0.02em] mb-1.5 relative z-10"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <span className="w-1.5 h-6 rounded-full" style={{ background: 'var(--accent)' }} aria-hidden="true" />
                Direct{' '}
                <span className="editorial-serif font-normal text-[1.15em]" style={{ color: 'var(--accent)' }}>
                  Inquiry
                </span>
              </h3>
              <p className="text-[15px] sm:text-[15.5px] font-normal text-[--text-dim] mb-7 pl-4 relative z-10">
                I typically reply within 24 hours.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-5 relative z-10">
                <div className="grid sm:grid-cols-2 gap-5">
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
                    <span className="font-mono font-semibold normal-case tracking-normal">
                      {form.message.length} chars
                    </span>
                  }
                />

                {/* Honeypot field */}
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
                      className="px-4 py-3 rounded-xl text-xs font-mono font-bold"
                      style={{
                        background: 'rgb(239 68 68 / 0.14)',
                        border: '1px solid rgb(239 68 68 / 0.45)',
                        color: '#ef4444',
                      }}
                    >
                      {errorMsg}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={status === 'sending' || status === 'sent'}
                  aria-busy={status === 'sending'}
                  className="btn btn-primary w-full py-4 text-[15.5px] sm:text-[16px] font-bold tracking-tight disabled:cursor-not-allowed"
                >
                  {status === 'sending' ? 'Sending…'
                    : status === 'sent'  ? 'Message Sent ✓'
                    : <>Send Message <span aria-hidden="true">→</span></>}
                </motion.button>
              </form>
            </SpatialCard3D>
          </MotionReveal3D>
        </div>
      </div>
    </section>
  )
}
