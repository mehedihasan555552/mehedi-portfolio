import type { Metadata } from 'next'
import PostFilter from '@/components/PostFilter'
import { getPosts, getReaders } from '@/lib/content'

const description =
  'Articles on multi-agent systems, retrieval, tool-using agents, evaluation and scalable Python backends by Md Mehedi Hasan, Senior AI/LLM Engineer.'

export const metadata: Metadata = {
  title: 'Writing on AI engineering',
  description,
  alternates: { canonical: '/blog' },
  openGraph: { title: 'Writing on AI engineering', description, url: '/blog' },
}

export default async function BlogIndexPage() {
  const [posts, readers] = await Promise.all([getPosts(), getReaders()])
  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>Writing</h1>
        <p className="lead">
          {posts.length} articles on building AI systems that hold up in production: agents, retrieval, evaluation,
          guardrails and the Python backends underneath.
        </p>
      </header>
      <PostFilter
        posts={posts.map(({ slug, title, summary, category, tags, iso, day, time, minutes }) => ({
          slug,
          title,
          summary,
          category,
          tags,
          iso,
          day,
          time,
          minutes,
          readers: readers[slug],
        }))}
      />
    </div>
  )
}
