'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

/** An animated GIF that can be stopped. For people who ask for less motion, it starts stopped. */
export default function MovingPicture(props: React.ComponentProps<'img'>) {
  const image = useRef<HTMLImageElement>(null)
  const still = useRef<HTMLCanvasElement>(null)
  const [stopped, setStopped] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true)
  }, [])

  // A GIF cannot be paused, but one of its frames can be drawn and shown in its place.
  useEffect(() => {
    if (!stopped) return
    const { current: from } = image
    const { current: to } = still
    if (!from || !to) return
    const copy = () => {
      to.width = from.naturalWidth
      to.height = from.naturalHeight
      to.getContext('2d')?.drawImage(from, 0, 0)
    }
    if (from.complete && from.naturalWidth) copy()
    else from.addEventListener('load', copy, { once: true })
    return () => from.removeEventListener('load', copy)
  }, [stopped])

  return (
    <span className="moving" data-stopped={stopped || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img ref={image} {...props} />
      <canvas ref={still} aria-hidden="true" />
      <button type="button" className="moving-switch" onClick={() => setStopped(!stopped)}>
        <Icon name={stopped ? 'play' : 'pause'} size={18} /> {stopped ? 'Play' : 'Pause'}
      </button>
    </span>
  )
}
