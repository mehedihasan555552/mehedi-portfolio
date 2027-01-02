'use client'
import { useState } from 'react'
import { count } from './format'
import Tabs from './Tabs'
import type { Ranked } from './types'

interface RankingProps {
  title: React.ReactNode
  items: Ranked[]
  show?: (name: string) => React.ReactNode
  most?: number
}

const asItIs = (name: string) => name || 'Unknown'

/** The most frequent ones, each with a bar that shows its share of the first. */
export default function Ranking({ title, items, show = asItIs, most = 8 }: RankingProps) {
  return (
    <section>
      <h2>{title}</h2>
      <List items={items} show={show} most={most} />
    </section>
  )
}

function List({ items, show = asItIs, most = 8, none = 'Nothing yet.' }: Omit<RankingProps, 'title'> & { none?: string }) {
  const [all, setAll] = useState(false)
  if (!items.length) return <p className="nothing">{none}</p>
  return (
    <>
      <ol className="ranking">
        {items.slice(0, all ? undefined : most).map(item => (
          <li key={item.name} style={{ '--share': item.count / items[0].count } as React.CSSProperties}>
            <span suppressHydrationWarning>{show(item.name)}</span>
            <b>{count(item.count)}</b>
          </li>
        ))}
      </ol>
      {items.length > most && (
        <button type="button" className="plain more-rows" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${count(items.length)}`}
        </button>
      )}
    </>
  )
}

export interface View {
  key: string
  label: string
  items: Ranked[]
  show?: (name: string) => React.ReactNode
  none?: string
}

/** Several rankings of the same people in one place, such as their devices and their browsers. */
export function Rankings({ title, views, most }: { title: string; views: View[]; most?: number }) {
  const [key, setKey] = useState(views[0].key)
  const view = views.find(v => v.key === key)!
  return (
    <section>
      <h2>{title}</h2>
      <Tabs label={`${title}: what to count`} value={key} onChange={setKey} options={views.map(v => [v.key, v.label] as const)} />
      <List key={key} items={view.items} show={view.show} none={view.none} most={most} />
    </section>
  )
}
