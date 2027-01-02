'use client'
import { useState } from 'react'
import { call, messageOf } from '../api'
import { When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { deviceOf, placeOf } from '../people'
import { signOut } from '../signOut'
import { useAdmin } from '../store'
import { attempt, toast } from '../toast'
import type { Security } from '../types'
import { useLoaded } from '../useLoaded'

export default function Account() {
  const { state } = useAdmin()
  const security = useLoaded<Security>('/security')

  return (
    <>
      <Head title="Account" note={`You are signed in as ${state.email}.`}>
        <button type="button" className="button button-quiet" onClick={signOut}>
          Sign out
        </button>
      </Head>
      <div className="account-grid">
        <Devices {...security} />
        <Password email={state.email} onChanged={security.load} />
        <SignIns {...security} />
      </div>
    </>
  )
}

type Loaded = ReturnType<typeof useLoaded<Security>>

/** Every browser that is signed in at this moment. */
function Devices({ value, problem, load }: Loaded) {
  const end = (path: string, done: string) =>
    attempt(async () => {
      await call('DELETE', path)
      await load()
      toast(done)
    })
  const others = value?.sessions.filter(s => !s.here).length ?? 0
  return (
    <section>
      <h2>Signed in now</h2>
      {!value && <p className="nothing">{problem || 'Loading…'}</p>}
      <ul className="rows">
        {value?.sessions
          .toSorted((a, b) => Number(b.here) - Number(a.here))
          .map(s => (
            <li key={s.key} className="row">
              <div className="row-main">
                <h3>{deviceOf(s)}</h3>
                <p suppressHydrationWarning>
                  {placeOf(s)}, since <When at={s.at} full />
                </p>
              </div>
              {s.here ? (
                <span className="here-mark">This browser</span>
              ) : (
                <button type="button" className="plain" onClick={() => end(`/sessions/${s.key}`, 'Signed out there.')}>
                  Sign out
                </button>
              )}
            </li>
          ))}
      </ul>
      {others > 1 && (
        <button type="button" className="plain more-rows" onClick={() => end('/sessions', 'Every other device is signed out.')}>
          <Icon name="leave" size={18} /> Sign out everywhere else
        </button>
      )}
    </section>
  )
}

/** Who knocked at the door, and whether it opened. */
function SignIns({ value }: Loaded) {
  const [isAll, setAll] = useState(false)
  if (!value?.signIns.length) return null
  return (
    <section>
      <h2>Latest sign-ins</h2>
      <p className="hint">
        After five wrong passwords, a network has to wait for 15 minutes, then for an hour, and then for a day. This browser is known, so
        nobody who guesses can lock you out of it.
      </p>
      <ul className="rows sign-ins">
        {value.signIns.slice(0, isAll ? undefined : 6).map(s => (
          <li key={s.id} className="row" data-bad={!s.ok || undefined}>
            <div className="row-main">
              <h3>{s.ok ? 'Signed in' : s.locked ? 'Wrong password, and now has to wait' : 'Wrong password'}</h3>
              <p suppressHydrationWarning>
                {[deviceOf(s), placeOf(s), !s.ok && s.network, s.door === 'django' && 'in Django’s admin'].filter(Boolean).join(', ')}
              </p>
            </div>
            <When at={s.at} />
          </li>
        ))}
      </ul>
      {value.signIns.length > 6 && (
        <button type="button" className="plain more-rows" onClick={() => setAll(!isAll)}>
          {isAll ? 'Show fewer' : `Show all ${value.signIns.length}`}
        </button>
      )}
    </section>
  )
}

function Password({ email, onChanged }: { email: string; onChanged: () => void }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [shown, setShown] = useState(false)
  const type = shown ? 'text' : 'password'

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const { current, next } = Object.fromEntries(new FormData(form)) as Record<string, string>
    setBusy(true)
    setProblem('')
    try {
      await call('PUT', '/password', { current, new: next })
      form.reset()
      toast('Password changed. Every other device is signed out.')
      onChanged()
    } catch (error) {
      setProblem(messageOf(error))
    }
    setBusy(false)
  }

  return (
    <form className="account" onSubmit={submit}>
      <h2>Change the password</h2>
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <div className="control">
        <label htmlFor="current-password">Current password</label>
        <input id="current-password" name="current" type={type} autoComplete="current-password" required />
      </div>
      <div className="control">
        <label htmlFor="new-password">New password</label>
        <input id="new-password" name="next" type={type} autoComplete="new-password" minLength={10} aria-describedby="new-note" required />
        <p id="new-note" className="hint">
          At least 10 characters. A few words in a row are easy to remember and hard to guess.
        </p>
      </div>
      <label className="tick">
        <input type="checkbox" checked={shown} onChange={e => setShown(e.target.checked)} /> Show what I type
      </label>
      <p className="problem" role="alert">
        {problem}
      </p>
      <div className="actions">
        <button className="button" disabled={busy}>
          {busy ? 'Changing…' : 'Change password'}
        </button>
      </div>
    </form>
  )
}
