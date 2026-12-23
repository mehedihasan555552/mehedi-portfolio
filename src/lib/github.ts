import 'server-only'
import { createHash } from 'node:crypto'

/**
 * Reads and writes files in this site's own GitHub repository. Used where the project folder is
 * read-only, as on Vercel: every save is a commit, and Vercel rebuilds the site from it.
 */

const API = process.env.CONTENT_GITHUB_API || 'https://api.github.com'

export interface Repo {
  name: string
  branch: string
  token: string
}

/** A message that can be shown to the person using the admin as it is. */
export class GitHubError extends Error {}
/** The file on GitHub is not the version this change was based on. */
export class ConflictError extends Error {}

/** The repository and branch this deployment was built from, or null when no token is set. */
export function contentRepo(): Repo | null {
  const env = process.env
  const token = env.CONTENT_GITHUB_TOKEN?.trim()
  if (!token) return null
  const owner = env.VERCEL_GIT_REPO_OWNER
  const slug = env.VERCEL_GIT_REPO_SLUG
  const name = env.CONTENT_GITHUB_REPO?.trim() || (owner && slug ? `${owner}/${slug}` : '')
  const branch = env.CONTENT_GITHUB_BRANCH?.trim() || env.VERCEL_GIT_COMMIT_REF || ''
  if (!/^[\w.-]+\/[\w.-]+$/.test(name) || !branch) {
    throw new GitHubError(
      'A GitHub token is set, but not the repository it is for. Set CONTENT_GITHUB_REPO (owner/name) and CONTENT_GITHUB_BRANCH.'
    )
  }
  return { name, branch, token }
}

/** The id Git gives a file's content. GitHub needs it to replace a file safely. */
export const versionOf = (data: Buffer) =>
  createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex')

async function call(repo: Repo, path: string, init: RequestInit & { accept?: string } = {}) {
  const { accept = 'application/vnd.github+json', ...rest } = init
  try {
    return await fetch(`${API}/repos/${repo.name}${path}`, {
      ...rest,
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
      headers: {
        Accept: accept,
        Authorization: `Bearer ${repo.token}`,
        'User-Agent': 'portfolio-admin',
        'X-GitHub-Api-Version': '2026-03-10',
      },
    })
  } catch {
    throw new GitHubError('GitHub could not be reached, so nothing was saved. Try again in a moment.')
  }
}

/** Turns a refusal into something the site owner can act on. */
async function explain(repo: Repo, res: Response): Promise<Error> {
  const reason = String((await res.json().catch(() => null))?.message ?? '').replace(/\s+/g, ' ').trim()
  if (res.status === 401) {
    return new GitHubError('GitHub did not accept the access token. It has probably expired: create a new one and update CONTENT_GITHUB_TOKEN.')
  }
  if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') {
    return new GitHubError('GitHub is limiting requests from this token for now. Try again in an hour.')
  }
  if (res.status === 403) {
    return new GitHubError('The GitHub token may not write to this repository. It needs the "Contents" permission set to "Read and write".')
  }
  if (res.status === 404) {
    return new GitHubError(`GitHub cannot find ${repo.name} on branch ${repo.branch}. Check both names, and that the token was given access to the repository.`)
  }
  if ((res.status === 409 && /does not match|but expected/.test(reason)) || (res.status === 422 && /"sha"/.test(reason))) {
    return new ConflictError('This content changed somewhere else in the meantime.')
  }
  return new GitHubError(`GitHub refused the change${reason ? `: ${reason}` : ` (error ${res.status}).`}`)
}

const contentsPath = (repo: Repo, file: string) => `/contents/${file}?ref=${encodeURIComponent(repo.branch)}`

/** When the token stops working, as GitHub reports it on every reply. Null if it never does. */
const expiryOf = (res: Response) => {
  const date = new Date(res.headers.get('github-authentication-token-expiration') ?? '')
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** `file` is null when the branch exists but does not contain it. */
export async function readRepoFile(repo: Repo, path: string) {
  const res = await call(repo, contentsPath(repo, path), { accept: 'application/vnd.github.raw+json' })
  if (res.ok) {
    const data = Buffer.from(await res.arrayBuffer())
    return { file: { data, version: versionOf(data) }, tokenExpires: expiryOf(res) }
  }
  if (res.status !== 404) throw await explain(repo, res)
  // GitHub answers 404 for a missing file and for a repository the token cannot see. Tell them apart.
  const branch = await call(repo, `/branches/${encodeURIComponent(repo.branch)}`)
  if (!branch.ok) throw await explain(repo, branch)
  return { file: null, tokenExpires: expiryOf(branch) }
}

export async function listRepoFolder(repo: Repo, path: string): Promise<{ name: string; size: number }[]> {
  const res = await call(repo, contentsPath(repo, path))
  if (res.status === 404) return []
  if (!res.ok) throw await explain(repo, res)
  const entries: unknown = await res.json()
  return Array.isArray(entries) ? entries.filter(e => e.type === 'file').map(e => ({ name: e.name, size: e.size })) : []
}

/** Commits one file. `version` is the version being replaced, or null for a new file. */
export async function writeRepoFile(repo: Repo, path: string, data: Buffer, message: string, version: string | null) {
  const res = await call(repo, `/contents/${path}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      branch: repo.branch,
      content: data.toString('base64'),
      ...(version && { sha: version }),
    }),
  })
  if (!res.ok) throw await explain(repo, res)
  return versionOf(data)
}
