'use client'
import { useMemo } from 'react'
import { plural } from './format'
import { cellOf, COLUMNS, landPath, ROWS } from './land'
import { placeOf } from './people'
import type { Present, Statistics } from './types'

interface Props {
  places: Statistics['places']
  present: Present[]
}

/** The world as a wall. Every place that somebody came from is an opening in it, and where somebody is now, there is light. */
export default function World({ places, present }: Props) {
  const land = useMemo(() => landPath(), [])
  const openings = useMemo(() => {
    const cells = new Map<string, { at: [number, number]; count: number; names: Set<string> }>()
    for (const place of places) {
      const at = cellOf(place.lat, place.lon)
      const cell = cells.get(at.join()) ?? { at, count: 0, names: new Set<string>() }
      cell.count += place.count
      cell.names.add(placeOf(place))
      cells.set(at.join(), cell)
    }
    return [...cells.values()].sort((a, b) => b.count - a.count)
  }, [places])
  // A place is known by its name here, because the list of who is present has no coordinates.
  const lit = new Set(present.filter(p => p.kind === 'person').map(placeOf))
  const most = openings[0]?.count ?? 1

  return (
    <svg className="world" viewBox={`0 2 ${COLUMNS} ${ROWS - 3}`} role="img" aria-label={`Visitors came from ${plural(openings.length, 'place')} on the map`}>
      <path className="world-land" d={land} suppressHydrationWarning />
      {openings.map(({ at: [x, y], count, names }) => {
        const size = 1.15 + 2.1 * Math.sqrt(count / most)
        const isLit = [...names].some(name => lit.has(name))
        const [left, top] = [x + 0.5 - size / 2, y + 0.5 - size / 2]
        return (
          <g key={`${x} ${y}`} data-lit={isLit || undefined}>
            <title suppressHydrationWarning>{`${[...names].join(' and ')}: ${plural(count, 'visitor')}${isLit ? ', here now' : ''}`}</title>
            <rect x={left} y={top} width={size} height={size} />
            <rect x={left} y={top} width={size} height={size * 0.16} className="world-soffit" />
          </g>
        )
      })}
    </svg>
  )
}
