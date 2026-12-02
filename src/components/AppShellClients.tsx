'use client'
import dynamic from 'next/dynamic'

const LiveBackground = dynamic(() => import('./LiveBackground'), { ssr: false })
const CommandPalette = dynamic(() => import('./CommandPalette'), { ssr: false })

export default function AppShellClients() {
  return (
    <>
      <LiveBackground />
      <CommandPalette />
    </>
  )
}
