'use client'
import { useEffect, useState } from 'react'
import { ask } from '../dialogs'
import { download } from '../download'
import { fullDate, plural, When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { findOldCopy, type OldCopy } from '../oldCopy'
import { useAdmin } from '../store'
import { attempt, toast } from '../toast'

const FIRST = 15

export default function Versions() {
  const { state, restore } = useAdmin()
  const { revisions } = state
  const [busy, setBusy] = useState<number | null>(null)
  const [all, setAll] = useState(false)

  return (
    <>
      <Head title="Versions and backup" note="Every save makes a version. The last hundred are kept, and you can go back to any of them." />

      <div className="two">
        <section>
          <h2 className="rows-title">Versions</h2>
          <ol className="rows versions">
            {(all ? revisions : revisions.slice(0, FIRST)).map((r, i) => (
              <li key={r.id} className="row">
                <div className="row-main">
                  <b>{r.summary}</b>
                  <When at={r.createdAt} />
                </div>
                {i ? (
                  <button
                    type="button"
                    className="plain"
                    disabled={busy !== null}
                    aria-label={`Go back to this version: ${r.summary}`}
                    onClick={async () => {
                      setBusy(r.id)
                      await attempt(() => restore(r.id))
                      setBusy(null)
                    }}
                  >
                    <Icon name="undo" size={18} /> {busy === r.id ? 'Going back…' : 'Go back to this'}
                  </button>
                ) : (
                  <span className="versions-now">On the site now</span>
                )}
              </li>
            ))}
          </ol>
          {!all && revisions.length > FIRST && (
            <button type="button" className="plain" onClick={() => setAll(true)}>
              Show all {plural(revisions.length, 'version')}
            </button>
          )}
        </section>

        <div>
          <Places />
          <Backup />
        </div>
      </div>
    </>
  )
}

function Places() {
  const { database, files, email, missing } = useAdmin().state.services
  const moving = missing.includes('DATABASE_URL')
  return (
    <section className="side-part">
      <h2>Where it is kept</h2>
      <dl className="facts">
        <div>
          <dt>Content</dt>
          <dd>{database.supabase ? 'Supabase database' : `Not in Supabase (${database.where})`}</dd>
        </div>
        <div>
          <dt>Files</dt>
          <dd>{files.supabase ? `Supabase Storage, bucket “${files.where}”` : 'A folder on this computer'}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{email ? 'Messages are also sent to you' : 'Not set up'}</dd>
        </div>
      </dl>
      {missing.length > 0 && (
        <ol className="steps">
          {moving && <li>Download a backup below, so that everything you changed here comes along.</li>}
          <li>Open your project at supabase.com, or create one.</li>
          <li>
            Put <code>{missing.join(', ')}</code> into the backend’s <code>.env</code> file. The file says where to find{' '}
            {missing.length > 1 ? 'each of them' : 'it'}.
          </li>
          <li>
            Run <code>python manage.py setup</code> in the backend and start it again.{moving && ' Then load the backup here.'}
          </li>
        </ol>
      )}
    </section>
  )
}

function Backup() {
  const { state, importAll, reset, republish } = useAdmin()
  const [copy, setCopy] = useState<OldCopy | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => setCopy(findOldCopy(state.content)), [state.content])

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    await attempt(work)
    setBusy(false)
  }

  const load = async (file: File | undefined) => {
    if (!file) return
    let document: unknown
    try {
      document = JSON.parse(await file.text())
    } catch {
      return toast(`${file.name} is not a backup. It should be a .json file from this page.`, { bad: true })
    }
    const sure = await ask({
      title: 'Load this backup?',
      text: <p>It takes the place of everything that is here now. You can go back to the current version afterwards.</p>,
      yes: 'Load it',
    })
    if (sure) await run(() => importAll(document, 'The backup is loaded.'))
  }

  return (
    <section className="side-part">
      <h2>Backup</h2>
      <p>One file with all text and settings. Images are not in it, only their addresses.</p>
      <div className="stack">
        <button type="button" className="button" onClick={() => download('portfolio', 'json', JSON.stringify(state.content, null, 2), 'application/json')}>
          <Icon name="download" /> Download a backup
        </button>
        <label className="button button-quiet" aria-disabled={busy}>
          <Icon name="upload" /> Load a backup
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            disabled={busy}
            onChange={e => {
              load(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </label>
        {copy && (
          <button
            type="button"
            className="plain"
            disabled={busy}
            onClick={async () => {
              const sure = await ask({
                title: 'Use the old admin’s copy?',
                text: (
                  <p>
                    This browser holds a copy from the admin before this one{copy.savedAt && `, saved on ${fullDate(copy.savedAt)}`}. It takes
                    the place of everything that is here now. You can go back afterwards.
                  </p>
                ),
                yes: 'Use it',
              })
              if (sure) await run(() => importAll(copy.document, 'The old admin’s copy is loaded.'))
            }}
          >
            Use the copy from the old admin
          </button>
        )}
      </div>

      <h2>Upkeep</h2>
      <div className="stack">
        <button type="button" className="plain" disabled={busy} onClick={() => run(republish)}>
          Publish again after editing in Supabase
        </button>
        <button
          type="button"
          className="plain"
          disabled={busy}
          onClick={async () => {
            const sure = await ask({
              title: 'Start over with the built-in content?',
              text: <p>The content that came with the site takes the place of everything that is here now. You can go back afterwards.</p>,
              yes: 'Start over',
            })
            if (sure) await run(reset)
          }}
        >
          Start over with the built-in content
        </button>
      </div>
    </section>
  )
}
