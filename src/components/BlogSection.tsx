import Link from 'next/link'
import type { Post } from '@/lib/posts'
import Icon from './Icon'
import PostRow from './PostRow'

export default function BlogSection({ posts, readers }: { posts: Post[]; readers: Record<string, number> }) {
  if (!posts.length) return null
  return (
    <section id="blog" className="section" aria-labelledby="blog-title">
      <div className="wrap writing">
        <div className="section-head">
          <h2 id="blog-title">Writing</h2>
          <p>Notes on agents, retrieval, evaluation and the Python underneath.</p>
          <Link href="/blog" className="button button-quiet">
            All {posts.length} articles <Icon name="arrow" />
          </Link>
        </div>
        <ul className="posts">
          {posts.slice(0, 5).map(p => (
            <PostRow key={p.slug} post={p} readers={readers[p.slug]} />
          ))}
        </ul>
      </div>
    </section>
  )
}
