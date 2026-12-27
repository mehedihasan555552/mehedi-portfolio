import type { Repo } from '@/lib/github'
import { fetchReadme, pageOf, repoIn } from '@/lib/github'
import { readReadme, wordsIn, type Part } from '@/lib/readme'
import type { Lists } from './types'

/** What GitHub tells about a public repository. */
export interface Listed extends Repo {
  description: string
  language: string
  homepage: string
  createdAt: string
  pushedAt: string
}

interface Answer {
  name: string
  owner: { login: string }
  description: string | null
  language: string | null
  homepage: string | null
  created_at: string
  pushed_at: string
  fork: boolean
}

const listed = (r: Answer): Listed => ({
  owner: r.owner.login,
  name: r.name,
  description: r.description ?? '',
  language: r.language ?? '',
  homepage: r.homepage ?? '',
  createdAt: r.created_at,
  pushedAt: r.pushed_at,
})

async function ask<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.github.com/${path}`, { signal: AbortSignal.timeout(10_000) }).catch(() => null)
  if (response?.ok) return response.json()
  if (response?.status === 404) throw new Error('GitHub does not know this address. Is the repository public?')
  // Without an account, GitHub answers 60 questions in an hour.
  throw new Error(response?.status === 403 || response?.status === 429 ? 'GitHub wants a break. Try again in an hour.' : 'GitHub did not answer. Try again in a moment.')
}

/** The name in a link to a person or an organization, such as https://github.com/mehedihasan555552. */
export const ownerIn = (link: string) => link.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w-]+)\/?$/i)?.[1] ?? repoIn(link)?.owner

/** Someone's own public repositories, the one with the newest work first. */
export async function listRepos(owner: string): Promise<Listed[]> {
  const found = await ask<Answer[]>(`users/${owner}/repos?per_page=100&sort=pushed`)
  return found.filter(r => !r.fork && r.name.toLowerCase() !== owner.toLowerCase()).map(listed)
}

export const findRepo = async ({ owner, name }: Repo) => listed(await ask<Answer>(`repos/${owner}/${name}`))

const ABOUT_SOMETHING_ELSE = /licen[cs]e|thesis|build|test|coverage|version|release|status|stars?\b|forks?\b|issues|prs?\b|contribut|maintained|made with|downloads|docs|gpu|deploy|ci\b/i

/** Many READMEs begin with badges that name what the project is built with. */
export function techIn(text: string): string[] {
  const badges = [...text.matchAll(/!\[([^\]]*)\]\(https:\/\/img\.shields\.io|<img[^>]*img\.shields\.io[^>]*>/g)]
  const names = badges
    .map(([whole, name]) => name ?? whole.match(/alt="([^"]*)"/)?.[1] ?? '')
    .filter(name => !ABOUT_SOMETHING_ELSE.test(name))
    // "Front end: HTML, CSS and JavaScript", "TensorFlow and Keras", "Django 6.1"
    .flatMap(name => name.replace(/^[^:]*:/, '').split(/,|&|\band\b/))
    .map(name => name.replace(/\s+v?\d[\w.+]*\s*$/i, '').trim())
  return [...new Set(names)].filter(Boolean)
}

/** "Book_Recommendations_System" and "studdyBuddy-app" as people would write them. */
const readable = (name: string) =>
  name
    .replace(/[-_.]+/g, ' ')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .trim()
    .replace(/^./, first => first.toUpperCase())

/** The text of a README before its first chapter. */
function introOf(parts: Part[]): string[] {
  const end = parts.findIndex(p => p.type === 'heading')
  return parts.slice(0, end < 0 ? undefined : end).flatMap(p => (p.type === 'text' && !p.note ? [wordsIn(p.children).trim()] : []))
}

/** A new project, filled in from a repository as far as possible. */
export async function projectFrom(repo: Listed): Promise<Partial<Lists['projects']>> {
  const found = await fetchReadme(repo)
  const { title, parts } = found ? readReadme(found) : { title: '', parts: [] }
  const [first = '', second = ''] = introOf(parts)
  const sentence = (repo.description || first.match(/^.*?[.!?](?=\s|$)/)?.[0] || '').replace(/\.$/, '')
  const tech = techIn(found?.text ?? '')
  return {
    title: title || readable(repo.name),
    tagline: sentence.length <= 100 ? sentence : '',
    // One short sentence alone says little.
    description: (first.length < 120 && second ? `${first}\n\n${second}` : first) || repo.description,
    year: String(new Date(repo.createdAt).getFullYear()),
    tech: tech.length ? tech : [repo.language].filter(Boolean),
    github: pageOf(repo),
    live: /^https?:\/\//.test(repo.homepage) ? repo.homepage : '',
  }
}
