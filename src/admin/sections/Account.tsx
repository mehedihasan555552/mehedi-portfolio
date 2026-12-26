'use client'
import { useState } from 'react'
import { call, messageOf } from '../api'
import Head from '../Head'
import { signOut } from '../signOut'
import { useAdmin } from '../store'
import { toast } from '../toast'

export default function Account() {
  const { state } = useAdmin()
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
    } catch (error) {
      setProblem(messageOf(error))
    }
    setBusy(false)
  }

  return (
    <>
      <Head title="Account" note={`You are signed in as ${state.email}.`}>
        <button type="button" className="button button-quiet" onClick={signOut}>
          Sign out
        </button>
      </Head>
      <form className="account" onSubmit={submit}>
        <h2>Change the password</h2>
        <input type="email" name="email" autoComplete="username" value={state.email} readOnly hidden />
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
    </>
  )
}
