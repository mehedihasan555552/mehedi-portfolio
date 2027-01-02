'use client'
import { BrandLogo } from '@/components/BrandLogo'
import Glyph, { type GlyphName } from './Glyph'
import { To } from './navigation'

interface Part {
  path: string
  label: string
  glyph: GlyphName
}

/** The parts of the admin, in groups: everything at once, the content, what comes in, and upkeep. */
export const PARTS: Part[][] = [
  [{ path: '', label: 'Overview', glyph: 'overview' }],
  [
    { path: 'articles', label: 'Articles', glyph: 'articles' },
    { path: 'projects', label: 'Projects', glyph: 'projects' },
    { path: 'experience', label: 'Experience', glyph: 'experience' },
    { path: 'education', label: 'Education', glyph: 'education' },
    { path: 'skills', label: 'Skills', glyph: 'skills' },
    { path: 'profile', label: 'Profile', glyph: 'profile' },
    { path: 'media', label: 'Media', glyph: 'media' },
  ],
  [
    { path: 'messages', label: 'Messages', glyph: 'messages' },
    { path: 'visitors', label: 'Visitors', glyph: 'visitors' },
  ],
  [
    { path: 'notifications', label: 'Notifications', glyph: 'notifications' },
    { path: 'versions', label: 'Versions and backup', glyph: 'storage' },
    { path: 'account', label: 'Account', glyph: 'account' },
  ],
]

export const labelOf = (path: string) => PARTS.flat().find(p => p.path === path)?.label

interface Props {
  current?: string
  counts?: Partial<Record<string, React.ReactNode>>
  onMove?: () => void
  children?: React.ReactNode
}

export default function Rail({ current, counts = {}, onMove, children }: Props) {
  return (
    <div className="rail interior">
      <To href="/admin" className="rail-brand" onClick={onMove}>
        <BrandLogo height={24} />
        <span>Admin</span>
      </To>
      <nav aria-label="Admin">
        {PARTS.map(group => (
          <ul key={group[0].path}>
            {group.map(({ path, label, glyph }) => (
              <li key={path}>
                <To
                  href={path ? `/admin/${path}` : '/admin'}
                  aria-current={path === current ? 'page' : undefined}
                  onClick={onMove}
                >
                  <Glyph name={glyph} />
                  <span>{label}</span>
                  {counts[path]}
                </To>
              </li>
            ))}
          </ul>
        ))}
      </nav>
      <div className="rail-foot">{children}</div>
    </div>
  )
}
