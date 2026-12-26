'use client'
import { useId, useState } from 'react'
import { messageOf, signIn } from './api'

interface Props {
  /** Known when a session ended while the admin was open. */
  email?: string
  onBusy?: (busy: boolean) => void
  onDone: () => Promise<void> | void
  children?: React.ReactNode
}

export default function SignInForm({ email, onBusy, onDone, children }: Props) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [shown, setShown] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const turn = (on: boolean) => {
      setBusy(on)
      onBusy?.(on)
    }
    turn(true)
    setProblem('')
    try {
      await signIn(String(data.get('email')), String(data.get('password')))
      await onDone()
    } catch (error) {
      setProblem(messageOf(error))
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
        {problem}
      </p>
      <div className="actions">
        <button className="button" disabled={busy} aria-busy={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        {children}
      </div>
    </form>
  )
}
