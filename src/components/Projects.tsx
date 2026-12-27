import Link from 'next/link'
import type { ProjectItem } from '@/data/defaultDb'
import { beginningOf } from '@/lib/blocks'
import { repoIn } from '@/lib/github'
import { liveOf } from '@/lib/projects'
import type { Cover } from '@/lib/readmes'
import { safeHref } from '@/lib/sanitize'
import Elevation from './Elevation'
import Icon from './Icon'
import { picturePropsFor } from './Readme'
import Unbroken from './Unbroken'

const count = (n: number) =>
  ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] ?? String(n)

/** Rows of three, and two in the first rows when three do not come out even. */
const inPairs = (n: number) => [0, 4, 2][n % 3]

/** A picture keeps its shape, as long as it still fits into a row with others. */
const shapeOf = ([width, height]: [number, number, ...unknown[]] = [11, 5]) => Math.min(2.6, Math.max(1.8, width / height))

interface Props {
  projects: ProjectItem[]
  /** The picture of each project, by its address. */
  covers: Record<string, Cover | null>
  /** The owner's page on GitHub. */
  github: string
}

export default function Projects({ projects, covers, github }: Props) {
  const linked = projects.filter(p => repoIn(p.github) || liveOf(p))
  const others = projects.filter(p => !linked.includes(p))
  // The façade needs three.
  const lead = others.length < 3 ? [] : others.slice(0, 3)
  const rest = others.slice(lead.length)
  const profile = safeHref(github)

  return (
    <section id="projects" className="section work" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="projects-title">Work</h2>
          <p>
            <Unbroken>{`${count(projects.length)} projects across agentic AI, retrieval, machine learning and full-stack products.`}</Unbroken>
          </p>
        </div>
      </div>

      {/* Three systems share one façade. */}
      {lead.length > 0 && (
        <div className="facade">
          {lead.map(p => (
            <Link key={p.id} href={`/projects/${p.id}`} className="room">
              <div className="room-wall">
                <Elevation id={p.id} />
              </div>
              <div className="room-text">
                <h3>
                  <Unbroken>{p.title}</Unbroken>
                </h3>
                <p>{beginningOf(p.description, 240, p.title)}</p>
                <dl className="figures">
                  {p.stats.slice(0, 2).map(s => (
                    <div key={s.label}>
                      <dt>{s.label}</dt>
                      <dd>{s.value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="more">
                  Read the case study <Icon name="arrow" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {linked.length > 0 && (
        <div className="wrap">
          <div className="group-head">
            <h3>{linked.some(liveOf) ? 'Live and on GitHub' : 'On GitHub'}</h3>
            {profile !== '#' && (
              <a href={profile} target="_blank" rel="noopener noreferrer">
                All repositories <Icon name="out" size={18} />
              </a>
            )}
          </div>
          <ul className="views">
            {linked.map((p, i) => {
              const cover = covers[p.id]
              const isLarge = i < inPairs(linked.length)
              const room = isLarge ? '(min-width: 90rem) 39rem, (min-width: 48rem) 45vw, 90vw' : '(min-width: 90rem) 25rem, (min-width: 48rem) 29vw, 90vw'
              return (
                <li key={p.id} data-large={isLarge || undefined}>
                  <Link href={`/projects/${p.id}`} className="view">
                    <div className="view-opening" style={{ aspectRatio: shapeOf(cover?.sizes[cover.src]) }}>
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
                        <img {...picturePropsFor(cover.src, '', cover.sizes, room)} loading="lazy" decoding="async" />
                      ) : (
                        <Elevation id={p.id} />
                      )}
                    </div>
                    <div className="view-text">
                      <h4>
                        <Unbroken>{p.title}</Unbroken>
                      </h4>
                      <p>{p.tagline}</p>
                      <p className="view-meta">
                        {liveOf(p) && <span className="live">Live</span>}
                        {[p.year, p.tech.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {rest.length > 0 && (
        <div className="wrap">
          {linked.length > 0 && (
            <div className="group-head">
              <h3>More work</h3>
            </div>
          )}
          <ul className="index">
            {rest.map(p => (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="index-row">
                  <Elevation id={p.id} flat />
                  <span className="index-main">
                    <strong>
                      <Unbroken>{p.title}</Unbroken>
                    </strong>
                    <span>{p.tagline}</span>
                  </span>
                  <span className="index-meta">{p.category}</span>
                  <span className="index-meta">{p.year}</span>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
