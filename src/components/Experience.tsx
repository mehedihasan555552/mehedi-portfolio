import type { ExperienceItem } from '@/data/defaultDb'
import { timeline, type Paint } from '@/lib/career'
import { safeHref } from '@/lib/sanitize'
import { Openings, type Opening } from './Elevation'
import Icon from './Icon'

/** Each paint comes with an opening of its own, so nobody has to tell the walls apart by their color. */
const OPENINGS: Record<Paint, Opening[]> = {
  clay: [{ s: 'arch', x: 50, y: 0, w: 140, h: 200 }],
  sky: [{ s: 'circle', x: 120, y: 98, r: 90 }],
  rose: [
    { s: 'arch', x: 8, y: 40, w: 100, h: 160 },
    { s: 'arch', x: 132, y: 40, w: 100, h: 160 },
  ],
  leaf: [
    { s: 'rect', x: 0, y: 134, w: 72, h: 66 },
    { s: 'rect', x: 84, y: 70, w: 72, h: 130 },
    { s: 'rect', x: 168, y: 6, w: 72, h: 194 },
  ],
  iris: [{ s: 'tri', x: 6, y: 4, w: 228, h: 196, dir: 'up' }],
  lime: [
    { s: 'half', x: 120, y: 94, r: 94, dir: 'up' },
    { s: 'rect', x: 26, y: 112, w: 188, h: 88 },
  ],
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

const NUMBERS = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const inWords = (n: number) => NUMBERS[n] ?? String(n)

export default function Experience({ experiences }: { experiences: ExperienceItem[] }) {
  if (!experiences.length) return null
  const { roles, years, yearWidth } = timeline(experiences)
  const current = roles.filter(r => r.current).length

  return (
    <section id="experience" className="section career" aria-labelledby="experience-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-title">Experience</h2>
          <p>
            Every role has a wall of its own color.{' '}
            {current > 1 ? `The ${inWords(current)} current ones are lit.` : current === 1 && 'The current one is lit.'}
          </p>
        </div>

        {/* All roles on one time line. Each one leads to its wall below. */}
        <div className="windows" style={{ '--year': yearWidth } as React.CSSProperties}>
          <ol>
            {roles.map(({ role, current, paint, left, width, slot }) => (
              <li key={role.id} data-paint={paint}>
                <a href={`#role-${role.id}`} className={current ? 'window window-lit' : 'window'}>
                  <span className="window-pane" style={slot} />
                  <span
                    className="window-name"
                    data-side={width > 42 ? 'in' : left + width / 2 > 50 ? 'before' : 'after'}
                    style={{ '--from': `${left}%`, '--to': `${left + width}%` } as React.CSSProperties}
                  >
                    <strong>{role.role}</strong> <span>{role.company}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
          <div className="windows-years" aria-hidden="true">
            {years.map(({ year, left }) => (
              // In January the new year begins at the very edge, where its name has no room yet.
              <span key={year} style={{ left: `min(${left}, 100% - 2.75rem)` }}>
                {year}
              </span>
            ))}
          </div>
        </div>
      </div>

      <ol className="roles">
        {roles.map(({ role, current, paint }, i) => (
          <li key={role.id} id={`role-${role.id}`} className={current ? 'role role-lit' : 'role'} data-paint={paint}>
            <div className="role-wall">
              <div className="role-when">
                <p>{role.period}</p>
                <p>{role.location || role.type}</p>
              </div>
              <Openings id={`role-${role.id}`} className="role-opening" viewBox="0 0 240 200" openings={OPENINGS[paint]} lit={current} />
            </div>
            <div className="role-room">
              <div className="role-what">
                <h3>{role.role}</h3>
                <p className="role-company">
                  {role.companyUrl && role.companyUrl !== '#' ? (
                    <a href={safeHref(role.companyUrl)} target="_blank" rel="noopener noreferrer">
                      {role.company}
                    </a>
                  ) : (
                    role.company
                  )}
                </p>
                {role.description && <p>{role.description}</p>}
                {role.stack.length > 0 && (
                  <ul className="role-stack" aria-label="Tools">
                    {role.stack.map(tool => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                )}
              </div>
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
          </li>
        ))}
      </ol>
    </section>
  )
}
