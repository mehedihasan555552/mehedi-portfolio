'use client'
import { useState } from 'react'
import { call } from '../api'
import Days, { Ranking } from '../Days'
import { ask } from '../dialogs'
import { download } from '../download'
import { count, country, plural, When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { useAdmin } from '../store'
import { attempt, toast } from '../toast'
import type { Content, Visitor } from '../types'

const PAGE = 100

/** "/blog/my-article" is easier to recognise by its title. */
export function pageName(path: string, { blogs, projects }: Content): string {
  if (path === '/') return 'Home page'
  if (path === '/blog') return 'All articles'
  const [, folder, key] = path.split('/')
  if (folder === 'blog') return blogs.find(b => b.slug === key)?.title ?? path
  if (folder === 'projects') return projects.find(p => p.id === key)?.title ?? path
  return path
}

const placeOf = (v: Visitor) => [v.city, v.countryCode && country(v.countryCode)].filter(Boolean).join(', ') || 'Unknown place'

export default function Visitors() {
  const { state, moreVisitors, clearVisitors } = useAdmin()
  const { statistics, visitors, content } = state
  const [all, setAll] = useState(visitors.length < PAGE)
  const [busy, setBusy] = useState(false)

  const clear = async () => {
    const sure = await ask({
      title: 'Empty the visitor log?',
      text: (
        <p>
          All {plural(statistics.allTime.visitors, 'visitor')} and {plural(statistics.allTime.views, 'page view')} are deleted. This cannot
          be undone. Export them first if you want to keep them.
        </p>
      ),
      yes: 'Empty the log',
    })
    if (sure) await attempt(() => clearVisitors().then(() => toast('The visitor log is empty.')))
  }

  const work = (task: () => Promise<unknown>) => async () => {
    setBusy(true)
    await attempt(task)
    setBusy(false)
  }

  return (
    <>
      <Head title="Visitors" note={`${plural(statistics.allTime.visitors, 'visitor')} and ${plural(statistics.allTime.views, 'page view')} in the last year.`}>
        {visitors.length > 0 && (
          <button type="button" className="button button-quiet" disabled={busy} onClick={work(exportAll)}>
            <Icon name="download" /> Export
          </button>
        )}
      </Head>

      <Days statistics={statistics} />

      <div className="bays bays-4">
        <Ranking title="Pages" items={statistics.pages} show={path => pageName(path, content)} />
        <Ranking title="Countries" items={statistics.countries} show={country} />
        <Ranking title="Came from" items={statistics.referrers} />
        <Ranking title="Devices" items={statistics.devices} />
      </div>

      {visitors.length > 0 && (
        <>
          <h2 className="rows-title">Everyone, latest first</h2>
          <ul className="rows people">
            {visitors.map(v => (
              <li key={v.id}>
                <details>
                  <summary className="row">
                    <span className="row-main">
                      <b suppressHydrationWarning>{placeOf(v)}</b>
                      <span>
                        {v.browser} on {v.os}
                      </span>
                    </span>
                    <span className="people-pages">{plural(v.views, 'page view')}</span>
                    <span className="row-when">
                      <When at={v.lastActive} />
                    </span>
                    <Icon name="arrow" size={18} />
                  </summary>
                  <Person visitor={v} content={content} />
                </details>
              </li>
            ))}
          </ul>
          <div className="actions people-end">
            {!all && (
              <button type="button" className="button button-quiet" disabled={busy} onClick={work(async () => setAll((await moreVisitors()) < PAGE))}>
                {busy ? 'Loading…' : 'Show earlier visitors'}
              </button>
            )}
            <button type="button" className="plain" onClick={clear}>
              <Icon name="trash" size={18} /> Empty the log
            </button>
          </div>
          <p className="hint">
            The last part of every address is cut off before anything is stored, so this shows a network and never a person. Entries
            are deleted after a year.
          </p>
        </>
      )}
    </>
  )
}

function Person({ visitor: v, content }: { visitor: Visitor; content: Content }) {
  const facts: [string, React.ReactNode][] = [
    ['Pages', <ul key="pages">{v.pages.map(p => <li key={p}><a href={p} target="_blank" rel="noopener">{pageName(p, content)}</a></li>)}</ul>],
    ['Visits', count(v.visits)],
    ['Came from', v.referrer === 'Direct' ? 'Typed the address, or a link that does not say' : v.referrer],
    ['Device', [v.deviceType, v.screen, v.language].filter(Boolean).join(', ')],
    ['Region', [v.region, v.timezone].filter(Boolean).join(', ')],
    ['Network', v.network],
    ['First seen', <When key="first" at={v.firstSeen} full />],
  ]
  return (
    <dl className="facts">
      {facts.map(
        ([label, value]) =>
          value && (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          )
      )}
    </dl>
  )
}

/** A spreadsheet runs text that begins like a formula, and visitors choose some of this text. */
const cell = (value: unknown) => {
  const text = String(value ?? '')
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`
}

async function exportAll() {
  const everyone: Visitor[] = []
  for (let before = ''; ; ) {
    const page = await call<Visitor[]>('GET', `/visitors${before && `?before=${encodeURIComponent(before)}`}`)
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
    ['Came from', v => v.referrer],
    ['Visits', v => v.visits],
    ['Page views', v => v.views],
    ['Pages', v => v.pages.join(' ')],
  ]
  const rows = [columns.map(([title]) => cell(title)), ...everyone.map(v => columns.map(([, read]) => cell(read(v))))]
  // The mark at the start tells Excel that this is UTF-8.
  download('visitors', 'csv', `\ufeff${rows.map(r => r.join(',')).join('\r\n')}`, 'text/csv')
  toast(`Exported ${plural(everyone.length, 'visitor')}.`)
}
