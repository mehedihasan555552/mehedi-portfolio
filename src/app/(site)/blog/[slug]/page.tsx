import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ArticleView from '@/components/ArticleView'
import JsonLd from '@/components/JsonLd'
import PostRow from '@/components/PostRow'
import { getPortfolio, getPosts } from '@/lib/content'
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
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
          author: { '@type': 'Person', name: profile.name, url: SITE_URL },
        }}
      />
      <div className="read-progress" aria-hidden="true" />

      <ArticleView post={post} profile={profile} />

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
