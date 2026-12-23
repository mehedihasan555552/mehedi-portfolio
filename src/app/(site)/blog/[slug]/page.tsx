import type { Metadata } from 'next'
import { getImageProps } from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Contents from '@/components/Contents'
import CopyButton from '@/components/CopyButton'
import Icon from '@/components/Icon'
import JsonLd from '@/components/JsonLd'
import { PortraitThumb } from '@/components/Portrait'
import PostRow from '@/components/PostRow'
import Unbroken from '@/components/Unbroken'
import { getPortfolio, getPosts } from '@/lib/content'
import { contentsOf, Markdown, parseMarkdown } from '@/lib/markdown'
import { isOwnImage, safeImageSrc } from '@/lib/sanitize'
import { SITE_URL } from '@/lib/site'

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }))
}

const find = async (slug: string) => (await getPosts()).find(p => p.slug === slug)

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const post = await find(slug)
  if (!post) return { title: 'Article not found' }
  const url = `/blog/${post.slug}`
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: post.iso,
      tags: post.tags,
    },
  }
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params
  const post = await find(slug)
  if (!post) notFound()

  const { profile } = await getPortfolio()
  const others = (await getPosts()).filter(p => p.slug !== slug)
  const related = [
    ...others.filter(p => p.category === post.category),
    ...others.filter(p => p.category !== post.category),
  ].slice(0, 3)
  const blocks = parseMarkdown(post.content)
  const contents = contentsOf(blocks)
  const url = `${SITE_URL}/blog/${post.slug}`
  const cover = isOwnImage(post.image)
    ? getImageProps({
        src: safeImageSrc(post.image),
        alt: post.imageAlt,
        width: 1280,
        height: 720,
        sizes: '(min-width: 1024px) 60rem, 92vw',
      }).props
    : null
  const share = {
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  }

  return (
    <article className="wrap page article">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.iso,
          keywords: post.tags.join(', '),
          mainEntityOfPage: url,
          author: { '@type': 'Person', name: profile.name, url: SITE_URL },
        }}
      />
      <div className="read-progress" aria-hidden="true" />

      <header className="page-head article-head">
        <Link href="/blog" className="back">
          <Icon name="arrow" /> All articles
        </Link>
        <h1>
          <Unbroken>{post.title}</Unbroken>
        </h1>
        <p className="lead">
          <Unbroken>{post.tagline}</Unbroken>
        </p>
        <div className="byline">
          <PortraitThumb profile={profile} />
          <p>
            <strong>{profile.name}</strong>
            <span>
              <time dateTime={post.iso}>{post.publishedAt}</time> · {post.minutes} min read · {post.category}
            </span>
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        {cover && <img {...cover} className="cover" loading="eager" fetchPriority="high" />}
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
          <Markdown blocks={blocks} />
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

      <section className="related" aria-labelledby="related">
        <h2 id="related">Read next</h2>
        <ul className="posts">
          {related.map(p => (
            <PostRow key={p.slug} post={p} />
          ))}
        </ul>
      </section>
    </article>
  )
}
