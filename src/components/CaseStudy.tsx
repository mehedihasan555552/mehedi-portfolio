import { getImageProps } from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/data/defaultDb'
import { parseMarkdown } from '@/lib/blocks'
import { Markdown } from '@/lib/markdown'
import { isOwnImage, safeHref, safeImageSrc } from '@/lib/sanitize'
import { SITE_URL } from '@/lib/site'
import Elevation from './Elevation'
import Icon from './Icon'
import Unbroken from './Unbroken'

/** The page of one project. The admin's preview shows the same thing. */
export default function CaseStudy({ project, next }: { project: ProjectItem; next?: ProjectItem }) {
  const live = safeHref(project.live)
  const github = safeHref(project.github)
  const hasLive = live !== '#' && !live.startsWith(SITE_URL)
  const images = [...new Set([project.image, ...project.gallery])].filter(isOwnImage)
  const facts = [
    ...project.stats,
    { label: 'Category', value: project.category },
    { label: 'Year', value: project.year },
  ].filter(f => f.value)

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
          <Markdown blocks={parseMarkdown(project.longDescription || project.description)} />
          {project.highlights.length > 0 && (
            <>
              <h2>What it does</h2>
              <ul>
                {project.highlights.map(h => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="case-side">
          <dl className="facts">
            {facts.map(f => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          {project.tech.length > 0 && (
            <>
              <h2>Built with</h2>
              <p>{project.tech.join(', ')}</p>
            </>
          )}
          <div className="actions">
            {hasLive && (
              <a className="button" href={live} target="_blank" rel="noopener noreferrer">
                Open the live site <Icon name="out" />
              </a>
            )}
            {github !== '#' && (
              <a className="button button-quiet" href={github} target="_blank" rel="noopener noreferrer">
                View on GitHub <Icon name="out" />
              </a>
            )}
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
