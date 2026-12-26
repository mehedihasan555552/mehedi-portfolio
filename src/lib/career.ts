import type { ExperienceItem } from '@/data/defaultDb'
import { monthIn, yearIn } from './posts'

export const isCurrent = (period: string) => /present|now|today/i.test(period)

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
    roles: roles.map(({ role, start, end, current }) => ({
      role,
      current,
      slot: { left: `${at(start)}%`, width: `${Math.max(3, at(end) - at(start))}%` },
    })),
    years: Array.from({ length: Math.floor(today) - first + 1 }, (_, i) => ({ year: first + i, left: `${at(first + i)}%` })),
    yearWidth: `${100 / (today - first)}%`,
  }
}
