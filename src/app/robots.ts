import type { MetadataRoute } from 'next'

const BASE_URL = 'https://mehediswpu.vercel.app'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/visitors', '/api/'],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
