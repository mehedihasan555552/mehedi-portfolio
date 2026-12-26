import type { ExperienceItem } from '@/data/defaultDb'
import { monthIn, yearIn } from './posts'

export const isCurrent = (period: string) => /present|now|today/i.test(period)

/** The paints for the wall of a role, in the order in which they are given out. Warm and cool ones take turns. */
export const PAINTS = ['clay', 'sky', 'rose', 'leaf', 'iris', 'lime'] as const
export type Paint = (typeof PAINTS)[number]

/** A role keeps the color it was given. One without a color takes the first that is free, or else the rarest. */
export function paintsOf(roles: Pick<ExperienceItem, 'id' | 'color'>[]): Map<number, Paint> {
  const paints = new Map<number, Paint>()
  const uses = new Map<Paint, number>(PAINTS.map(paint => [paint, 0]))
  const give = (id: number, paint: Paint) => {
    paints.set(id, paint)
    uses.set(paint, uses.get(paint)! + 1)
  }
  for (const { id, color } of roles) if (PAINTS.includes(color as Paint)) give(id, color as Paint)
  for (const { id } of roles) {
    if (!paints.has(id)) give(id, [...PAINTS].sort((a, b) => uses.get(a)! - uses.get(b)!)[0])
  }
  return paints
}

/** "Nov 2021" becomes 2021.83. A bare year means its first or last day. */
function toYear(token: string | undefined, end: boolean, today: number): number {
  if (!token || isCurrent(token)) return today
  const year = Number(yearIn(token))
  if (!year) return today
  const month = monthIn(token)
  if (month < 0) return end ? year + 1 : year
  return year + (month + (end ? 1 : 0)) / 12
}

/** Current roles first, then by date, with the place of each one on a shared time axis. */
export function timeline<T extends ExperienceItem>(experiences: T[], now = new Date()) {
  const today = now.getFullYear() + now.getMonth() / 12
  const paints = paintsOf(experiences)
  const roles = experiences
    .map(role => {
      const [from, to] = role.period.split(/\s*[–—-]\s*/)
      return { role, start: toYear(from, false, today), end: toYear(to ?? from, true, today), current: isCurrent(role.period) }
    })
    .sort((a, b) => Number(b.current) - Number(a.current) || (a.current ? b.start - a.start : b.end - a.end))

  // A first role that starts this month would otherwise leave an axis of no length.
  const first = Math.floor(Math.min(today - 1 / 12, ...roles.map(r => r.start)))
  const at = (year: number) => ((year - first) / (today - first)) * 100
  return {
    roles: roles.map(({ role, start, end, current }) => {
      const left = at(start)
      const width = Math.max(3, at(end) - left)
      return { role, current, paint: paints.get(role.id)!, left, width, slot: { left: `${left}%`, width: `${width}%` } }
    }),
    years: Array.from({ length: Math.floor(today) - first + 1 }, (_, i) => ({ year: first + i, left: `${at(first + i)}%` })),
    yearWidth: `${100 / (today - first)}%`,
  }
}
