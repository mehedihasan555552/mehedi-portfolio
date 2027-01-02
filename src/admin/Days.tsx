'use client'
import { useState } from 'react'
import { MONTHS } from '@/lib/posts'
import { count, longDay, plural, shortDay, WEEKDAYS } from './format'
import type { Counts, Period, Statistics } from './types'

type Measure = keyof Counts
type Point = Statistics['points'][number]

const MEASURES: { name: Measure; label: string }[] = [
  { name: 'visitors', label: 'Visitors' },
  { name: 'views', label: 'Page views' },
]

/** What the numbers are compared with, and what the chart is called. */
const WORDS: Record<Period, { name: string; before: string }> = {
  today: { name: 'Today', before: 'yesterday by this time' },
  '7d': { name: 'The last 7 days', before: 'the 7 days before' },
  '30d': { name: 'The last 30 days', before: 'the 30 days before' },
  '90d': { name: 'The last 90 days', before: 'the 90 days before' },
  '12m': { name: 'The last 12 months', before: '' },
}
export const periodName = (period: Period) => WORDS[period].name

/** The bands on the wall are three even steps of a round number. */
function stepFor(most: number): number {
  const least = Math.max(1, most / 3)
  const power = 10 ** Math.floor(Math.log10(least))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 10].map(n => n * power).find(n => Number.isInteger(n) && n >= least)!
}

/** "12% more than in the 30 days before". */
export function change(now: number, before: number | undefined, period: Period): string {
  const { before: then } = WORDS[period]
  if (before === undefined || !then) return ''
  const inThen = period === 'today' ? then : `in ${then}`
  if (!before) return now ? `None ${inThen}` : 'None so far'
  const percent = Math.round((Math.abs(now - before) / before) * 100)
  if (!percent) return `The same as ${inThen}`
  return `${count(percent)}% ${now > before ? 'more' : 'less'} than ${inThen}`
}

