'use client'
import { useEffect, useState } from 'react'
import { repoIn, type Repo } from '@/lib/github'
import { ask, Sheet } from '../dialogs'
import { keepDraft, readDraft } from '../drafts'
import { When } from '../format'
import { findRepo, listRepos, ownerIn, projectFrom, type Listed } from '../github'
import Icon from '../Icon'
import { editHref } from '../kinds'
import { go, To } from '../navigation'
import { useAdmin } from '../store'
import type { Lists } from '../types'

const nameOf = ({ owner, name }: Repo) => `${owner}/${name}`.toLowerCase()
/** Long names may go on in the next line after a "-" or "_", instead of anywhere. */
const breakable = (name: string) => name.replace(/[-_/]/g, '$&\u200b')
const NONE: Repo = { owner: '', name: '' }
const problemOf = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Try again.')

/** Fills in a new project from one of the owner's public repositories, or from any other one by its link. */
export default function FromGitHub({ onClose }: { onClose: () => void }) {
  const { profile, projects } = useAdmin().state.content
  const owner = ownerIn(profile.github)
  const [repos, setRepos] = useState<Listed[]>()
  const [problem, setProblem] = useState('')
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    let isOpen = true
    if (owner) {
      listRepos(owner).then(
        found => isOpen && setRepos(found),
        error => isOpen && setProblem(problemOf(error))
      )
    }
    return () => {
      isOpen = false
    }
  }, [owner])

  const pasted = repoIn(search)
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found: (Repo & Partial<Listed>)[] = pasted
    ? [repos?.find(r => nameOf(r) === nameOf(pasted)) ?? pasted]
    : (repos ?? []).filter(r => words.every(w => `${r.name} ${r.description} ${r.language}`.toLowerCase().includes(w)))
  const projectOf = (repo: Repo) => projects.find(p => nameOf(repoIn(p.github) ?? NONE) === nameOf(repo))

  const add = async (repo: Repo) => {
    const left = readDraft<Lists['projects']>('projects/new')
    if (left) {
      const isSure = await ask({
        title: 'Replace the unsaved project?',
        text: `“${left.draft.title || 'New project'}” was never saved. The project from GitHub would take its place.`,
        yes: 'Replace it',
        no: 'Keep it',
      })
      if (!isSure) return
    }
    setBusy(nameOf(repo))
    setProblem('')
    try {
      const draft = await projectFrom(repos?.find(r => r === repo) ?? (await findRepo(repo)))
      keepDraft('projects/new', { draft, at: Date.now(), from: 'GitHub' })
      onClose()
      go('/admin/projects/new')
    } catch (error) {
      setProblem(problemOf(error))
      setBusy('')
    }
  }

  return (
    <Sheet label="Add from GitHub" wide onClose={onClose}>
      <p className="sheet-text">
        Its README becomes the project’s page and stays up to date. Title, summary and the rest are filled in for you to
        look over.
      </p>
      <label className="field repo-search">
        <span className="sr-only">Search, or paste a link to a repository</span>
        <input
          // For the dialog, which decides about the focus when it opens. On a phone, the keyboard would hide the list.
          ref={box => void (matchMedia('(hover: hover)').matches && box?.setAttribute('autofocus', ''))}
          type="search"
          value={search}
          autoComplete="off"
          spellCheck={false}
          placeholder="Search or paste a link"
          onChange={e => setSearch(e.target.value)}
        />
      </label>
      {problem && (
        <p className="strip" data-bad="" role="alert">
          {problem}
        </p>
      )}
      <ul className="repos" aria-busy={!repos && !problem && Boolean(owner)}>
        {found.map(repo => {
          const key = nameOf(repo)
          const project = projectOf(repo)
          return (
            <li key={key}>
              <div>
                <strong>{breakable(pasted ? `${repo.owner}/${repo.name}` : repo.name)}</strong>
                {repo.pushedAt && (
                  <span>
                    {[repo.description, repo.language].filter(Boolean).map(text => `${text} · `)}
                    Updated <When at={repo.pushedAt} />
                  </span>
                )}
              </div>
              {project ? (
                <To className="plain" href={editHref('projects', project)} onClick={onClose}>
                  <Icon name="check" size={18} /> On the site
                </To>
              ) : (
                <button type="button" className="button button-quiet" disabled={busy !== ''} aria-busy={busy === key} onClick={() => add(repo)}>
                  {busy === key ? 'Reading…' : 'Add'} <span className="sr-only">{repo.name}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {!found.length && !problem && (
        <p className="nothing" role="status">
          {!owner
            ? 'Paste a link to a repository. To see your own here, add your GitHub address under Profile.'
            : repos
              ? 'No repository with these words. You can also paste its link.'
              : 'Asking GitHub…'}
        </p>
      )}
    </Sheet>
  )
}
