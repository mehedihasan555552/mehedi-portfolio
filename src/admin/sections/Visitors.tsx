'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Days, { change, Hours, periodName } from '../Days'
import { ask } from '../dialogs'
import { download } from '../download'
import { count, country, duration, percent, plural, When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { To } from '../navigation'
import { ActionText, cityName, deviceOf, Here, languageName, pageName, placeOf } from '../people'
import Person from '../Person'
import { Rankings } from '../Ranking'
import { useAdmin } from '../store'
import Tabs from '../Tabs'
import { attempt, toast } from '../toast'
import type { Content, Period, Statistics, Visitor, Who } from '../types'
import World from '../World'

const PAGE = 100
/** How many people are shown at first, and with each press on the button. */
const STEP = 25

const PERIODS = [
  ['today', 'Today'],
  ['7d', '7 days'],
  ['30d', '30 days'],
  ['90d', '90 days'],
  ['12m', '12 months'],
] as const

export default function Visitors({ id }: { id?: string }) {
  const number = Number(id)
  // The list stays as it was while somebody is looked at.
  return (
    <>
      {number > 0 && <Person id={number} />}
      <div hidden={number > 0}>
        <Everyone />
      </div>
    </>
  )
}

/** The statistics of a period. The last thirty days are already here. */
function useStatistics(): [Statistics, Period, (period: Period) => void, boolean] {
  const { state, statisticsOf } = useAdmin()
  const [period, setPeriod] = useState<Period>('30d')
  const [others, setOthers] = useState<Partial<Record<Period, Statistics>>>({})
  const shown = useRef(state.statistics)
  // New visitors change the thirty days in the store. What is shown of another period has to follow.
  const newest = state.statistics
  useEffect(() => {
    if (period === '30d') return
    let isOld = false
    attempt(async () => {
      const report = await statisticsOf(period)
      if (!isOld) setOthers(all => ({ ...all, [period]: report }))
    })
    return () => {
      isOld = true
    }
  }, [period, newest, statisticsOf])
  const found = period === '30d' ? state.statistics : others[period]
  if (found) shown.current = found
  return [shown.current, period, setPeriod, !found]
}

function Everyone() {
  const { state } = useAdmin()
  const { present, content } = state
  const [statistics, period, setPeriod, isLoading] = useStatistics()
  const { hidden, allTime } = statistics
  const left = [
    hidden.owner > 0 && 'your own visits',
    hidden.robots > 0 && plural(hidden.robots, 'probable robot'),
  ].filter(Boolean)

  return (
    <>
      <Head
        title="Visitors"
        note={`${plural(allTime.visitors, 'visitor')} and ${plural(allTime.views, 'page view')} in the last year.${left.length ? ` Not counted: ${left.join(' and ')}.` : ''}`}
      >
        <ExportButton />
      </Head>

      <Here present={present} content={content} />

      <div className="report" aria-busy={isLoading}>
        <Days key={statistics.period} statistics={statistics}>
          <Tabs label="Time" value={period} options={PERIODS} onChange={setPeriod} />
        </Days>
        <Figures statistics={statistics} />
        <div className="bays bays-wide">
          <section>
            <h2>Where they are</h2>
            <World places={statistics.places} present={present} />
          </section>
          <Rankings
            title="Places"
            most={6}
            views={[
              { key: 'countries', label: 'Countries', items: statistics.countries, show: country },
              { key: 'cities', label: 'Cities', items: statistics.cities, show: cityName },
            ]}
          />
        </div>
        <div className="bays bays-wide">
          <Pages pages={statistics.pages} content={content} />
          <Rankings
            title="Came from"
            views={[
              { key: 'sources', label: 'Source', items: statistics.sources, show: name => (name === 'Direct' ? 'No link, or it does not say' : name) },
              {
                key: 'campaigns',
                label: 'Campaign',
                items: statistics.campaigns,
                none: 'Add ?utm_source=linkedin&utm_campaign=my-post to a link that you share, and it is counted here.',
              },
              { key: 'entries', label: 'First page', items: statistics.entries, show: path => pageName(path, content) },
            ]}
          />
        </div>
        <div className="bays bays-wide">
          <Hours hours={statistics.hours} />
          <Rankings
            title="What they use"
            views={[
              { key: 'devices', label: 'Device', items: statistics.devices },
              { key: 'systems', label: 'System', items: statistics.systems },
              { key: 'browsers', label: 'Browser', items: statistics.browsers },
              { key: 'languages', label: 'Language', items: statistics.languages, show: languageName },
            ]}
          />
        </div>
        <Clicks clicks={statistics.clicks} />
      </div>

      <People />
    </>
  )
}

/** What the chart does not show. */
function Figures({ statistics: { now, before, period } }: { statistics: Statistics }) {
  const further = (t: typeof now) => (t.visits ? (t.visits - t.single) / t.visits : 0)
  const figures = [
    { value: count(now.visits), label: now.visits === 1 ? 'visit' : 'visits', note: change(now.visits, before?.visits, period) },
    { value: now.seconds ? duration(now.seconds) : '–', label: 'for a visit, on average', note: before?.seconds ? `${duration(before.seconds)} before` : '' },
    { value: now.visits ? percent(further(now)) : '–', label: 'opened a second page', note: before?.visits ? `${percent(further(before))} before` : '' },
    { value: count(now.fresh), label: 'came for the first time', note: change(now.fresh, before?.fresh, period) },
  ]
  return (
    <dl className="figures-row">
      {figures.map(f => (
        <div key={f.label}>
          <dd>{f.value}</dd>
          <dt>{f.label}</dt>
          <dd>{f.note}</dd>
        </div>
      ))}
    </dl>
  )
}

function Pages({ pages, content }: { pages: Statistics['pages']; content: Content }) {
  const [all, setAll] = useState(false)
  const most = Math.max(1, ...pages.map(p => p.people))
  return (
    <section>
      <h2>What they read</h2>
      {pages.length ? (
        <>
          <table className="pages">
            <thead>
              <tr>
                <th scope="col">Page</th>
                <th scope="col">Visitors</th>
                <th scope="col">Time</th>
                <th scope="col">To the end</th>
              </tr>
            </thead>
            <tbody>
              {pages.slice(0, all ? undefined : 8).map(p => (
                <tr key={p.name} style={{ '--share': p.people / most } as React.CSSProperties}>
                  <th scope="row">
                    <a href={p.name} target="_blank" rel="noopener">
                      {pageName(p.name, content)}
                    </a>
                  </th>
                  <td>{count(p.people)}</td>
                  <td>{p.seconds ? duration(p.seconds) : '–'}</td>
                  <td>{p.finished === null || p.name === '/' || p.name === '/blog' ? '–' : percent(p.finished)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages.length > 8 && (
            <button type="button" className="plain more-rows" onClick={() => setAll(!all)}>
              {all ? 'Show fewer' : `Show all ${pages.length}`}
            </button>
          )}
        </>
      ) : (
        <p className="nothing">Nothing yet.</p>
      )}
    </section>
  )
}

function Clicks({ clicks }: { clicks: Statistics['clicks'] }) {
  if (!clicks.length) return null
  return (
    <section className="clicks">
      <h2>What they clicked</h2>
      <ol>
        {clicks.slice(0, 12).map(c => (
          <li key={`${c.kind} ${c.label} ${c.target}`}>
            <span>
              <ActionText action={c} />
            </span>
            <b>{count(c.count)}</b>
          </li>
        ))}
      </ol>
    </section>
  )
}

const WHO = [
  ['people', 'People'],
  ['robots', 'Probable robots'],
  ['mine', 'You'],
] as const

function People() {
  const { state, findVisitors, clearVisitors } = useAdmin()
  const [who, setWho] = useState<Who>('people')
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<Visitor[] | null>(null)
  const [older, setOlder] = useState<Visitor[]>([])
  const [isBusy, setBusy] = useState(false)
  const [isAll, setAll] = useState(state.visitors.length < PAGE)
  const [room, setRoom] = useState(STEP)
  const isPlain = who === 'people' && !search.trim()

  useEffect(() => setRoom(STEP), [who, search])
  useEffect(() => {
    setOlder([])
    if (isPlain) {
      setFound(null)
      setAll(state.visitors.length < PAGE)
      return
    }
    let isOld = false
    const timer = setTimeout(
      () =>
        attempt(async () => {
          const list = await findVisitors(who, search)
          if (isOld) return
          setFound(list)
          setAll(list.length < PAGE)
        }),
      search ? 250 : 0
    )
    return () => {
      isOld = true
      clearTimeout(timer)
    }
  }, [who, search, isPlain, state.visitors, findVisitors])

  const first = isPlain ? state.visitors : (found ?? [])
  const list = useMemo(() => {
    const known = new Set(first.map(v => v.id))
    return [...first, ...older.filter(v => !known.has(v.id))]
  }, [first, older])
  const here = new Set(state.present.map(p => p.id))

  const more = async () => {
    setRoom(room + STEP * 2)
    if (isAll || list.length >= room + STEP * 2) return // They are here already.
    setBusy(true)
    await attempt(async () => {
      const next = await findVisitors(who, search, list.at(-1)!.lastActive)
      setOlder(o => [...o, ...next])
      setAll(next.length < PAGE)
    })
    setBusy(false)
  }
  const clear = async () => {
    const { visitors, views } = state.statistics.allTime
    const sure = await ask({
      title: 'Empty the visitor log?',
      text: (
        <p>
          All {plural(visitors, 'visitor')} and {plural(views, 'page view')} are deleted. This cannot be undone. Export them first if you
          want to keep them.
        </p>
      ),
      yes: 'Empty the log',
    })
    if (sure) await attempt(() => clearVisitors().then(() => toast('The visitor log is empty.')))
  }

  return (
    <section className="people-part" aria-labelledby="people">
      <div className="people-head">
        <h2 id="people">Everyone, latest first</h2>
        <Tabs label="Who" value={who} options={WHO} onChange={setWho} />
        <label className="find">
          <Icon name="search" />
          <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="A place, a page, a device…" aria-label="Find visitors" />
        </label>
      </div>
      {list.length ? (
        <ul className="rows people">
          {list.slice(0, room).map(v => (
            <li key={v.id} className="row" data-lit={here.has(v.id) || undefined}>
              <div className="row-main">
                <h3>
                  <To href={`/admin/visitors/${v.id}`} suppressHydrationWarning>
                    {placeOf(v)}
                  </To>
                </h3>
                <p>
                  {[deviceOf(v), v.source !== 'Direct' && `from ${v.source}`, v.visits > 1 && `came ${v.visits} times`].filter(Boolean).join(', ')}
                </p>
              </div>
              <span className="people-pages">
                {plural(v.views, 'page')}
                {v.seconds > 0 && <small>{duration(v.seconds)}</small>}
              </span>
              <span className="row-when">{here.has(v.id) ? <span className="here-mark">Here now</span> : <When at={v.lastActive} />}</span>
              <Icon name="arrow" size={18} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="nothing">{found || isPlain ? (search ? 'Nobody fits this.' : EMPTY[who]) : 'Looking…'}</p>
      )}
      <div className="actions people-end">
        {(list.length > room || (!isAll && list.length > 0)) && (
          <button type="button" className="button button-quiet" disabled={isBusy} onClick={more}>
            {isBusy ? 'Loading…' : 'Show earlier visitors'}
          </button>
        )}
        {state.visitors.length > 0 && (
          <button type="button" className="plain" onClick={clear}>
            <Icon name="trash" size={18} /> Empty the log
          </button>
        )}
      </div>
      <p className="hint">
        The last part of every address is cut off before anything is stored, so this shows a network and never a person. Entries are
        deleted after a year.
      </p>
    </section>
  )
}

const EMPTY: Record<Who, string> = {
  people: 'Nobody has been here yet. As soon as somebody opens the site, they appear here.',
  robots: 'No robots so far.',
  mine: 'No visits of your own yet. This browser counts as yours from now on. On your phone, sign in to the admin once, or open its entry here and press “This is me”.',
}

/** A spreadsheet runs text that begins like a formula, and visitors choose some of this text. */
const cell = (value: unknown) => {
  const text = String(value ?? '')
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`
}

function ExportButton() {
  const { state, findVisitors } = useAdmin()
  const [isBusy, setBusy] = useState(false)
  if (!state.visitors.length) return null

  const exportAll = async () => {
    const everyone: Visitor[] = []
    for (let before: string | undefined; ; ) {
      const page = await findVisitors('people', '', before)
      everyone.push(...page)
      if (page.length < PAGE) break
      before = page[page.length - 1].lastActive
    }
    const columns: [string, (v: Visitor) => unknown][] = [
      ['Last seen', v => v.lastActive],
      ['First seen', v => v.firstSeen],
      ['Country', v => (v.countryCode ? country(v.countryCode) : '')],
      ['Region', v => v.region],
      ['City', v => v.city],
      ['Network', v => v.network],
      ['Device', v => v.deviceType],
      ['System', v => v.os],
      ['Browser', v => v.browser],
      ['Screen', v => v.screen],
      ['Language', v => v.language],
      ['Time zone', v => v.timezone],
      ['Came from', v => v.source],
      ['Visits', v => v.visits],
      ['Page views', v => v.views],
      ['Seconds', v => v.seconds],
      ['Pages', v => v.pages.join(' ')],
    ]
    const rows = [columns.map(([title]) => cell(title)), ...everyone.map(v => columns.map(([, read]) => cell(read(v))))]
    // The mark at the start tells Excel that this is UTF-8.
    download('visitors', 'csv', `\ufeff${rows.map(r => r.join(',')).join('\r\n')}`, 'text/csv')
    toast(`Exported ${plural(everyone.length, 'visitor')}.`)
  }

  return (
    <button
      type="button"
      className="button button-quiet"
      disabled={isBusy}
      onClick={async () => {
        setBusy(true)
        await attempt(exportAll)
        setBusy(false)
      }}
    >
      <Icon name="download" /> Export
    </button>
  )
}
