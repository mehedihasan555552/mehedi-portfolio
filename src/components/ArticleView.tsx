import { getImageProps } from 'next/image'
import Link from 'next/link'
import type { ProfileData } from '@/data/defaultDb'
import { parseMarkdown } from '@/lib/blocks'
import { contentsOf, Markdown, type MarkdownProps } from '@/lib/markdown'
import type { Post } from '@/lib/posts'
import { isOwnImage, safeImageSrc } from '@/lib/sanitize'
import { SITE_URL } from '@/lib/site'
import Contents from './Contents'
import CopyButton from './CopyButton'
import Icon from './Icon'
import { PortraitThumb } from './Portrait'
import Readers from './Readers'
import Unbroken from './Unbroken'

interface Props {
  post: Post
  profile: ProfileData
  readers?: number
  /** Width and height of its picture, as far as they are known. */
  coverSize?: [width: number, height: number, mark?: string] | null
  Diagram?: MarkdownProps['Diagram']
}

/** One article, without what surrounds it on its page. The admin's preview shows the same thing. */
export default function ArticleView({ post, profile, readers, coverSize, Diagram }: Props) {
  const blocks = parseMarkdown(post.content)
  const contents = contentsOf(blocks)
  const url = `${SITE_URL}/blog/${post.slug}`
  const [width, height] = coverSize ?? [1280, 720]
  // A tall picture stands beside the title. Above the text, it would push the text off the screen.
  const isTall = height > width
  const cover = isOwnImage(post.image)
    ? getImageProps({
        src: safeImageSrc(post.image),
        alt: post.imageAlt,
        width,
        height,
        sizes: isTall ? '(min-width: 60rem) 27rem, 92vw' : '(min-width: 1024px) 60rem, 92vw',
      }).props
    : null
  const share = {
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  }

  return (
    <>
      <header className="page-head article-head" data-tall={(cover && isTall) || undefined}>
        <div>
          <Link href="/blog" className="back">
            <Icon name="arrow" /> All articles
          </Link>
          <h1>
            <Unbroken>{post.title}</Unbroken>
          </h1>
          {post.tagline && (
            <p className="lead">
              <Unbroken>{post.tagline}</Unbroken>
            </p>
          )}
          <div className="byline">
            <PortraitThumb profile={profile} />
            <p>
              <strong>{profile.name}</strong>
              <span>
                <time dateTime={post.iso} title="The time in Dhaka (UTC+6)">
                  {post.day}, {post.time}
                </time>{' '}
                · {post.minutes} min read
                {post.category && ` · ${post.category}`}
                <Readers slug={post.slug} known={readers} />
              </span>
            </p>
          </div>
        </div>
        {cover && (
          <a href={safeImageSrc(post.image)} target="_blank" rel="noopener noreferrer" className="cover" aria-label={post.imageAlt || 'Open the picture'}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img {...cover} loading="eager" fetchPriority="high" />
          </a>
        )}
      </header>

      <div className="article-grid">
        {contents.length > 1 && <Contents items={contents} />}
        <div className="prose">
          {post.keyTakeaways.length > 0 && (
            <aside className="takeaways" aria-labelledby="takeaways">
              <h2 id="takeaways">In short</h2>
              <ul>
                {post.keyTakeaways.map(t => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </aside>
          )}
          <Markdown blocks={blocks} Diagram={Diagram} />
          <footer className="article-foot">
            <p className="tags">{post.tags.join(', ')}</p>
            <div className="share">
              <CopyButton text={url} label="Copy link" icon="link" />
              <a href={share.linkedin} target="_blank" rel="noopener noreferrer">
                Share on LinkedIn
              </a>
              <a href={share.x} target="_blank" rel="noopener noreferrer">
                Share on X
              </a>
            </div>
          </footer>
        </div>
      </div>
    </>
  )
}
