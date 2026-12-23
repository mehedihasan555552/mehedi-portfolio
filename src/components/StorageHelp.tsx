import type { StorageStatus } from '@/lib/storage'

/** GitHub fills in the form from this address: write access to files, for the longest time allowed. */
const NEW_TOKEN =
  'https://github.com/settings/personal-access-tokens/new?name=Portfolio+admin&description=Saves+edits+made+in+the+portfolio+admin&expires_in=366&contents=write'

const WARN_DAYS = 14
const daysUntil = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000))
const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

const code = 'px-1.5 py-0.5 rounded bg-[--bg-2] text-[--accent] font-mono font-bold'

/** Shown on every tab, but only when saving is broken or about to be. */
export function StorageNotice({ storage, onOpen }: { storage: StorageStatus; onOpen: () => void }) {
  const days = storage.tokenExpires ? daysUntil(storage.tokenExpires) : Infinity
  const text =
    storage.problem ??
    (storage.kind === 'temporary'
      ? 'Edits made here do not last, because this site has nowhere permanent to save them.'
      : days <= WARN_DAYS
      ? `Saving stops in ${days} ${days === 1 ? 'day' : 'days'}, when the GitHub token expires. Replace it before then.`
      : null)
  if (!text) return null
  return (
    <div
      className="p-4 rounded-2xl text-sm font-semibold text-[--text] flex flex-wrap items-center justify-between gap-3"
      style={{ background: 'var(--bg-2)', border: '1.5px solid var(--accent-line)' }}
    >
      <span className="flex-1 min-w-[16rem]">⚠ {text}</span>
      <button type="button" onClick={onOpen} className="btn btn-ghost text-xs py-2 px-4 font-mono font-bold">
        Open Storage &amp; Backup
      </button>
    </div>
  )
}

function ConnectSteps() {
  return (
    <ol className="space-y-2.5 list-decimal pl-5">
      <li>
        <a href={NEW_TOKEN} target="_blank" rel="noopener noreferrer" className="underline font-bold text-[--accent]">
          Create an access token on GitHub
        </a>
        . The form is already filled in. Under &quot;Repository access&quot;, choose &quot;Only select
        repositories&quot; and pick this site&apos;s repository.
      </li>
      <li>
        In Vercel, open this project&apos;s environment variables. Add <code className={code}>CONTENT_GITHUB_TOKEN</code>{' '}
        with the token as its value, and tick &quot;Enable access to System Environment Variables&quot;.
      </li>
      <li>Redeploy the site. The project has to be connected to the same GitHub repository.</li>
    </ol>
  )
}

/** Explains where edits go on this particular host, and how to make them permanent if they are not. */
export default function StorageHelp({ storage }: { storage: StorageStatus }) {
  const { kind, repo, branch, tokenExpires, problem } = storage
  return (
    <div className="space-y-4 text-sm font-semibold text-[--text-muted] leading-relaxed max-w-3xl">
      <h2 className="text-xl font-extrabold text-[--text]" style={{ fontFamily: 'var(--font-display)' }}>
        Where your edits are kept
      </h2>

      {problem && <p className="text-[--text]">⚠ {problem}</p>}

      {kind === 'github' && (
        <>
          {repo && (
            <p>
              Every save is a commit to <code className={code}>{repo}</code> on the branch{' '}
              <code className={code}>{branch}</code>. The site shows it once Vercel has rebuilt it.{' '}
              <a
                href={`https://github.com/${repo}/commits/${branch}/src/data/local-db.json`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold text-[--accent]"
              >
                See every past version
              </a>
              .
            </p>
          )}
          <p>
            {tokenExpires
              ? `The access token works until ${dateOf(tokenExpires)}. This page warns you ${WARN_DAYS} days before.`
              : problem
              ? null
              : 'The access token has no end date.'}
          </p>
          <details>
            <summary className="cursor-pointer font-bold text-[--text]">Replace the access token</summary>
            <div className="pt-3">
              <ConnectSteps />
            </div>
          </details>
        </>
      )}

      {kind === 'project' && !problem && (
        <p>
          Edits are written to <code className={code}>src/data/local-db.json</code>, and images to{' '}
          <code className={code}>public/images</code>, in this project&apos;s folder. If you publish the site from Git,
          commit both.
        </p>
      )}

      {kind === 'temporary' && (
        <>
          <p>
            This host does not let the site write to its own folder, so an edit is lost when the server restarts. Connect
            GitHub to make every save permanent:
          </p>
          <ConnectSteps />
          <p>Until then, download a copy below after editing and commit it as src/data/local-db.json.</p>
        </>
      )}
    </div>
  )
}
