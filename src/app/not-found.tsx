import type { Metadata } from 'next'
import Link from 'next/link'
import SiteShell from '@/components/SiteShell'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <SiteShell>
      <div className="wrap page missing">
        <h1>There is no opening here</h1>
        <p className="lead">This page has moved or never existed.</p>
        <div className="actions">
          <Link href="/" className="button">
            Go to the home page
          </Link>
          <Link href="/blog" className="button button-quiet">
            Read the articles
          </Link>
        </div>
      </div>
    </SiteShell>
  )
}
