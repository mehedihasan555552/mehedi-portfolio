import type { ProjectItem } from '@/data/defaultDb'
import { safeHref } from './sanitize'
import { SITE_URL } from './site'

/** Where a project can be tried, or nothing. Older entries have "#" or the address of this site instead. */
export function liveOf(project: ProjectItem): string {
  const live = safeHref(project.live)
  return live === '#' || live.startsWith(SITE_URL) ? '' : live
}
