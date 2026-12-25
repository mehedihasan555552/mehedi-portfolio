'use client'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import Threshold from './Threshold'

export default function Unreachable({ reason }: { reason: string }) {
  const router = useRouter()
  const [trying, start] = useTransition()
  return (
    <Threshold lit={trying}>
      <h1>The backend did not answer</h1>
      <p className="lead">{reason}</p>
      <div className="actions">
        <button type="button" className="button" disabled={trying} onClick={() => start(() => router.refresh())}>
          {trying ? 'Trying…' : 'Try again'}
        </button>
        <a className="plain" href="/">
          Back to the site
        </a>
      </div>
    </Threshold>
  )
}
