'use client'
import { useState } from 'react'
import { inOrder } from '@/lib/posts'
import { keepDraft, readDraft, useDrafts } from '../drafts'
import { Editor, formName } from '../Editor'
import { Area, Lines, Moment, Picture, Tags, Text, Title } from '../fields'
import { plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { editHref, slugify } from '../kinds'
import { To } from '../navigation'
import { useAdmin } from '../store'
import type { Lists } from '../types'
import Writing from '../Writing'
import Address from './Address'

type Article = Lists['blogs']

const TOPICS = [
  'Multi-Agent Systems',
  'Advanced RAG',
  'Tool Calling & Agents',
  'LLM Architecture',
  'AI Evals & Testing',
  'Guardrails & Security',
  'Observability & MLOps',
  'Scalable Backends',
]

const EMPTY: Article = {
  slug: '',
  title: '',
  tagline: '',
  category: '',
  publishedAt: '',
  readingTime: '',
  featured: false,
  image: '',
  imageAlt: '',
  tags: [],
  excerpt: '',
  keyTakeaways: [],
  metrics: [],
  tableOfContents: [],
  content: '',
  updatedAt: '',
}

export default function Articles({ id }: { id?: string }) {
  return id ? <ArticleEditor key={formName('blogs', id)} id={id} /> : <ArticleList />
}

function ArticleList() {
  const { state, remove } = useAdmin()
  const drafts = useDrafts()
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const articles = inOrder(state.content.blogs)
  const shown = articles.filter(a => `${a.title} ${a.category} ${a.tags.join(' ')}`.toLowerCase().includes(needle))
  const unfinished = drafts.includes('blogs/new')

  return (
    <>
      <Head title="Articles" note={`${plural(articles.length, 'article')}, newest first, as on the site.`}>
        <To className="button" href="/admin/articles/new">
          <Icon name="plus" /> New article
        </To>
      </Head>

      {articles.length > 6 && (
        <label className="find">
          <Icon name="search" />
          <input type="search" placeholder="Find an article" aria-label="Find an article" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      )}

      <ul className="rows">
        {unfinished && !needle && (
          <li className="row">
            <span className="row-when">Not saved yet</span>
            <div className="row-main">
              <h2>
                <To href="/admin/articles/new">{readDraft<Article>('blogs/new')?.draft.title || 'New article'}</To>
              </h2>
              <p>Kept in this browser until you save it</p>
            </div>
            <div className="row-tools">
              <button type="button" className="tool" aria-label="Throw this draft away" onClick={() => keepDraft('blogs/new', null)}>
                <Icon name="trash" />
              </button>
            </div>
          </li>
        )}
        {shown.map(article => (
          <li key={article.slug} className="row">
            <time className="row-when" dateTime={article.iso}>
              {article.day} <small>{article.time}</small>
            </time>
            <div className="row-main">
              <h2>
                <To href={editHref('blogs', article)}>{article.title}</To>
              </h2>
              <p>
                {[article.category, `${article.minutes} min read`, plural(state.readers?.[article.slug] ?? 0, 'reader')].filter(Boolean).join(' · ')}
                {drafts.includes(`blogs/${article.slug}`) && <em>Changes not saved yet</em>}
              </p>
            </div>
            <div className="row-tools">
              <a className="tool" href={`/blog/${article.slug}`} target="_blank" rel="noopener" aria-label={`Open “${article.title}” on the site`}>
                <Icon name="out" />
              </a>
              <button type="button" className="tool" aria-label={`Delete “${article.title}”`} onClick={() => remove('blogs', article)}>
                <Icon name="trash" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && !unfinished && (
        <p className="nothing">{needle ? `No article matches “${query}”.` : 'No articles yet. The first one you save appears on the site at once.'}</p>
      )}
    </>
  )
}

function ArticleEditor({ id }: { id: string }) {
  const { state } = useAdmin()
  const topics = [...new Set([...TOPICS, ...state.content.blogs.map(b => b.category)])].filter(Boolean)
  return (
    <Editor
      kind="blogs"
      id={id}
      empty={EMPTY}
      back={{ href: '/admin/articles', label: 'Articles' }}
      check={a => ({
        title: a.title.trim() ? '' : 'Give the article a title.',
        content: a.content.trim() ? '' : 'Write something first.',
      })}
    >
      {({ draft, set, bind }) => (
        <div className="form-split">
          <div className="form-main">
            <Title {...bind('title')} label="Title" large autoFocus={id === 'new'} />
            <Title {...bind('tagline')} label="Subtitle" hint="Under the title, on its own page." optional />
            <Writing
              {...bind('content')}
              label="Text"
              hint="The main headings become the list of contents."
              placeholder="Write here, or paste a text from anywhere. Drop a picture where you want it."
              tall
              follow
            />
            <Lines {...bind('keyTakeaways')} label="In short" hint="The main points, in a box above the text." add="Add a point" optional />
          </div>
          <div className="form-side">
            <Moment {...bind('publishedAt')} label="Published" hint={draft.publishedAt ? undefined : 'Empty means: at the moment when you save it.'} />
            <Text {...bind('category')} label="Topic" choices={topics} optional />
            <Area {...bind('excerpt')} label="Summary" rows={4} hint="For the list of articles and for search engines. If it is empty, they show how the text begins." optional />
            <Tags {...bind('tags')} label="Tags" optional />
            <Picture
              {...bind('image')}
              label="Cover"
              optional
              onPick={media => !draft.imageAlt && media.alt && set({ imageAlt: media.alt })}
            />
            {draft.image && !draft.image.startsWith('https://images.unsplash.com/') && (
              <Text {...bind('imageAlt')} label="What the cover shows" hint="Read aloud to people who cannot see it." />
            )}
            <Address {...bind('slug')} root="/blog/" from={slugify(draft.title)} saved={id === 'new' ? null : id} />
          </div>
        </div>
      )}
    </Editor>
  )
}

