'use client'
import { useEffect, useState } from 'react'
import Days from '../Days'
import { When, plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { To } from '../navigation'
import { Here, pageName } from '../people'
import Ranking from '../Ranking'
import { dismissOldCopy, findOldCopy, wasDismissed, withMissing, type OldCopy } from '../oldCopy'
import { useAdmin } from '../store'
import { attempt } from '../toast'

export default function Overview() {
  const { state } = useAdmin()
  const { messages, revisions, statistics, content, present } = state
  const unread = messages.filter(m => !m.read).length
  // Saving the same entry a few times in a row counts as one change.
  const changes = revisions.filter((r, i) => r.summary !== revisions[i - 1]?.summary)

  return (
    <>
      <Head title="Overview" note={summary(unread, statistics.points.at(-1)!.visitors)}>
        <To className="button" href="/admin/articles/new">
          <Icon name="plus" /> New article
        </To>
        <To className="button button-quiet" href="/admin/projects/new">
          New project
        </To>
      </Head>

      <FromOldAdmin />
      <NotPermanent />
      {present.some(p => p.kind === 'person') && <Here present={present} content={content} />}
      <Days statistics={statistics} />

      <div className="bays">
        <section>
          <h2>
            <To href="/admin/messages">Messages</To>
          </h2>
          {messages.length ? (
            <ul className="brief">
              {messages.slice(0, 5).map(m => (
                <li key={m.id}>
                  <To href={`/admin/messages/${m.id}`} data-new={!m.read || undefined}>
                    <b>{m.name}</b>
                    <span>{m.subject || m.body}</span>
                    <When at={m.createdAt} />
                  </To>
                </li>
              ))}
            </ul>
          ) : (
            <p className="nothing">Nobody has written yet. Messages from the contact form arrive here.</p>
          )}
        </section>

        <Ranking title={<To href="/admin/visitors">Most opened pages</To>} items={statistics.pages} show={path => pageName(path, content)} most={6} />

        <section>
          <h2>
            <To href="/admin/versions">Latest changes</To>
          </h2>
          <ul className="brief">
            {changes.slice(0, 5).map(r => (
              <li key={r.id}>
                <p>
                  <span>{r.summary}</span>
                  <When at={r.createdAt} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function summary(unread: number, today: number) {
  const visitors = today ? `${plural(today, 'visitor')} today` : 'No visitors yet today'
  return unread ? `${plural(unread, 'new message')}. ${visitors}.` : `${visitors}.`
}

/** Entries that exist only in the copy which the old admin left in this browser. */
function FromOldAdmin() {
  const { state, importAll } = useAdmin()
  const [copy, setCopy] = useState<OldCopy | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setCopy(wasDismissed() ? null : findOldCopy(state.content))
  }, [state.content])

  const missing = copy ? [...copy.missing.blogs, ...copy.missing.projects] : []
  if (!copy || !missing.length) return null
  return (
    <div className="strip">
      <p>
        This browser still has {plural(missing.length, 'entry', 'entries')} from the old admin that {missing.length === 1 ? 'is' : 'are'}{' '}
        not here: {missing.map(e => `“${e.title}”`).join(', ')}.
      </p>
      <div className="actions">
        <button
          type="button"
          className="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            await attempt(() => importAll(withMissing(state.content, copy), `Added ${plural(missing.length, 'entry', 'entries')} from the old admin.`))
            setBusy(false)
          }}
        >
          {busy ? 'Adding…' : 'Add to this site'}
        </button>
        <button
          type="button"
          className="plain"
          onClick={() => {
            dismissOldCopy()
            setCopy(null)
          }}
        >
          Leave it out
        </button>
      </div>
    </div>
  )
}

function NotPermanent() {
  const { missing } = useAdmin().state.services
  if (!missing.length) return null
  const content = missing.includes('DATABASE_URL')
  const what = !content ? 'Files are' : missing.length > 1 ? 'Content and files are' : 'Content is'
  return (
    <div className="strip">
      <p>
        {what} not in Supabase yet, but only on the computer that runs the backend. Still missing:{' '}
        <code>{missing.join(', ')}</code>
      </p>
      <To className="plain" href="/admin/versions">
        How to connect it
      </To>
    </div>
  )
}
