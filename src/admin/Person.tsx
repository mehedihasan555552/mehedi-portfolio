'use client'
import { useEffect, useState } from 'react'
import { messageOf } from './api'
import { ask } from './dialogs'
import { duration, fullDate, plural, When } from './format'
import Icon from './Icon'
import { go, To } from './navigation'
import { ActionText, deviceOf, languageName, pageName, placeOf, readingOf, sourceOf } from './people'
import { useAdmin } from './store'
import { attempt, toast } from './toast'
import type { Journey } from './types'

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const timeOf = (v: Journey['visits'][number]) => v.pages.reduce((sum, page) => sum + page.seconds, 0)

/** Everything that one person did on the site: each visit, page by page. */
export default function Person({ id }: { id: number }) {
  const { state, journeyOf, markVisitor, removeVisitor } = useAdmin()
  const [found, setFound] = useState<{ id: number; journey?: Journey; problem?: string }>()
  const isHere = state.present.some(p => p.id === id)
  const person = found?.id === id ? found.journey : undefined
  const problem = found?.id === id ? found.problem : undefined

  useEffect(() => {
    let isOld = false
    const load = () =>
      journeyOf(id).then(
        journey => isOld || setFound({ id, journey }),
        error => isOld || setFound(now => (now?.journey && now.id === id ? now : { id, problem: messageOf(error) }))
      )
    load()
    // Somebody who is still there goes on to the next page.
    const timer = isHere ? setInterval(() => document.hidden || load(), 15_000) : undefined
    return () => {
      isOld = true
      clearInterval(timer)
    }
  }, [id, isHere, journeyOf])

  const mark = (mine: boolean) =>
    attempt(async () => {
      await markVisitor(id, mine)
      setFound({ id, journey: await journeyOf(id) })
      toast(mine ? 'This device is yours now, and no longer counts.' : 'This is a visitor again.')
    })
  const remove = async () => {
    const sure = await ask({
      title: 'Delete this visitor?',
      text: <p>Every visit of this person is deleted from the log. This cannot be undone.</p>,
      yes: 'Delete',
    })
    if (!sure) return
    if (await attempt(() => removeVisitor(id))) {
      toast('Deleted.')
      go('/admin/visitors', { replace: true })
    }
  }

  const back = (
    <To href="/admin/visitors" className="back">
      <Icon name="arrow" /> All visitors
    </To>
  )
  if (!person) {
    return (
      <div className="person" aria-busy={!problem}>
        {back}
        <h1 tabIndex={-1}>{problem ? 'Not in the log' : 'Loading…'}</h1>
        {problem && <p className="lead">{problem}</p>}
      </div>
    )
  }

  const pages = person.visits.reduce((sum, v) => sum + v.pages.length, 0)
  const time = person.visits.reduce((sum, v) => sum + timeOf(v), 0)
  const longest = Math.max(1, ...person.visits.flatMap(v => v.pages.map(p => p.seconds)))
  const facts: [string, React.ReactNode][] = [
    ['Came from', person.source === 'Direct' ? 'A typed address, or a link that does not say' : person.source],
    ['First visit', <When key="first" at={person.firstSeen} full />],
    ['Device', [person.deviceType, person.screen && `screen ${person.screen.replace('x', '×')}`].filter(Boolean).join(', ')],
    ['Language', person.language && `${languageName(person.language)}`],
    ['Their clock', person.timezone.replaceAll('_', ' ')],
    ['Region', person.region],
    ['Network', person.network],
  ]

  return (
    <div className="person">
      {back}
      <header className="head">
        <div>
          <h1 tabIndex={-1} suppressHydrationWarning>
            {person.kind === 'owner' ? 'You' : placeOf(person)}
          </h1>
          <p>
            {isHere && <span className="here-mark">Here now</span>}
            {[
              deviceOf(person),
              plural(person.visits.length, 'visit'),
              plural(pages, 'page'),
              time > 0 && `${duration(time)} in all`,
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>
        <div className="actions">
          {person.kind === 'owner' ? (
            <button type="button" className="button button-quiet" onClick={() => mark(false)}>
              This is not me
            </button>
          ) : (
            <button type="button" className="button button-quiet" onClick={() => mark(true)}>
              This is me
            </button>
          )}
          <button type="button" className="plain" onClick={remove}>
            <Icon name="trash" size={18} /> Delete
          </button>
        </div>
      </header>

      {person.kind === 'robot' && (
        <p className="strip">
          Probably a robot, so it is not counted: its clock does not fit its place, or its screen is one that programs have, and nobody
          touched the page.
        </p>
      )}
      {person.kind === 'owner' && <p className="strip">Your own visits are not counted, and Discord does not hear about them.</p>}

      <div className="person-grid">
        <ol className="visits">
          {person.visits.map((v, i) => (
            <li key={v.id} data-lit={(isHere && i === 0) || undefined}>
              <h2>
                <When at={v.at} full />
                <span>
                  {[
                    `from ${sourceOf(v.source)}${v.campaign ? ` (${v.campaign})` : ''}`,
                    timeOf(v) > 0 && duration(timeOf(v)),
                    placeOf(v) !== placeOf(person) && placeOf(v),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </h2>
              <ol>
                {v.pages.map((page, n) => (
                  <li key={`${page.at} ${n}`}>
                    <time dateTime={page.at} title={fullDate(page.at)}>
                      {clock.format(new Date(page.at))}
                    </time>
                    <div>
                      <a href={page.path} target="_blank" rel="noopener">
                        {pageName(page.path, state.content)}
                      </a>
                      {page.seconds > 0 && (
                        <p className="read">
                          <i style={{ '--share': page.seconds / longest } as React.CSSProperties} aria-hidden="true" />
                          {readingOf(page)}
                        </p>
                      )}
                      {page.actions.map((action, k) => (
                        <p key={k} className="done">
                          <ActionText action={action} />
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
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
      </div>
    </div>
  )
}
