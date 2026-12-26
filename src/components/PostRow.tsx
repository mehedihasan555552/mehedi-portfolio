import Link from 'next/link'
import type { Post } from '@/lib/posts'
import Readers from './Readers'
import Unbroken from './Unbroken'

export type PostSummary = Pick<Post, 'slug' | 'title' | 'category' | 'iso' | 'day' | 'time' | 'minutes'>

/** When an article came out: the day, and under it the time in Dhaka. */
export const PostDate = ({ post: { iso, day, time } }: { post: Pick<Post, 'iso' | 'day' | 'time'> }) => (
  <time dateTime={iso} title={`${day}, ${time} in Dhaka (UTC+6)`}>
    {day} <span>{time}</span>
  </time>
)

export const PostFacts = ({ post, readers }: { post: PostSummary; readers?: number }) => (
  <p>
    {post.category && (
      <>
        {post.category} <span aria-hidden="true">·</span>{' '}
      </>
    )}
    {post.minutes} min read
    <Readers slug={post.slug} known={readers} />
  </p>
)

export default function PostRow({ post, readers }: { post: PostSummary; readers?: number }) {
  return (
    <li className="post-row">
      <PostDate post={post} />
      <div>
        <h3>
          <Link href={`/blog/${post.slug}`}>
            <Unbroken>{post.title}</Unbroken>
          </Link>
        </h3>
        <PostFacts post={post} readers={readers} />
      </div>
    </li>
  )
}
