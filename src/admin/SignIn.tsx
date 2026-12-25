'use client'
import { startTransition, useEffect, useState, type ComponentType } from 'react'
import { call } from './api'
import SignInForm from './SignInForm'
import Threshold from './Threshold'
import type { State } from './types'

const loadAdmin = () => import('./Admin')

export default function SignIn() {
  const [lit, setLit] = useState(false)
  const [open, setOpen] = useState<{ Admin: ComponentType<{ initial: State }>; state: State } | null>(null)

  // Typing the password takes longer than loading what comes after it.
  useEffect(() => {
    loadAdmin()
  }, [])

  if (open) return <open.Admin initial={open.state} />

  return (
    <Threshold lit={lit}>
      <h1>Admin</h1>
      <p className="lead">Sign in to edit the site.</p>
      <SignInForm
        onBusy={setLit}
        onDone={async () => {
          const [{ default: Admin }, state] = await Promise.all([loadAdmin(), call<State>('GET', '/state')])
          startTransition(() => setOpen({ Admin, state }))
        }}
      >
        <a className="plain" href="/">
          Back to the site
        </a>
      </SignInForm>
    </Threshold>
  )
}
