'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { showReaders } from './Readers'

const VISITOR_ID_KEY = 'mehedi_unique_visitor_id_v1'
const VISITOR_SESSION_KEY = 'mehedi_visitor_session_logged'

function detectDeviceAndBrowser() {
  const ua = navigator.userAgent || ''
  let deviceType: 'Desktop' | 'Mobile' | 'Tablet' = 'Desktop'
  if (/Tablet|iPad/i.test(ua)) deviceType = 'Tablet'
  else if (/Mobi|Android|iPhone|iPod/i.test(ua)) deviceType = 'Mobile'

  let os = 'Linux / Unix'
  if (/Windows NT 10/i.test(ua)) os = 'Windows 10/11'
  else if (/Windows/i.test(ua)) os = 'Windows'
  else if (/Mac OS X|Macintosh/i.test(ua)) os = /iPhone|iPad/i.test(ua) ? 'iOS' : 'macOS'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS'

  let browser = 'Browser'
  if (/Edg\//i.test(ua)) browser = 'Microsoft Edge'
  else if (/OPR\//i.test(ua)) browser = 'Opera'
  else if (/Chrome\//i.test(ua)) browser = 'Google Chrome'
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Apple Safari'
  else if (/Firefox\//i.test(ua)) browser = 'Mozilla Firefox'

  const screen = `${window.screen?.width || window.innerWidth}x${window.screen?.height || window.innerHeight}`
  const language = navigator.language || ''
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''

  return { deviceType, os, browser, screen, language, timezone }
}

function generateVisitorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `vis-${crypto.randomUUID().slice(0, 18)}`
  }
  const bytes = new Uint8Array(9)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
    return (
      'vis-' +
      Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
    )
  }
  return `vis-${Date.now().toString(36)}`
}

export default function VisitorTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname) return
    // Never send telemetry from admin or internal visitors dashboard routes
    if (pathname.startsWith('/admin') || pathname.startsWith('/visitors')) {
      return
    }
    // Search engines and tests read the pages too, but they are not readers.
    if (navigator.webdriver || /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent)) return

    let visitorId = ''
    let isNewSession = false
    try {
      visitorId = localStorage.getItem(VISITOR_ID_KEY) || ''
      if (!visitorId || !/^[a-zA-Z0-9_-]{4,64}$/.test(visitorId)) {
        visitorId = generateVisitorId()
        localStorage.setItem(VISITOR_ID_KEY, visitorId)
      }
      if (!sessionStorage.getItem(VISITOR_SESSION_KEY)) {
        sessionStorage.setItem(VISITOR_SESSION_KEY, '1')
        isNewSession = true
      }
    } catch {
      visitorId = 'vis-anon'
    }

    const env = detectDeviceAndBrowser()

    const sendTelemetry = async () => {
      let refHost = 'Direct'
      try {
        if (document.referrer) {
          refHost = new URL(document.referrer).hostname || 'Direct'
        }
      } catch {}

      try {
        const response = await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            visitorId,
            path: pathname,
            isNewSession,
            ...env,
            referrer: refHost,
          }),
        })
        const { readers } = await response.json()
        if (readers) showReaders(readers)
      } catch {}
    }

    // Wait until the browser is idle so the log never competes with the page itself.
    if (typeof requestIdleCallback !== 'function') {
      const timer = setTimeout(sendTelemetry, 1500)
      return () => clearTimeout(timer)
    }
    const idle = requestIdleCallback(sendTelemetry, { timeout: 4000 })
    return () => cancelIdleCallback(idle)
  }, [pathname])

  return null
}
