'use client'
import { useRef, useState } from 'react'
import { tell } from '@/lib/visit'
import Icon from './Icon'

type Field = 'name' | 'email' | 'message'
type Errors = Partial<Record<Field, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function check(values: Record<string, string>): Errors {
  const errors: Errors = {}
  if (values.name.length < 2) errors.name = 'Enter your name.'
  if (!EMAIL.test(values.email)) errors.email = 'Enter an email address I can reply to, like name@company.com.'
  if (values.message.length < 10) errors.message = 'Write at least a sentence about what you need.'
  return errors
}

export default function ContactForm({ email }: { email: string }) {
  const form = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const values = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.trim()]))
    const found = check(values)
    setErrors(found)
    setFailure('')
    const firstError = Object.keys(found)[0]
    if (firstError) {
      form.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const reply = await res.json().catch(() => null)
      if (!res.ok || !reply?.ok) throw new Error(reply?.error)
      setStatus('sent')
      tell({ kind: 'message', label: 'Contact form', target: '' })
      form.current?.reset()
    } catch (err) {
      setStatus('idle')
      const reason = err instanceof Error && err.message !== 'Failed to fetch' ? err.message : ''
      setFailure(reason || 'The message did not go through. Check your connection and try again.')
    }
  }

  /** Clears a field's error as soon as it is being fixed. */
  const onInput = (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name as Field
    if (errors[name]) setErrors(({ [name]: _, ...rest }) => rest)
    if (status === 'sent') setStatus('idle')
  }

  const describe = (name: Field) =>
    errors[name] ? { 'aria-invalid': true as const, 'aria-describedby': `${name}-error` } : {}

  return (
    <form ref={form} className="contact-form" onSubmit={submit} onInput={onInput} noValidate>
      <div className="field">
        <label htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" autoComplete="name" maxLength={100} required {...describe('name')} />
        {errors.name && <p id="name-error">{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          {...describe('email')}
        />
        {errors.email && <p id="email-error">{errors.email}</p>}
      </div>
      <div className="field field-wide">
        <label htmlFor="contact-subject">
          Subject <span>(optional)</span>
        </label>
        <input id="contact-subject" name="subject" maxLength={150} />
      </div>
      <div className="field field-wide">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" rows={5} maxLength={5000} required {...describe('message')} />
        {errors.message && <p id="message-error">{errors.message}</p>}
      </div>
      {/* Left empty by people, filled in by bots. */}
      <div className="trap" aria-hidden="true">
        <label htmlFor="contact-hp">Website</label>
        <input id="contact-hp" name="hp" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-foot">
        <button type="submit" className="button" disabled={status === 'sending'} aria-busy={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send message'} <Icon name="arrow" />
        </button>
        <p>I reply within 24 hours.</p>
      </div>
      <div role="status" className="form-status">
        {status === 'sent' && <p className="form-sent">Message sent. I’ll reply to the address you gave.</p>}
        {failure && (
          <p className="form-failed">
            {failure} You can also write to <a href={`mailto:${email}`}>{email}</a>.
          </p>
        )}
      </div>
    </form>
  )
}
