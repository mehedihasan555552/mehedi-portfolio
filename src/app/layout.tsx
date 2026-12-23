import type { Metadata, Viewport } from 'next'
import { Jost } from 'next/font/google'
import { SITE_URL } from '@/lib/site'
import './globals.css'

const jost = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Md Mehedi Hasan | Senior AI/LLM Engineer & Multi-Agent Systems Architect',
    template: '%s | Mehedi Hasan',
  },
  description:
    'Senior AI/LLM Engineer with 5+ years building production AI systems and scalable Python backends. Specialized in multi-agent orchestration, hybrid RAG pipelines, LLM gateways, and AI evaluation frameworks.',
  keywords: [
    'Mehedi Hasan',
    'Senior AI Engineer',
    'Senior LLM Engineer',
    'Multi-Agent Systems',
    'Agentic AI',
    'LangGraph',
    'RAG Pipelines',
    'Hybrid Retrieval',
    'AI Evaluation Frameworks',
    'Ragas',
    'Guardrails',
    'LLM Observability',
    'Python Backends',
    'FastAPI',
    'Production AI',
  ],
  authors: [{ name: 'Md Mehedi Hasan', url: SITE_URL }],
  creator: 'Md Mehedi Hasan',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Mehedi Hasan',
    title: 'Md Mehedi Hasan | Senior AI/LLM Engineer & Systems Architect',
    description: 'Architecting multi-agent systems, hybrid RAG pipelines, and resilient Python AI infrastructure.',
  },
  twitter: { card: 'summary_large_image', creator: '@ridoy123439' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#d9e1e2' },
    { media: '(prefers-color-scheme: dark)', color: '#072933' },
  ],
}

/** Runs before paint: a saved choice wins, otherwise the device setting decides. */
const themeScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)}catch(e){}})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jost.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
