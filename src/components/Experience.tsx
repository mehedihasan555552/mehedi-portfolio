import type { ExperienceItem } from '@/data/defaultDb'
import { timeline } from '@/lib/career'
import { safeHref } from '@/lib/sanitize'
import Icon from './Icon'

/** "Lead phrase: the detail" is how the admin stores highlights. */
function Highlight({ text }: { text: string }) {
  const at = text.indexOf(':')
  if (at < 4 || at > 48) return <li>{text}</li>
  return (
    <li>
      <strong>{text.slice(0, at)}.</strong> {text.slice(at + 1).trim()}
    </li>
  )
}

export default function Experience({ experiences }: { experiences: ExperienceItem[] }) {
  if (!experiences.length) return null
  const { roles, years, yearWidth } = timeline(experiences)

  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-title">Experience</h2>
          <p>Current roles are lit. Several run side by side, so each bar shows when.</p>
        </div>

        <div className="career" style={{ '--year': yearWidth } as React.CSSProperties}>
          <div className="career-axis" aria-hidden="true">
            {years.map(({ year, left }) => (
              <span key={year} style={{ left }}>
                {year}
              </span>
            ))}
          </div>

          <ol className="roles">
            {roles.map(({ role, current, slot }, i) => (
              <li key={role.id} className="role">
                <div className="role-track" aria-hidden="true">
                  <span className={current ? 'slot slot-lit' : 'slot'} style={slot} />
                </div>
                <div className="role-when">
                  <p>{role.period}</p>
                  <p>{role.location || role.type}</p>
                </div>
                <div className="role-what">
                  <h3>
                    {role.role}
                    <span>
                      {role.companyUrl && role.companyUrl !== '#' ? (
                        <a href={safeHref(role.companyUrl)} target="_blank" rel="noopener noreferrer">
                          {role.company}
                        </a>
                      ) : (
                        role.company
                      )}
                    </span>
                  </h3>
                  {role.description && <p>{role.description}</p>}
                  {role.highlights.length > 0 && (
                    <details open={i === 0}>
                      <summary>
                        What I did <Icon name="arrow" size={18} />
                      </summary>
                      <ul>
                        {role.highlights.map(h => (
                          <Highlight key={h} text={h} />
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
                <p className="role-stack">{role.stack.join(', ')}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
