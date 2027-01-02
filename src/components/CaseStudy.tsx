import { getImageProps } from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/data/defaultDb'
import { parseMarkdown } from '@/lib/blocks'
import { repoIn } from '@/lib/github'
import { Markdown } from '@/lib/markdown'
import { liveOf } from '@/lib/projects'
import { contentsOf } from '@/lib/readme'
import { isOwnImage, safeHref, safeImageSrc } from '@/lib/sanitize'
import Contents from './Contents'
import Elevation from './Elevation'
import Icon from './Icon'
import Readme, { picturePropsFor, type ReadmeProps, type Sizes } from './Readme'
import Unbroken from './Unbroken'

interface Props extends Partial<ReadmeProps> {
  project: ProjectItem
  next?: ProjectItem
  /** The size of its own picture, by its address. */
  sizes?: Sizes
}

/** The page of one project. The admin's preview shows the same thing. */
export default function CaseStudy({ project, next, readme: found, sizes = {}, Diagram }: Props) {
  // Some repositories have a README with nothing but a title.
  const readme = found?.parts.length ? found : null
  const live = liveOf(project)
  const github = safeHref(project.github)
  const cover = isOwnImage(project.image) ? project.image : ''
  const images = [...new Set(project.gallery)].filter(src => isOwnImage(src) && src !== cover)
  const facts = [
    ...project.stats,
    { label: 'Category', value: project.category },
    { label: 'Year', value: project.year },
  ].filter(f => f.value)
  const contents = readme ? contentsOf(readme.parts) : []
  // A README begins with a summary of its own.
  const story = project.longDescription || (readme ? '' : project.description)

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
            {project.tagline && (
              <p className="lead">
                <Unbroken>{project.tagline}</Unbroken>
              </p>
            )}
            {(live || github !== '#') && (
              <div className="actions">
                {live && (
                  <a className="button" href={live} target="_blank" rel="noopener noreferrer">
                    Open the live site <Icon name="out" />
                  </a>
                )}
                {github !== '#' && (
                  <a className="button button-quiet" href={github} target="_blank" rel="noopener noreferrer">
                    <Icon name="github" /> {repoIn(github) ? 'View on GitHub' : 'More on GitHub'}
                  </a>
                )}
              </div>
            )}
          </div>
          <Elevation id={project.id} />
        </div>
      </header>

      {cover && (
        <div className="wrap case-cover">
          <div className="view-opening">
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img {...picturePropsFor(cover, `${project.title}: ${project.tagline}`, sizes, '(min-width: 90rem) 80rem, 92vw')} fetchPriority="high" />
          </div>
        </div>
      )}

      <div className="wrap case-grid" data-readme={readme ? '' : undefined}>
        <div className="case-main">
          {(story || project.highlights.length > 0) && (
            <div className="prose">
              <Markdown blocks={parseMarkdown(story)} Diagram={Diagram} />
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
          )}
          {readme && <Readme readme={readme} Diagram={Diagram} />}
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
              <p>
                <Unbroken>{project.tech.join(', ')}</Unbroken>
              </p>
            </>
          )}
          {contents.length > 1 && <Contents items={contents} />}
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
