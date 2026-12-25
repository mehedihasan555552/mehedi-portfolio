'use client'
import { useState } from 'react'
import { count, longDay, plural, shortDay } from './format'
import type { Counts, Ranked, Statistics } from './types'

type Measure = keyof Counts

const MEASURES: { name: Measure; label: string }[] = [
  { name: 'visitors', label: 'Visitors' },
  { name: 'views', label: 'Page views' },
]

/** The bands on the wall are three even steps of a round number. */
function stepFor(most: number): number {
  const least = Math.max(1, most / 3)
  const power = 10 ** Math.floor(Math.log10(least))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 10].map(n => n * power).find(n => Number.isInteger(n) && n >= least)!
}

function change(now: number, before: number): string {
  if (!before) return now ? 'None in the 30 days before' : 'None in the last 30 days'
  const percent = Math.round((Math.abs(now - before) / before) * 100)
  if (!percent) return 'The same as in the 30 days before'
  return `${count(percent)}% ${now > before ? 'more' : 'less'} than in the 30 days before`
}

/** Thirty days as openings in a wall, each as tall as its number. Today is lit. */
export default function Days({ statistics: { days, recent, before } }: { statistics: Statistics }) {
  const [measure, setMeasure] = useState<Measure>('visitors')
  const [active, setActive] = useState<number | null>(null)
  const last = days.length - 1
  const step = stepFor(Math.max(...days.map(d => d[measure])))
  const day = active === null ? null : days[active]

  const pointAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const bars = e.currentTarget.querySelector('ol')!.getBoundingClientRect()
    const at = Math.floor(((e.clientX - bars.left) / bars.width) * days.length)
    setActive(Math.max(0, Math.min(last, at)))
  }

  return (
    <section className="days" aria-label="The last 30 days">
      <fieldset className="days-tabs">
        <legend className="sr-only">What the chart shows</legend>
        {MEASURES.map(({ name, label }) => (
          <label key={name}>
            <input type="radio" name="measure" checked={measure === name} onChange={() => setMeasure(name)} />
            <span>
              <strong>{count(recent[name])}</strong>
              <span>
                <b>{label}</b>
                {change(recent[name], before[name])}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div
        className="days-wall"
        role="slider"
        tabIndex={0}
        aria-label={`${measure === 'visitors' ? 'Visitors' : 'Page views'} on each day`}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={(active ?? last) + 1}
        aria-valuetext={describe(days[active ?? last])}
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        onPointerLeave={() => setActive(null)}
        onFocus={e => e.target.matches(':focus-visible') && setActive(last)}
        onBlur={() => setActive(null)}
        onKeyDown={e => {
          const now = active ?? last
          const to = { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: last }[e.key]
          if (to === undefined) return
          e.preventDefault()
          setActive(Math.max(0, Math.min(last, to)))
        }}
      >
        <div className="days-plot" aria-hidden="true">
          {[1, 2, 3].map(n => (
            <span key={n} className="days-line" style={{ bottom: `${(n / 3) * 100}%` }}>
              {count(step * n)}
            </span>
          ))}
          <ol>
            {days.map((d, i) => (
              <li key={d.date} data-active={i === active || undefined} data-today={i === last || undefined}>
                {d[measure] > 0 && <i style={{ height: `${(d[measure] / step / 3) * 100}%` }} />}
              </li>
            ))}
          </ol>
        </div>
        {!recent.views && <p className="days-none">Nobody has been here in the last 30 days.</p>}
        {day && (
          <p
            className="days-tip interior"
            data-side={active! < days.length / 2 ? 'right' : 'left'}
            style={{ '--at': (active! + 0.5) / days.length } as React.CSSProperties}
            aria-hidden="true"
          >
            <b>{longDay(day.date)}</b>
            <span>{plural(day.visitors, 'visitor')}</span>
            <span>{plural(day.views, 'page view')}</span>
          </p>
        )}
      </div>

      <div className="days-water interior" aria-hidden="true">
        {[28, 21, 14, 7, 0].map(back => (
          <span key={back} style={{ '--at': (last - back + 0.5) / days.length } as React.CSSProperties}>
            {back ? shortDay(days[last - back].date) : 'Today'}
          </span>
        ))}
      </div>

      <details className="days-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Visitors</th>
              <th scope="col">Page views</th>
            </tr>
          </thead>
          <tbody>
            {days.toReversed().map(d => (
              <tr key={d.date}>
                <th scope="row">{longDay(d.date)}</th>
                <td>{count(d.visitors)}</td>
                <td>{count(d.views)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

const describe = (d: Statistics['days'][number]) =>
  `${longDay(d.date)}: ${plural(d.visitors, 'visitor')}, ${plural(d.views, 'page view')}`

interface RankingProps {
  title: string
  items: Ranked[]
  show?: (name: string) => React.ReactNode
  most?: number
}

export function Ranking({ title, items, show = name => name || 'Unknown', most = 8 }: RankingProps) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length ? (
        <ol className="ranking">
          {items.slice(0, most).map(item => (
            <li key={item.name} style={{ '--share': item.count / items[0].count } as React.CSSProperties}>
              <span suppressHydrationWarning>{show(item.name)}</span>
              <b>{count(item.count)}</b>
            </li>
          ))}
        </ol>
      ) : (
        <p className="nothing">Nothing yet.</p>
      )}
    </section>
  )
}
