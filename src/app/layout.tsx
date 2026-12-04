import type { Metadata } from 'next'
import { Space_Grotesk, Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/context/ThemeContext'
import { PortfolioDataProvider } from '@/context/PortfolioDataContext'
import SiteEffects from '@/components/SiteEffects'
import VisitorTracker from '@/components/VisitorTracker'
import AnalyticsScript from '@/components/AnalyticsScript'
import MotionProvider from '@/components/MotionProvider'
import AppShellClients from '@/components/AppShellClients'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-space',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://mehediswpu.vercel.app'),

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

  authors: [
    {
      name: 'Md Mehedi Hasan',
      url: 'https://mehediswpu.vercel.app',
    },
  ],

  creator: 'Md Mehedi Hasan',

  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
    other: [
      {
        rel: 'mask-icon',
        url: '/favicon.svg',
        color: '#2563eb',
      },
    ],
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://mehediswpu.vercel.app',
    title: 'Md Mehedi Hasan | Senior AI/LLM Engineer & Systems Architect',
    description: 'Architecting multi-agent systems, hybrid RAG pipelines, and resilient Python AI infrastructure.',
    siteName: 'Mehedi Hasan Portfolio',
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Mehedi Hasan Portfolio',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Md Mehedi Hasan | Senior AI/LLM Engineer & Systems Architect',
    creator: '@ridoy123439',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
    },
  },

  alternates: {
    canonical: 'https://mehediswpu.vercel.app',
  },

  manifest: '/site.webmanifest',
}

const themeScript = `
(function(){
  try {
    var saved = localStorage.getItem('theme');
    var theme = saved === 'light' ? 'light' : 'dark';

    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch(e){}
})();
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>

      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <MotionProvider>
            <PortfolioDataProvider>
              <AppShellClients />
              <SiteEffects />
              <VisitorTracker />
              {children}
            </PortfolioDataProvider>
          </MotionProvider>
        </ThemeProvider>

        <AnalyticsScript />
      </body>
    </html>
  )
}