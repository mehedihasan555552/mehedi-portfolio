import { cookies } from 'next/headers'
import { Suspense } from 'react'
import Admin from '@/admin/Admin'
import Rail from '@/admin/Rail'
import SignIn from '@/admin/SignIn'
import Threshold from '@/admin/Threshold'
import Unreachable from '@/admin/Unreachable'
import { SESSION_COOKIE } from '@/lib/site'

/** One route for the whole admin. After the first load, moving around in it happens in the browser. */
export default async function AdminPage() {
  const session = (await cookies()).get(SESSION_COOKIE)?.value
  if (!process.env.API_URL || !process.env.API_KEY) return <NotConnected />
  if (!session) return <SignIn />
  return (
    <Suspense fallback={<Waiting />}>
      <Loaded session={session} />
    </Suspense>
  )
}

/** Fetches everything on the server, so the first thing on screen already has its data. */
async function Loaded({ session }: { session: string }) {
  const response = await fetch(new URL('/api/admin/state', process.env.API_URL), {
    headers: { cookie: `${SESSION_COOKIE}=${session}` },
    cache: 'no-store',
  }).catch(() => null)
  if (response?.status === 401) return <SignIn />
  if (response?.ok) return <Admin initial={await response.json()} />
  const reply = await response?.json().catch(() => null)
  return (
    <Unreachable
      reason={reply?.error ?? 'The site itself keeps working. Wait a moment and try again. If it stays like this, check whether the backend is running.'}
    />
  )
}

function Waiting() {
  return (
    <div className="admin">
      <aside className="side">
        <Rail />
      </aside>
      <main className="waiting" aria-busy="true">
        <i />
        <i />
        <i />
        <p role="status">Waking up the backend. On a free plan, this can take up to a minute.</p>
      </main>
    </div>
  )
}

function NotConnected() {
  return (
    <Threshold>
      <h1>No backend yet</h1>
      <p className="lead">
        This site does not know where its backend is. Set <code>API_URL</code> and <code>API_KEY</code> in its
        environment and start it again. The README has every step.
      </p>
      <div className="actions">
        <a className="button" href="/">
          Back to the site
        </a>
      </div>
    </Threshold>
  )
}
