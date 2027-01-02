'use client'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { BrandLogo } from '@/components/BrandLogo'
import type { Entry } from '@/components/Palette'
import { useTheme } from '@/hooks/useTheme'
import { Dialogs } from './dialogs'
import { count, useShortcut } from './format'
import Icon from './Icon'
import { editHref, titleOf } from './kinds'
import { go, To, useArrival } from './navigation'
import Rail, { labelOf, PARTS } from './Rail'
import Account from './sections/Account'
import Articles from './sections/Articles'
import Education, { Certificate, Degree } from './sections/Education'
import Experience from './sections/Experience'
import Media from './sections/Media'
import Messages from './sections/Messages'
import Notifications from './sections/Notifications'
import Overview from './sections/Overview'
import Profile from './sections/Profile'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Versions from './sections/Versions'
import Visitors from './sections/Visitors'
import { signOut } from './signOut'
import { AdminProvider, useAdmin } from './store'
import { Toaster } from './toast'
import type { State } from './types'
import { prepareEditor } from './Writing'

const Palette = dynamic(() => import('@/components/Palette'), { ssr: false })

const VIEWS: Record<string, ComponentType<{ id?: string }>> = {
  '': Overview,
  articles: Articles,
  projects: Projects,
  experience: Experience,
  education: Education,
  degrees: Degree,
  certificates: Certificate,
  skills: Skills,
  profile: Profile,
  media: Media,
  messages: Messages,
  visitors: Visitors,
  notifications: Notifications,
  versions: Versions,
  account: Account,
}

/** Degrees and certificates have no place of their own in the rail. */
const WITHIN: Record<string, string> = { degrees: 'education', certificates: 'education' }

export default function Admin({ initial }: { initial: State }) {
  return (
    <AdminProvider initial={initial}>
      <Shell />
    </AdminProvider>
  )
}

function Shell() {
  const { state } = useAdmin()
  const [, , part = '', id] = useArrival().split('/')
  const current = WITHIN[part] ?? part
  const View = VIEWS[part]
  const { theme, toggle } = useTheme()
  const shortcut = useShortcut()
  const menu = useRef<HTMLDialogElement>(null)
  const [palette, setPalette] = useState<'unloaded' | 'open' | 'closed'>('unloaded')
  const unread = state.messages.filter(m => !m.read).length
  const here = state.present.filter(p => p.kind === 'person').length

  useEffect(() => {
    const title = `${unread ? `(${unread}) ` : ''}${labelOf(current) ?? 'Admin'} | Admin`
    const keep = () => {
      if (document.title !== title) document.title = title
    }
    keep()
    // While the page starts, Next.js writes the title of the route, sometimes only after this.
    const watch = new MutationObserver(keep)
    watch.observe(document.head, { childList: true, subtree: true, characterData: true })
    return () => watch.disconnect()
  }, [current, unread])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      setPalette(p => (p === 'open' ? 'closed' : 'open'))
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const timer = setTimeout(prepareEditor, 1500)
    return () => clearTimeout(timer)
  }, [])

  // A file that is dropped next to a field would open in place of the admin.
  useEffect(() => {
    const stay = (e: DragEvent) => e.dataTransfer?.types.includes('Files') && e.preventDefault()
    addEventListener('dragover', stay)
    addEventListener('drop', stay)
    return () => {
      removeEventListener('dragover', stay)
      removeEventListener('drop', stay)
    }
  }, [])

  const closeMenu = () => menu.current?.close()
  const { content, media } = state
  const number = (n: number) => <small>{count(n)}</small>
  const rail = (
    <Rail
      current={View && current}
      onMove={closeMenu}
      counts={{
        articles: number(content.blogs.length),
        projects: number(content.projects.length),
        experience: number(content.experiences.length),
        media: number(media.length),
        messages: unread ? <small className="rail-new">{count(unread)} new</small> : null,
        visitors: here ? <small className="rail-new here-mark">{count(here)} now</small> : null,
      }}
    >
      <button
        type="button"
        onClick={() => {
          closeMenu()
          setPalette('open')
        }}
      >
        <Icon name="search" /> <span>Find</span> <kbd>{shortcut('K')}</kbd>
      </button>
      <a href="/" target="_blank" rel="noopener">
        <Icon name="out" /> <span>Open the site</span>
      </a>
      <button type="button" onClick={toggle}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} /> <span>{theme === 'dark' ? 'Day' : 'Night'}</span>
      </button>
      <button type="button" onClick={signOut}>
        <Icon name="leave" /> <span>Sign out</span>
      </button>
    </Rail>
  )

  return (
    <div className="admin">
      <a className="skip" href="#admin-main">
        Skip to content
      </a>
      <aside className="side">{rail}</aside>
      <header className="topbar interior">
        <button type="button" className="tool" aria-label="Open the menu" onClick={() => menu.current?.showModal()}>
          <Icon name="menu" />
        </button>
        <To href="/admin" aria-label="Overview">
          <BrandLogo height={22} />
        </To>
        <button type="button" className="tool" aria-label="Find" onClick={() => setPalette('open')}>
          <Icon name="search" />
        </button>
      </header>
      <dialog ref={menu} className="side-sheet" aria-label="Menu" onClick={e => e.target === menu.current && closeMenu()}>
        {rail}
      </dialog>

      <main id="admin-main" tabIndex={-1} key={part}>
        {View ? (
          <View id={id} />
        ) : (
          <div className="missing-entry">
            <h1 tabIndex={-1}>There is no such page</h1>
            <To href="/admin" className="button">
              To the overview
            </To>
          </div>
        )}
      </main>

      {palette !== 'unloaded' && <Finder open={palette === 'open'} onClose={() => setPalette('closed')} />}
      <Dialogs />
      <Toaster />
    </div>
  )
}

/** Opens any entry by a few letters of its name. */
function Finder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { content } = useAdmin().state
  const { theme, toggle } = useTheme()
  const entries = useMemo<Entry[]>(() => {
    const to = (group: string, title: string, href: string, note?: string) => ({
      group,
      title,
      note,
      run: () => {
        onClose()
        go(href)
      },
    })
    return [
      ...PARTS.flat().map(p => to('Go to', p.label, p.path ? `/admin/${p.path}` : '/admin')),
      to('Write', 'New article', '/admin/articles/new'),
      to('Write', 'New project', '/admin/projects/new'),
      to('Write', 'New role', '/admin/experience/new'),
      ...content.blogs.map(b => to('Articles', b.title, editHref('blogs', b), b.category)),
      ...content.projects.map(p => to('Projects', p.title, editHref('projects', p), p.tagline)),
      ...content.experiences.map(e => to('Experience', titleOf(e), editHref('experiences', e), e.company)),
      {
        group: 'Actions',
        title: `Switch to ${theme === 'dark' ? 'day' : 'night'}`,
        run: () => {
          onClose()
          toggle()
        },
      },
    ]
  }, [content, theme, toggle, onClose])
  return <Palette open={open} onClose={onClose} entries={entries} label="Find in the admin" placeholder="Find an article, a project or a page" />
}
