import Link from 'next/link'
import Unbroken from './Unbroken'

export interface PostSummary {
  slug: string
  title: string
  category: string
  publishedAt: string
  iso: string
  minutes: number
}

export default function PostRow({ post }: { post: PostSummary }) {
  return (
    <li className="post-row">
      <time dateTime={post.iso}>{post.publishedAt}</time>
      <div>
        <h3>
          <Link href={`/blog/${post.slug}`}>
            <Unbroken>{post.title}</Unbroken>
          </Link>
        </h3>
        <p>
          {post.category} <span aria-hidden="true">·</span> {post.minutes} min read
        </p>
      </div>
    </li>
  )
}
