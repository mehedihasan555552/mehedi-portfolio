import type { ProfileData } from '@/data/defaultDb'
import { safeHref } from '@/lib/sanitize'
import Icon from './Icon'
import { Portrait } from './Portrait'
import Reflection from './Reflection'
import Unbroken from './Unbroken'

export default function Hero({ profile }: { profile: ProfileData }) {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-name">
      <div className="hero-shade" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1 id="hero-name">
            {profile.firstName} <br />
            {profile.lastName}
          </h1>
          <p className="hero-thesis">
            <Unbroken>{profile.aboutQuote}</Unbroken>
          </p>
          <p className="hero-role">
            {profile.currentRole}
            {profile.currentCompany && ' at '}
            {profile.currentCompanyUrl ? (
              <a href={safeHref(profile.currentCompanyUrl)} target="_blank" rel="noopener noreferrer">
                {profile.currentCompany}
              </a>
            ) : (
              profile.currentCompany
            )}
          </p>
          <div className="actions">
            <a className="button" href="#projects">
              See the work <Icon name="arrow" />
            </a>
            <a className="button button-quiet" href="#contact">
              Get in touch
            </a>
          </div>
        </div>

        <div className="opening">
          <div className="opening-beyond">
            <Portrait profile={profile} sizes="(min-width: 1024px) 44vw, (min-width: 640px) 420px, 78vw" />
          </div>
        </div>
      </div>
      <div className="water" aria-hidden="true">
        <Reflection />
      </div>
    </section>
  )
}
