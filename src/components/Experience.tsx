import type { ExperienceItem } from '@/data/defaultDb'
import { safeHref } from '@/lib/sanitize'
import Icon from './Icon'

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const isCurrent = (period: string) => /present|now|today/i.test(period)

/** "Nov 2021" becomes 2021.83. A bare year means its first or last day. */
function toYear(token: string | undefined, end: boolean, today: number): number {
  if (!token || isCurrent(token)) return today
  const year = Number(token.match(/(19|20)\d{2}/)?.[0])
  if (!year) return today
  const month = MONTHS.findIndex(m => token.toLowerCase().includes(m))
  if (month < 0) return end ? year + 1 : year
  return year + (month + (end ? 1 : 0)) / 12
}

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
  const now = new Date()
  const today = now.getFullYear() + now.getMonth() / 12
  const roles = experiences
    .map(role => {
      const [from, to] = role.period.split(/\s*[–—-]\s*/)
      return { role, start: toYear(from, false, today), end: toYear(to ?? from, true, today), current: isCurrent(role.period) }
    })
    .sort((a, b) => Number(b.current) - Number(a.current) || (a.current ? b.start - a.start : b.end - a.end))

  if (!roles.length) return null

  const first = Math.floor(Math.min(...roles.map(r => r.start)))
  const at = (year: number) => ((year - first) / (today - first)) * 100
  const years = Array.from({ length: Math.floor(today) - first + 1 }, (_, i) => first + i)

  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-title">Experience</h2>
          <p>Current roles are lit. Several run side by side, so each bar shows when.</p>
        </div>

        <div className="career" style={{ '--year': `${100 / (today - first)}%` } as React.CSSProperties}>
          <div className="career-axis" aria-hidden="true">
            {years.map(y => (
              <span key={y} style={{ left: `${at(y)}%` }}>
                {y}
              </span>
            ))}
          </div>

          <ol className="roles">
            {roles.map(({ role, start, end, current }, i) => (
              <li key={role.id} className="role">
                <div className="role-track" aria-hidden="true">
                  <span
                    className={current ? 'slot slot-lit' : 'slot'}
                    style={{ left: `${at(start)}%`, width: `${Math.max(3, at(end) - at(start))}%` }}
                  />
                </div>
                <div className="role-when">
                  <p>{role.period}</p>
                  <p>{role.location ?? role.type}</p>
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
                  <p>{role.description}</p>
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
