import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CaseStudy from '@/components/CaseStudy'
import Diagram from '@/components/Diagram'
import { beginningOf } from '@/lib/blocks'
import { getPortfolio } from '@/lib/content'
import { sizeOf } from '@/lib/pictures'
import { getReadme } from '@/lib/readmes'
import { isOwnImage } from '@/lib/sanitize'

type Params = { params: Promise<{ id: string }> }

export async function generateStaticParams() {
  return (await getPortfolio()).projects.map(({ id }) => ({ id }))
}

const find = async (id: string) => (await getPortfolio()).projects.find(p => p.id === id)

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const project = await find(id)
  if (!project) return { title: 'Project not found' }
  const url = `/projects/${project.id}`
  const description = beginningOf(project.description, 200, project.title)
  return {
    title: project.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: project.title, description, url },
  }
}

export default async function ProjectPage({ params }: Params) {
  const { id } = await params
  const project = await find(id)
  if (!project) notFound()

  const [{ projects }, readme, size] = await Promise.all([
    getPortfolio(),
    getReadme(project.github),
    isOwnImage(project.image) ? sizeOf(project.image) : null,
  ])
  const at = projects.findIndex(p => p.id === id)
  return (
    <CaseStudy
      project={project}
      next={projects[(at + 1) % projects.length]}
      readme={readme}
      sizes={size ? { [project.image]: size } : undefined}
      Diagram={Diagram}
    />
  )
}
