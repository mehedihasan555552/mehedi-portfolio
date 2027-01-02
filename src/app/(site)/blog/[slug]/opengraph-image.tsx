import { getPosts } from '@/lib/content'
import { shareImage, shareSize } from '@/lib/share-image'

export const alt = 'Article by Mehedi Hasan'
export const size = shareSize
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = (await getPosts()).find(p => p.slug === slug)
  return shareImage({
    title: post?.title ?? 'Article',
    note: post ? [post.category, `${post.minutes} min read`].filter(Boolean).join(' · ') : '',
    drawing: slug,
  })
}
