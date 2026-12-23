'use client'
import Link from 'next/link'
import { useDeferredValue, useMemo, useState } from 'react'
import Icon from './Icon'
import type { PostSummary } from './PostRow'
import Unbroken from './Unbroken'

type Item = PostSummary & { excerpt: string; tags: string[] }

export default function PostFilter({ posts }: { posts: Item[] }) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const needle = useDeferredValue(query.trim().toLowerCase())
  const topics = useMemo(() => [...new Set(posts.map(p => p.category))].sort(), [posts])

  const shown = posts.filter(
    p =>
      (!topic || p.category === topic) &&
      (!needle || `${p.title} ${p.excerpt} ${p.category} ${p.tags.join(' ')}`.toLowerCase().includes(needle))
  )

  return (
    <>
      <form className="filter" role="search" onSubmit={e => e.preventDefault()}>
        <div className="filter-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <label className="filter-topic">
          <span>Topic</span>
          <select value={topic} onChange={e => setTopic(e.target.value)}>
            <option value="">All topics</option>
            {topics.map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <p role="status">
          {shown.length === posts.length ? `${posts.length} articles` : `${shown.length} of ${posts.length} articles`}
        </p>
      </form>

      {shown.length ? (
        <ul className="posts posts-full">
          {shown.map(p => (
            <li key={p.slug} className="post-row">
              <time dateTime={p.iso}>{p.publishedAt}</time>
              <div>
                <h2>
                  <Link href={`/blog/${p.slug}`}>
                    <Unbroken>{p.title}</Unbroken>
                  </Link>
                </h2>
                <p>
                  {p.category} <span aria-hidden="true">·</span> {p.minutes} min read
                </p>
              </div>
              <p className="post-excerpt">{p.excerpt}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p>No article matches that search.</p>
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              setQuery('')
              setTopic('')
            }}
          >
            Show all articles
          </button>
        </div>
      )}
    </>
  )
}
