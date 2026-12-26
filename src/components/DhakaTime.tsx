'use client'
import { useSyncExternalStore } from 'react'
import { TIME_ZONE } from '@/lib/site'

const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 15_000)
  return () => clearInterval(id)
}

/** The page is prerendered, so the clock is filled in once it reaches the browser. */
export default function DhakaTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => ''
  )
  return <>{time ? `${time} in Dhaka (UTC+6)` : 'Dhaka (UTC+6)'}</>
}
