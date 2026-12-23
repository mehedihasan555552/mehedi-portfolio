import Script from 'next/script'
import { getPortfolio } from '@/lib/content'
import { ElevationDefs } from './Elevation'
import Footer from './Footer'
import Navbar from './Navbar'
import VisitorTracker from './VisitorTracker'

const REB2B_KEY = '9NMMZHXX8YNW'

/** Header, footer and page-wide scripts for every public page. */
export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const { profile } = await getPortfolio()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ElevationDefs />
      <Navbar
        name={`${profile.firstName} ${profile.lastName}`}
        email={profile.email}
        github={profile.github}
        linkedin={profile.linkedin}
      />
      <main id="main">{children}</main>
      <Footer profile={profile} />
      <VisitorTracker />
      {process.env.NODE_ENV === 'production' && (
        <Script
          id="reb2b"
          strategy="lazyOnload"
          src={`https://ddwl4m2hdecbv.cloudfront.net/b/${REB2B_KEY}/${REB2B_KEY}.js.gz`}
        />
      )}
    </>
  )
}
