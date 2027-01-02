'use client'
import { useEffect, useId, useState } from 'react'
import { ApiError, messageOf, signIn } from './api'

interface Props {
  /** Known when a session ended while the admin was open. */
  email?: string
  onBusy?: (busy: boolean) => void
  onDone: () => Promise<void> | void
  children?: React.ReactNode
}

/** "14:05", or "1:59:30" when it takes hours. */
function clock(seconds: number): string {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0'))
  return (parts[0] === '00' ? parts.slice(1) : parts).join(':').replace(/^0(?=\d)/, '')
}

/** Counts down to a moment, and then says so by being 0. */
function useCountdown(until: number): number {
  const left = () => Math.max(0, Math.ceil((until - Date.now()) / 1000))
  const [seconds, setSeconds] = useState(left)
  useEffect(() => {
    setSeconds(left())
    const timer = setInterval(() => setSeconds(left()), 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until])
  return seconds
}

export default function SignInForm({ email, onBusy, onDone, children }: Props) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [shown, setShown] = useState(false)
  const [until, setUntil] = useState(0)
  const wait = useCountdown(until)
  const isLocked = until > 0 && wait > 0

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const turn = (on: boolean) => {
      setBusy(on)
      onBusy?.(on)
    }
    turn(true)
    setProblem('')
    setUntil(0)
    try {
      await signIn(String(data.get('email')), String(data.get('password')))
      await onDone()
    } catch (error) {
      const { retryAfter, triesLeft } = error instanceof ApiError ? error.details : {}
      if (typeof retryAfter === 'number') setUntil(Date.now() + retryAfter * 1000)
      const last = typeof triesLeft === 'number' && triesLeft <= 3 && ` ${triesLeft === 1 ? 'One more try' : `${triesLeft} more tries`}, then you have to wait.`
      setProblem(messageOf(error) + (last || ''))
      turn(false)
    }
  }

  return (
    <form className="sign-in" onSubmit={submit}>
      <div className="control">
        <label htmlFor={`${id}-email`}>Email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={email}
          autoFocus={!email}
          required
        />
      </div>
      <div className="control">
        <label htmlFor={`${id}-password`}>Password</label>
        <span className="control-row">
          <input
            id={`${id}-password`}
            name="password"
            type={shown ? 'text' : 'password'}
            autoComplete="current-password"
            autoFocus={Boolean(email)}
            aria-describedby={problem ? `${id}-problem` : undefined}
            required
          />
          <button type="button" className="control-side" aria-pressed={shown} onClick={() => setShown(!shown)}>
            {shown ? 'Hide' : 'Show'}
          </button>
        </span>
      </div>
      <p id={`${id}-problem`} className="problem" role="alert">
        {until > 0 && !isLocked ? 'You can try again now.' : problem}
      </p>
      <div className="actions">
        <button className="button" disabled={busy || isLocked} aria-busy={busy}>
          {busy ? 'Signing in…' : isLocked ? `Wait ${clock(wait)}` : 'Sign in'}
        </button>
        {children}
      </div>
    </form>
  )
}
