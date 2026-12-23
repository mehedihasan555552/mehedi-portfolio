import type { MetadataRoute } from 'next'
import { getPortfolio, getPosts } from '@/lib/content'
import { SITE_URL } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, posts] = await Promise.all([getPortfolio(), getPosts()])
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/blog`, priority: 0.9 },
    ...projects.map(p => ({ url: `${SITE_URL}/projects/${p.id}`, priority: 0.7 })),
    ...posts.map(p => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: `${p.iso}-01`, priority: 0.8 })),
  ]
}
