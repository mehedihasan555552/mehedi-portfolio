import type { Metadata } from 'next'
import { PortfolioDataProvider } from '@/context/PortfolioDataContext'
import './admin.css'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <PortfolioDataProvider>{children}</PortfolioDataProvider>
}
