/** A repository on GitHub. */
export interface Repo {
  owner: string
  name: string
}

/** Addresses on GitHub that look like a repository, but are pages of GitHub itself. */
const PAGES = /^(orgs|users|topics|settings|features|marketplace|sponsors|collections|search|apps)$/i

/** The repository that a link leads to. A link to a person, or to somewhere else, has none. */
export function repoIn(link: string): Repo | null {
  const [, owner, name] =
    link.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i) ?? []
  return owner && name && !PAGES.test(owner) ? { owner, name } : null
}

export const pageOf = ({ owner, name }: Repo) => `https://github.com/${owner}/${name}`

/** HEAD is the newest state of the main branch, whatever that branch is called. */
export const FILES = 'https://raw.githubusercontent.com/'
export const filesOf = ({ owner, name }: Repo) => `${FILES}${owner}/${name}/HEAD/`

/** A public copy of everything on GitHub. It only matters when GitHub itself does not answer. */
const mirrorOf = ({ owner, name }: Repo) => `https://cdn.jsdelivr.net/gh/${owner}/${name}/`

/** Where GitHub looks for a README, most common first. */
const PLACES = ['README.md', 'readme.md', 'Readme.md', '.github/README.md', 'docs/README.md']

/** Longer than any real README. The rest is cut off. */
const LONGEST = 400_000

export interface Readme {
  repo: Repo
  /** The folder it is in, because its links start from there. */
  folder: string
  text: string
}

/** The README of a public repository, or null when it has none or cannot be reached. Never fails. */
export async function fetchReadme(repo: Repo, options?: RequestInit): Promise<Readme | null> {
  for (const root of [filesOf(repo), mirrorOf(repo)]) {
    let isMissing = true
    for (const path of PLACES) {
      try {
        const response = await fetch(root + path, { signal: AbortSignal.timeout(8000), ...options })
        if (response.ok) {
          return { repo, folder: path.replace(/[^/]*$/, ''), text: (await response.text()).slice(0, LONGEST) }
        }
        if (response.status === 404) continue
      } catch (error) {
        // This is how Next.js talks to itself while it builds a page.
        if (error && typeof error === 'object' && 'digest' in error) throw error
      }
      isMissing = false // Not a wrong place, but a problem. The copy may still have it.
      break
    }
    if (isMissing) return null
  }
  return null
}
