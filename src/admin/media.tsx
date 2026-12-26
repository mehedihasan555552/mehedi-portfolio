'use client'
import { getImageProps } from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { MEDIA_ROOT } from '@/lib/sanitize'
import { messageOf } from './api'
import Icon from './Icon'
import { editHref, KINDS, titleOf } from './kinds'
import { useAdmin } from './store'
import type { Content, Kind, Media } from './types'

/** Images that this site is allowed to resize. Anything else is shown as it is. */
const canResize = (src: string) =>
  src.startsWith('/') || src.startsWith('https://images.unsplash.com/') || (MEDIA_ROOT !== null && src.startsWith(MEDIA_ROOT))

export const isStockPhoto = (src: string) => /^https:\/\/images\.unsplash\.com\//.test(src)

interface ThumbProps {
  src: string
  alt?: string
  width?: number
  /** For the one picture that somebody is waiting for. */
  eager?: boolean
}

export function Thumb({ src, alt = '', width = 480, eager }: ThumbProps) {
  const loading = eager ? 'eager' : 'lazy'
  if (!canResize(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading={loading} decoding="async" />
  }
  const { props } = getImageProps({ src, alt, width, height: width })
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...props} loading={loading} width={undefined} height={undefined} />
}

/** Every place that shows a file, so nobody deletes one that is in use. */
export function usesOf(url: string, content: Content) {
  const uses = (Object.keys(KINDS) as Kind[]).flatMap(kind =>
    content[kind]
      .filter(item => JSON.stringify(item).includes(url))
      .map(item => ({ title: titleOf(item), href: editHref(kind, item) }))
  )
  return JSON.stringify(content.profile).includes(url) ? [{ title: 'Profile', href: '/admin/profile' }, ...uses] : uses
}

// ── Uploading ────────────────────────────────────────────────────────────────

export interface Upload {
  id: number
  name: string
  share: number
  problem?: string
}

let nextUpload = 1

/** Uploads files that are chosen or dropped, each with its own progress and its own problem. */
export function useUploads(onDone?: (media: Media) => void) {
  const { addMedia } = useAdmin()
  const [uploads, setUploads] = useState<Upload[]>([])
  const [over, setOver] = useState(false)
  // Uploads finish at different times, and each one has to see what the ones before it changed.
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  const dismiss = (id: number) => setUploads(list => list.filter(u => u.id !== id))

  const uploadOne = async (file: File) => {
    const id = nextUpload++
    const change = (part: Partial<Upload>) => setUploads(list => list.map(u => (u.id === id ? { ...u, ...part } : u)))
    setUploads(list => [...list, { id, name: file.name, share: 0 }])
    try {
      const media = await addMedia(file, share => change({ share }))
      dismiss(id)
      done.current?.(media)
    } catch (error) {
      change({ problem: messageOf(error) })
    }
  }

  const add = (files: FileList | null) => {
    for (const file of files ?? []) uploadOne(file)
  }

  const drop = {
    'data-over': over || undefined,
    onDragOver: (e: React.DragEvent) => {
      if (!e.dataTransfer.types.includes('Files')) return
      e.preventDefault()
      setOver(true)
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false)
    },
    onDrop: (e: React.DragEvent) => {
      if (!e.dataTransfer.files.length) return
      e.preventDefault()
      setOver(false)
      add(e.dataTransfer.files)
    },
  }

  return { uploads, add, drop, dismiss }
}

export function UploadRow({ upload: { name, share, problem }, onDismiss }: { upload: Upload; onDismiss?: () => void }) {
  return (
    <div className="upload" data-bad={problem ? '' : undefined}>
      <p>
        <strong>{name}</strong>
        <span>{problem ?? (share < 1 ? `Uploading, ${Math.round(share * 100)}%` : 'Almost done…')}</span>
      </p>
      {problem ? (
        <button type="button" className="tool" aria-label={`Close the notice about ${name}`} onClick={onDismiss}>
          <Icon name="close" size={18} />
        </button>
      ) : (
        <progress value={share} aria-label={`Uploading ${name}`} />
      )}
    </div>
  )
}

// ── The library as a wall ────────────────────────────────────────────────────

interface GridProps {
  images: Media[]
  uploads?: Upload[]
  chosen?: number
  onOpen: (media: Media) => void
}

/** Each picture is an opening of its own width in one wall, so nothing is cropped. */
export function MediaGrid({ images, uploads = [], chosen, onOpen }: GridProps) {
  return (
    <ul className="wall">
      {uploads.map(u => (
        <li key={`upload-${u.id}`} className="wall-upload">
          <UploadRow upload={u} />
        </li>
      ))}
      {images.map(m => {
        const ratio = m.width && m.height ? Math.min(2.6, Math.max(0.6, m.width / m.height)) : 1.5
        return (
          <li key={m.id} style={{ '--ratio': ratio } as React.CSSProperties}>
            <button type="button" aria-label={m.alt || m.name} aria-pressed={m.id === chosen} onClick={() => onOpen(m)}>
              <Thumb src={m.url} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
