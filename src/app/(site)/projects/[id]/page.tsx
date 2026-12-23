import type { Metadata } from 'next'
import { getImageProps } from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Elevation from '@/components/Elevation'
import Icon from '@/components/Icon'
import Unbroken from '@/components/Unbroken'
import { getPortfolio } from '@/lib/content'
import { isOwnImage, safeHref, safeImageSrc } from '@/lib/sanitize'
import { SITE_URL } from '@/lib/site'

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
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: { title: project.title, description: project.description, url },
  }
}

export default async function ProjectPage({ params }: Params) {
  const { id } = await params
  const project = await find(id)
  if (!project) notFound()

  const { projects } = await getPortfolio()
  const at = projects.findIndex(p => p.id === id)
  const next = projects[(at + 1) % projects.length]
  const live = safeHref(project.live)
  const hasLive = live !== '#' && !live.startsWith(SITE_URL)
  const images = [...new Set([project.image, ...project.gallery])].filter(isOwnImage)

  return (
    <article className="case">
      <header className="case-head">
        <div className="wrap">
          <div>
            <Link href="/#projects" className="back">
              <Icon name="arrow" /> All work
            </Link>
            <h1>
              <Unbroken>{project.title}</Unbroken>
            </h1>
            <p className="lead">
              <Unbroken>{project.tagline}</Unbroken>
            </p>
          </div>
          <Elevation id={project.id} />
        </div>
      </header>

      <div className="wrap case-grid">
        <div className="prose">
          {(project.longDescription || project.description).split(/\n{2,}/).map(p => (
            <p key={p}>{p}</p>
          ))}
          <h2>What it does</h2>
          <ul>
            {project.highlights.map(h => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>

        <aside className="case-side">
          <dl className="facts">
            {project.stats.map(s => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
            <div>
              <dt>Category</dt>
              <dd>{project.category}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </div>
          </dl>
          <h2>Built with</h2>
          <p>{project.tech.join(', ')}</p>
          <div className="actions">
            {hasLive && (
              <a className="button" href={live} target="_blank" rel="noopener noreferrer">
                Open the live site <Icon name="out" />
              </a>
            )}
            <a className="button button-quiet" href={safeHref(project.github)} target="_blank" rel="noopener noreferrer">
              View on GitHub <Icon name="out" />
            </a>
          </div>
        </aside>
      </div>

      {images.length > 0 && (
        <div className="wrap gallery">
          {images.map(src => {
            const { props } = getImageProps({
              src: safeImageSrc(src),
              alt: `${project.title} in use`,
              width: 1280,
              height: 800,
              sizes: '(min-width: 1024px) 50vw, 92vw',
            })
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            return <img key={src} {...props} />
          })}
        </div>
      )}

      {next && next.id !== project.id && (
        <Link href={`/projects/${next.id}`} className="next-case">
          <span className="wrap">
            <span>
              <small>Next project</small>
              <strong>
                <Unbroken>{next.title}</Unbroken>
              </strong>
            </span>
            <Elevation id={next.id} flat />
          </span>
        </Link>
      )}
    </article>
  )
}
