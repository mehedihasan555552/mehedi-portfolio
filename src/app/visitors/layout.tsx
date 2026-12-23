import type { Metadata } from 'next'
import { BrandLogo } from '@/components/BrandLogo'
import '../admin/admin.css'

export const metadata: Metadata = { title: 'Visitors', robots: { index: false, follow: false } }

export default function VisitorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="flex items-center justify-between gap-4 px-4 sm:px-8 py-5 max-w-[1540px] mx-auto">
        {/* Plain links reload the page, so admin styles never carry over to the public site. */}
        <a href="/" aria-label="Back to the site">
          <BrandLogo />
        </a>
        <a href="/admin" className="btn btn-ghost px-4 py-2 text-sm">
          Admin
        </a>
      </header>
      {children}
    </>
  )
}
