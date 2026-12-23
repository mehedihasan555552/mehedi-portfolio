import { getPortfolio, getPosts } from '@/lib/content'

export const dynamic = 'force-static'

/** Titles only. The search dialog fetches this the first time it opens. */
export async function GET() {
  const [{ projects }, posts] = await Promise.all([getPortfolio(), getPosts()])
  return Response.json({
    projects: projects.map(({ id, title, tagline }) => ({ id, title, tagline })),
    posts: posts.map(({ slug, title, category }) => ({ slug, title, category })),
  })
}
