import 'server-only'
import { cache } from 'react'
import type { ShownReadme, Sizes } from '@/components/Readme'
import type { ProjectItem } from '@/data/defaultDb'
import { fetchReadme, repoIn } from './github'
import { sizeOf } from './pictures'
import { isMoving, picturesOf, readReadme } from './readme'
import { isOwnImage } from './sanitize'

/** A change on GitHub is on the site within this many seconds, or at once when the project is saved in the admin. */
const HOUR = 3600

const read = cache(async (link: string) => {
  const repo = repoIn(link)
  const found = repo && (await fetchReadme(repo, { next: { revalidate: HOUR } }))
  return found ? { repo, ...readReadme(found) } : null
})

const sizesOf = async (addresses: string[]): Promise<Sizes> =>
  Object.fromEntries(await Promise.all([...new Set(addresses)].map(async src => [src, (await sizeOf(src)) ?? undefined])))

/** The README of the repository that a project links to. Null without one, or while GitHub does not answer. */
export async function getReadme(link: string): Promise<ShownReadme | null> {
  const readme = await read(link)
  if (!readme) return null
  return { ...readme, sizes: await sizesOf(picturesOf(readme.parts).flatMap(p => (p.dark ? [p.src, p.dark] : [p.src]))) }
}

export interface Cover {
  src: string
  sizes: Sizes
}

/** The picture that stands for a project: the one from the admin, or else the first large one of its README. */
export async function getCover(project: ProjectItem): Promise<Cover | null> {
  if (isOwnImage(project.image)) return { src: project.image, sizes: await sizesOf([project.image]) }
  const pictures = picturesOf((await read(project.github))?.parts ?? []).filter(p => !isMoving(p.src))
  for (const { src } of pictures.slice(0, 6)) {
    const size = await sizeOf(src)
    // Logos are too small to fill an opening, and pictures of phones too tall.
    if (size && size[0] >= 600 && size[0] > size[1] * 1.2) return { src, sizes: { [src]: size } }
  }
  return null
}
