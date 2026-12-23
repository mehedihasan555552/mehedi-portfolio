import { getPortfolio } from '@/lib/content'
import { shareImage, shareSize } from '@/lib/share-image'

export const alt = 'Project by Mehedi Hasan'
export const size = shareSize
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await getPortfolio()).projects.map(({ id }) => ({ id }))
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = (await getPortfolio()).projects.find(p => p.id === id)
  return shareImage({ title: project?.title ?? 'Project', note: project?.tagline ?? '', drawing: id })
}
