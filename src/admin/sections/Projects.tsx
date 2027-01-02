'use client'
import { useState } from 'react'
import Elevation from '@/components/Elevation'
import { repoIn } from '@/lib/github'
import { liveOf } from '@/lib/projects'
import { keepDraft, readDraft, useDrafts } from '../drafts'
import { Editor, formName } from '../Editor'
import { checkFigures, Figures, Lines, Picture, Pictures, Tags, Text, Title } from '../fields'
import { plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { editHref, keyOf, slugify } from '../kinds'
import { To } from '../navigation'
import Sortable from '../Sortable'
import { useAdmin } from '../store'
import type { Lists } from '../types'
import Writing from '../Writing'
import Address from './Address'
import FromGitHub from './FromGitHub'

type Project = Lists['projects']

const EMPTY: Project = {
  id: '',
  title: '',
  tagline: '',
  category: '',
  year: String(new Date().getFullYear()),
  description: '',
  longDescription: '',
  tech: [],
  image: '',
  gallery: [],
  github: '',
  live: '',
  featured: false,
  gradient: '',
  stats: [],
  highlights: [],
  updatedAt: '',
}

export default function Projects({ id }: { id?: string }) {
  return id ? <ProjectEditor key={formName('projects', id)} id={id} /> : <ProjectList />
}

function ProjectList() {
  const { state, remove, reorder } = useAdmin()
  const drafts = useDrafts()
  const [isAdding, setIsAdding] = useState(false)
  const { projects } = state.content
  return (
    <>
      <Head
        title="Projects"
        note={`${plural(projects.length, 'project')}. On the home page, those with a live site come first. Of those without a live site or a repository, the first three are large.`}
      >
        <button type="button" className="button button-quiet" onClick={() => setIsAdding(true)}>
          <Icon name="github" /> Add from GitHub
        </button>
        <To className="button" href="/admin/projects/new">
          <Icon name="plus" /> New project
        </To>
      </Head>
      {isAdding && <FromGitHub onClose={() => setIsAdding(false)} />}

      {drafts.includes('projects/new') && (
        <div className="row">
          <span className="row-when">Not saved yet</span>
          <div className="row-main">
            <h2>
              <To href="/admin/projects/new">{readDraft<Project>('projects/new')?.draft.title || 'New project'}</To>
            </h2>
            <p>Kept in this browser until you save it</p>
          </div>
          <div className="row-tools">
            <button type="button" className="tool" aria-label="Throw this draft away" onClick={() => keepDraft('projects/new', null)}>
              <Icon name="trash" />
            </button>
          </div>
        </div>
      )}

      <Sortable
        className="rows rows-projects"
        rowClass="row"
        items={projects}
        keyOf={keyOf}
        nameOf={p => p.title}
        onChange={list => reorder('projects', list)}
      >
        {(project, handle) => (
          <>
            {handle}
            <Elevation id={project.id} flat />
            <div className="row-main">
              <h2>
                <To href={editHref('projects', project)}>{project.title}</To>
              </h2>
              <p>
                {[project.category, project.year, repoIn(project.github) && 'GitHub', liveOf(project) && 'Live'].filter(Boolean).join(', ')}
                {drafts.includes(`projects/${project.id}`) && <em>Changes not saved yet</em>}
              </p>
            </div>
            <div className="row-tools">
              <a className="tool" href={`/projects/${project.id}`} target="_blank" rel="noopener" aria-label={`Open “${project.title}” on the site`}>
                <Icon name="out" />
              </a>
              <button type="button" className="tool" aria-label={`Delete “${project.title}”`} onClick={() => remove('projects', project)}>
                <Icon name="trash" />
              </button>
            </div>
          </>
        )}
      </Sortable>
      {!projects.length && <p className="nothing">No projects yet. The first one you save appears on the site at once.</p>}
    </>
  )
}

function ProjectEditor({ id }: { id: string }) {
  const { state } = useAdmin()
  const categories = [...new Set(state.content.projects.map(p => p.category).filter(Boolean))]
  return (
    <Editor
      kind="projects"
      id={id}
      empty={EMPTY}
      back={{ href: '/admin/projects', label: 'Projects' }}
      check={p => ({
        title: p.title.trim() ? '' : 'Give the project a title.',
        description: p.description.trim() ? '' : 'Say in a sentence or two what it is.',
        stats: checkFigures(p.stats),
      })}
    >
      {({ draft, bind }) => (
        <div className="form-split">
          <div className="form-main">
            <Title {...bind('title')} label="Title" large autoFocus={id === 'new'} />
            <Title {...bind('tagline')} label="Subtitle" hint="Under the title, and in the list on the home page." optional />
            <Writing
              {...bind('description')}
              label="Summary"
              hint={
                repoIn(draft.github)
                  ? 'Search engines show how it begins. The project’s own page has the README.'
                  : 'The home page and search engines show how it begins. The project’s own page shows all of it, unless you write the whole story below.'
              }
              placeholder="What is it, and what is it good for?"
              follow={!draft.longDescription.trim()}
            />
            <Writing
              {...bind('longDescription')}
              label="The whole story"
              hint={repoIn(draft.github) ? 'On the project’s own page, above the README.' : 'On the project’s own page.'}
              placeholder="How it came about, how it works and what came of it. Drop a picture where you want it."
              follow
              optional
            />
            <Lines {...bind('highlights')} label="What it does" add="Add a point" optional />
            <Figures {...bind('stats')} label="Figures" hint="On the project’s own page. The three large projects also show their first two on the home page." optional />
            <Pictures {...bind('gallery')} label="More pictures" hint="At the end of the project’s page." optional />
          </div>
          <div className="form-side">
            <figure className="drawing">
              <Elevation id={slugify(draft.id || draft.title) || 'new'} />
              <figcaption>Each project gets a drawing. Which one follows from its address.</figcaption>
            </figure>
            <Text {...bind('category')} label="Category" choices={categories} optional />
            <Text {...bind('year')} label="Year" inputMode="numeric" optional />
            <Tags {...bind('tech')} label="Built with" optional />
            <Text
              {...bind('live')}
              label="Live site"
              type="url"
              inputMode="url"
              placeholder="https://"
              hint="Visitors get a button that opens it, and the home page marks it as live."
              optional
            />
            <Text
              {...bind('github')}
              label="GitHub"
              type="url"
              inputMode="url"
              placeholder="https://github.com/you/project"
              hint={repoIn(draft.github) ? 'Its README is on the project’s page and stays up to date.' : 'With a link to a repository, its README appears on the project’s page.'}
              optional
            />
            <Picture
              {...bind('image')}
              label="Screenshot"
              hint={repoIn(draft.github) ? 'For the home page. Without one, it shows the first picture of the README.' : 'For the home page, when the project is live.'}
              optional
            />
            <Address {...bind('id')} root="/projects/" from={slugify(draft.title)} saved={id === 'new' ? null : id} />
          </div>
        </div>
      )}
    </Editor>
  )
}