const hourOf = (at: string) => Number(at.slice(11, 13))
const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`

const NAMES: Record<Statistics['unit'], { short: (at: string) => string; long: (at: string) => string }> = {
  hour: { short: at => clock(hourOf(at)), long: at => `${clock(hourOf(at))} to ${clock(hourOf(at) + 1)}` },
  day: { short: at => shortDay(at.slice(0, 10)), long: at => longDay(at.slice(0, 10)) },
  month: { short: at => MONTHS[Number(at.slice(5, 7)) - 1], long: at => `${MONTHS[Number(at.slice(5, 7)) - 1]} ${at.slice(0, 4)}` },
}

/** Which points have their name under them. The last one is where the time has come to. */
function ticksFor({ period, points }: Statistics, now: number): number[] {
  if (period === 'today') return [0, 6, 12, 18]
  if (period === '7d') return points.map((_, i) => i)
  const step = { '30d': 7, '90d': 21, '12m': 2 }[period]
  return points.map((_, i) => i).filter(i => (now - i) % step === 0)
}

/** Each hour, day or month is an opening in a wall, as tall as its number. The present one is lit. */
export default function Days({ statistics, children }: { statistics: Statistics; children?: React.ReactNode }) {
  const { points, now: totals, before, period, unit } = statistics
  const [measure, setMeasure] = useState<Measure>('visitors')
  const [active, setActive] = useState<number | null>(null)
  const names = NAMES[unit]
  // The day ends at 23 hours, but it may only be noon. Times are in the owner's zone, which the backend knows.
  const present = unit === 'hour' ? Math.max(0, points.findLastIndex(p => Date.parse(p.at) <= Date.now())) : points.length - 1
  const last = points.length - 1
  const step = stepFor(Math.max(...points.map(p => p[measure])))
  const point = active === null || active > last ? null : points[active]
  const nameOf = (i: number) => (i !== present ? names.short(points[i].at) : unit === 'day' ? 'Today' : unit === 'hour' ? 'Now' : 'This month')

  const pointAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const bars = e.currentTarget.querySelector('ol')!.getBoundingClientRect()
    const at = Math.floor(((e.clientX - bars.left) / bars.width) * points.length)
    setActive(Math.max(0, Math.min(last, at)))
  }
  const place = (i: number) => ({ '--at': (i + 0.5) / points.length }) as React.CSSProperties

  return (
    <section className="days" aria-label={periodName(period)}>
      <div className="days-head">
        <fieldset className="days-tabs">
          <legend className="sr-only">What the chart shows</legend>
          {MEASURES.map(({ name, label }) => (
            <label key={name}>
              <input type="radio" name="measure" checked={measure === name} onChange={() => setMeasure(name)} />
              <span>
                <strong>{count(totals[name])}</strong>
                <span>
                  <b>{label}</b>
                  {change(totals[name], before?.[name], period) || periodName(period)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        {children}
      </div>

      <div
        className="days-wall"
        role="slider"
        tabIndex={0}
        aria-label={`${measure === 'visitors' ? 'Visitors' : 'Page views'} for each ${unit}`}
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={(active ?? present) + 1}
        aria-valuetext={describe(points[active ?? present], names.long)}
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        onPointerLeave={() => setActive(null)}
        onFocus={e => e.target.matches(':focus-visible') && setActive(present)}
        onBlur={() => setActive(null)}
        onKeyDown={e => {
          const at = active ?? present
          const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key]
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
            {points.map((p, i) => (
              <li key={p.at} data-active={i === active || undefined} data-today={i === present || undefined}>
                {p[measure] > 0 && <i style={{ height: `${(p[measure] / step / 3) * 100}%` }} />}
              </li>
            ))}
          </ol>
        </div>
        {!totals.views && <p className="days-none">{period === 'today' ? 'Nobody has been here yet today.' : 'Nobody was here in this time.'}</p>}
        {point && (
          <p className="days-tip interior" data-side={active! < points.length / 2 ? 'right' : 'left'} style={place(active!)} aria-hidden="true">
            <b>{names.long(point.at)}</b>
            <span>{plural(point.visitors, 'visitor')}</span>
            <span>{plural(point.views, 'page view')}</span>
          </p>
        )}
      </div>

      <div className="days-water interior" data-period={period} aria-hidden="true">
        {ticksFor(statistics, present).map(i => (
          <span key={i} style={place(i)} data-now={i === present || undefined} data-end={i === last || undefined}>
            {nameOf(i)}
          </span>
        ))}
      </div>

      <details className="days-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{{ hour: 'Hour', day: 'Day', month: 'Month' }[unit]}</th>
              <th scope="col">Visitors</th>
              <th scope="col">Page views</th>
            </tr>
          </thead>
          <tbody>
            {points
              .slice(0, present + 1)
              .reverse()
              .map(p => (
                <tr key={p.at}>
                  <th scope="row">{names.long(p.at)}</th>
                  <td>{count(p.visitors)}</td>
                  <td>{count(p.views)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

const describe = (p: Point, name: (at: string) => string) => `${name(p.at)}: ${plural(p.visitors, 'visitor')}, ${plural(p.views, 'page view')}`

/** When in the week they come. The darker an hour, the more visits began in it. */
export function Hours({ hours }: { hours: number[][] }) {
  const most = Math.max(...hours.flat())
  const days = [...WEEKDAYS.slice(1), WEEKDAYS[0]]
  const busiest = most ? hours.flatMap((row, day) => row.map((n, hour) => ({ n, day, hour }))).find(h => h.n === most)! : null
  return (
    <section>
      <h2>When they come</h2>
      <p className="hint">
        {busiest && most > 1
          ? `Most visits begin on ${days[busiest.day]} between ${clock(busiest.hour)} and ${clock(busiest.hour + 1)}, in Dhaka time.`
          : 'Each square is one hour, in Dhaka time.'}
      </p>
      <div className="hours" role="img" aria-label="Visits by weekday and hour">
        {hours.map((row, day) => (
          <div key={day}>
            <span>{days[day].slice(0, 3)}</span>
            {row.map((n, hour) => (
              <i
                key={hour}
                title={`${days[day]}, ${clock(hour)}: ${plural(n, 'visit')}`}
                style={n ? ({ '--share': 0.18 + 0.82 * (n / most) } as React.CSSProperties) : undefined}
              />
            ))}
          </div>
        ))}
        <p>
          {[0, 6, 12, 18].map(hour => (
            <span key={hour}>{clock(hour)}</span>
          ))}
        </p>
      </div>
    </section>
  )
}
