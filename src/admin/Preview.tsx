'use client'
import dynamic from 'next/dynamic'
import { memo, useDeferredValue, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import About from '@/components/About'
import ArticleView from '@/components/ArticleView'
import CaseStudy from '@/components/CaseStudy'
import CodeBlock from '@/components/CodeBlock'
import Contact from '@/components/Contact'
import type { DiagramProps } from '@/components/Diagram'
import Education from '@/components/Education'
import { ElevationDefs } from '@/components/Elevation'
import Experience from '@/components/Experience'
import Footer from '@/components/Footer'
import Hero from '@/components/Hero'
import Skills from '@/components/Skills'
import type { ShownReadme, Sizes } from '@/components/Readme'
import { timeline } from '@/lib/career'
import { fetchReadme, pageOf, repoIn } from '@/lib/github'
import { describePost } from '@/lib/posts'
import { readReadme } from '@/lib/readme'
import Icon from './Icon'
import { slugify } from './kinds'
import { SECTION } from './section'
import { useAdmin } from './store'
import type { Content, Kind, Lists, Profile, State } from './types'

const DEVICES = { phone: 390, laptop: 1120 }

interface Props {
  kind: Kind | 'profile'
  draft: unknown
}

/** `scrollIntoView` would move the form next to the preview as well. */
function scrollTo(element: Element | null | undefined, behavior: ScrollBehavior, centered = false) {
  if (!element) return
  const view = element.ownerDocument.defaultView!
  const { top, height } = element.getBoundingClientRect()
  const above = centered ? Math.max(0, (view.innerHeight - height) / 2) : 0
  view.scrollTo({ top: view.scrollY + top - above, behavior })
}

/**
 * Shows the draft with the site's own components, in a frame that has the width of a real screen.
 * So this is the page itself, before it is saved, and not an imitation of it.
 */
export default function Preview({ kind, draft }: Props) {
  const { state } = useAdmin()
  const pane = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [body, setBody] = useState<HTMLElement | null>(null)
  const [room, setRoom] = useState({ width: 0, height: 0 })
  // An article is read, so it starts at the width where that is easy. The rest starts with the whole layout.
  const [device, setDevice] = useState<keyof typeof DEVICES>(kind === 'blogs' || innerWidth < 800 ? 'phone' : 'laptop')
  // Typing goes first. The preview catches up when there is time.
  const shown = useDeferredValue(draft)

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setRoom({ width: contentRect.width, height: contentRect.height })
    )
    observer.observe(pane.current!)
    return () => observer.disconnect()
  }, [])

  const onLoad = () => {
    const page = frame.current!.contentDocument!
    page.head.append(...[...document.querySelectorAll('link[rel="stylesheet"], style')].map(n => n.cloneNode(true)))
    page.addEventListener('submit', e => e.preventDefault())
    page.addEventListener('click', e => {
      const link = (e.target as Element).closest?.('a')
      if (!link) return
      e.preventDefault()
      const hash = link.getAttribute('href')?.match(/^#(.+)/)?.[1]
      if (hash) scrollTo(page.getElementById(hash), 'smooth')
    })
    setBody(page.body)
  }

  // The site has a day and a night, and the preview follows the admin's.
  useEffect(() => {
    if (!body) return
    const root = document.documentElement
    const copy = () => (body.ownerDocument.documentElement.className = root.className)
    copy()
    const observer = new MutationObserver(copy)
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [body])

  // Shows the entry that is being edited, not the top of the section it is in.
  useEffect(() => {
    if (!body) return
    const row = findRow(body, kind, draft, state.content)
    row?.querySelector('details')?.setAttribute('open', '')
    scrollTo(row, 'instant', true)
    // Only when the preview opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body])

  useEffect(() => {
    if (!body) return
    const follow = (e: Event) => {
      const at = (e as CustomEvent<number>).detail
      scrollTo(at < 0 ? body : body.querySelectorAll('.prose > :is(h2, h3)')[at], 'smooth')
    }
    addEventListener(SECTION, follow)
    return () => removeEventListener(SECTION, follow)
  }, [body])

  const width = DEVICES[device]
  const scale = Math.min(1, room.width / width) || 1

  return (
    <aside className="preview" aria-label="Preview">
      <div className="preview-head">
        <p>{device === 'phone' ? 'On a phone' : 'On a laptop'}</p>
        {(['phone', 'laptop'] as const).map(name => (
          <button
            key={name}
            type="button"
            className="tool"
            aria-pressed={device === name}
            aria-label={name === 'phone' ? 'Show it on a phone' : 'Show it on a laptop'}
            onClick={() => setDevice(name)}
          >
            <Icon name={name} />
          </button>
        ))}
      </div>
      <div ref={pane} className="preview-pane">
        <iframe
          ref={frame}
          title="Preview"
          srcDoc="<!doctype html><html lang='en'><head></head><body></body></html>"
          onLoad={onLoad}
          style={{ width, height: room.height / scale, transform: `scale(${scale})`, marginInline: scale < 1 ? 0 : 'auto' }}
        />
        {body &&
          createPortal(
            <>
              <ElevationDefs />
              <main>
                <Page kind={kind} draft={shown} content={state.content} readers={state.readers} media={state.media} />
              </main>
            </>,
            body
          )}
      </div>
    </aside>
  )
}

/** Leaves out what the backend would leave out too: empty lines, and spaces around the text. */
function tidy<T>(draft: T): T {
  const clean = (value: unknown): unknown => {
    if (typeof value === 'string') return value.trim()
    if (!Array.isArray(value)) return value
    const seen = new Set<string>()
    return value
      .map(v => (typeof v === 'object' && v ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : clean(v)))
      .filter(v => {
        const key = typeof v === 'string' ? v : (v as { label: string }).label
        if (!key || seen.has(key)) return false
        seen.add(key)
        return true
      })
  }
  return Object.fromEntries(Object.entries(draft as object).map(([key, value]) => [key, clean(value)])) as T
}

/** The README of the repository that a project links to, fetched once the link is complete. */
function useReadme(link: string) {
  const repo = repoIn(link)
  const page = repo && pageOf(repo)
  const [found, setFound] = useState<{ page: string; readme: ShownReadme | null }>()
  useEffect(() => {
    const wanted = repoIn(page ?? '')
    if (!page || !wanted) return
    const stop = new AbortController()
    const timer = setTimeout(async () => {
      const readme = await fetchReadme(wanted, { signal: stop.signal })
      if (!stop.signal.aborted) setFound({ page, readme: readme && { repo: wanted, ...readReadme(readme) } })
    }, 300)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [page])
  return found && found.page === page ? found.readme : null
}

/** Drawing needs a very large library. It is only fetched for a text with a diagram, and without it, the words stay. */
const Diagram = memo(
  dynamic<DiagramProps>(
    () => import('@/components/Diagram').catch(() => ({ default: ({ code }) => <CodeBlock code={code} lang="mermaid" /> })),
    { ssr: false }
  )
)

function ProjectPage({ project, media }: { project: Lists['projects']; media: State['media'] }) {
  const { width, height } = media.find(m => m.url === project.image) ?? {}
  const sizes: Sizes = width && height ? { [project.image]: [width, height] } : {}
  return <CaseStudy project={project} readme={useReadme(project.github)} sizes={sizes} Diagram={Diagram} />
}

const NEW = -1

/** The list as it will be once the draft is saved. */
function merged<T extends { id: number }>(list: T[], draft: T, atEnd = false): T[] {
  if (list.some(item => item.id === draft.id)) return list.map(item => (item.id === draft.id ? draft : item))
  const added = { ...draft, id: NEW }
  return atEnd ? [...list, added] : [added, ...list]
}

function findRow(body: HTMLElement, kind: Kind | 'profile', draft: unknown, content: Content) {
  const { id = NEW } = draft as { id?: number }
  const row = (selector: string, list: { id: number }[]) => body.querySelectorAll(selector)[list.findIndex(i => i.id === id)]
  switch (kind) {
    case 'experiences':
      return row('.role', timeline(merged(content.experiences, draft as Lists['experiences'])).roles.map(r => r.role))
    case 'education':
      return row('.degrees > li', merged(content.education, draft as Lists['education']))
    case 'certifications':
      return row('.certs li', merged(content.certifications, draft as Lists['certifications']))
    case 'skillCategories':
      return row('.toolbox dl > div', merged(content.skillCategories, draft as Lists['skillCategories'], true))
  }
}

const Page = memo(function Page({ kind, draft, content, readers, media }: Props & Pick<State, 'content' | 'readers' | 'media'>) {
  switch (kind) {
    case 'blogs': {
      const post = tidy(draft as Lists['blogs'])
      const { width, height } = media.find(m => m.url === post.image) ?? {}
      return (
        <article className="wrap page article">
          <ArticleView
            post={describePost({ ...post, slug: slugify(post.slug || post.title) })}
            profile={content.profile}
            readers={readers?.[post.slug]}
            coverSize={width && height ? [width, height] : null}
            Diagram={Diagram}
          />
        </article>
      )
    }
    case 'projects': {
      const project = tidy(draft as Lists['projects'])
      return <ProjectPage project={{ ...project, id: slugify(project.id || project.title) }} media={media} />
    }
    case 'experiences':
      return <Experience experiences={merged(content.experiences, tidy(draft as Lists['experiences']))} />
    case 'education':
      return <Education education={merged(content.education, tidy(draft as Lists['education']))} certifications={content.certifications} />
    case 'certifications':
      return <Education education={content.education} certifications={merged(content.certifications, tidy(draft as Lists['certifications']))} />
    case 'skillCategories':
      return <Skills categories={merged(content.skillCategories, tidy(draft as Lists['skillCategories']), true)} />
    case 'profile': {
      const profile = tidy(draft as Profile)
      return (
        <>
          <Hero profile={profile} />
          <About profile={profile} />
          <Contact profile={profile} />
          <Footer profile={profile} />
        </>
      )
    }
  }
})
