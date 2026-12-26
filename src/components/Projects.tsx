import Link from 'next/link'
import type { ProjectItem } from '@/data/defaultDb'
import { beginningOf } from '@/lib/blocks'
import Elevation from './Elevation'
import Icon from './Icon'
import Unbroken from './Unbroken'

const count = (n: number) =>
  ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n)

export default function Projects({ projects }: { projects: ProjectItem[] }) {
  const lead = projects.slice(0, 3)
  const rest = projects.slice(3)

  return (
    <section id="projects" className="section work" aria-labelledby="projects-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="projects-title">Work</h2>
          <p>{count(projects.length)} systems across agentic AI, retrieval, gateways and full-stack products.</p>
        </div>
      </div>

      {/* The three flagship systems share one façade. */}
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

      {rest.length > 0 && (
        <ul className="wrap index">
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
      )}
    </section>
  )
}
