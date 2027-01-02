'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { follow } from '@/lib/visit'
import { showReaders } from './Readers'

/** Search engines and tests read the pages too, but they are not readers. */
const isRobot = () => navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent)

export default function VisitorTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || isRobot()) return
    // The browser can build a page before anybody asks for it. It only counts once it is shown.
    const isHidden = (document as { prerendering?: boolean }).prerendering
    if (!isHidden) return follow(pathname, showReaders)
    let stop = () => {}
    const begin = () => void (stop = follow(pathname, showReaders))
    document.addEventListener('prerenderingchange', begin, { once: true })
    return () => {
      document.removeEventListener('prerenderingchange', begin)
      stop()
    }
  }, [pathname])

  return null
}
