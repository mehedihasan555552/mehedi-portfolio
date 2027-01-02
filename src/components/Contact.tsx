import type { ProfileData } from '@/data/defaultDb'
import { safeHref } from '@/lib/sanitize'
import ContactForm from './ContactForm'
import CopyButton from './CopyButton'
import DhakaTime from './DhakaTime'

/** How to reach the owner. Phone numbers stay in the admin: the owner does not want them on the site. */
export default function Contact({ profile }: { profile: ProfileData }) {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div>
          <h2 id="contact-title">Have an AI system in mind? Let’s build it.</h2>
          <p className="lead">
            Open to high-impact roles and technical advisory in multi-agent AI, hybrid RAG, and distributed systems.
          </p>
          <dl className="channels">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={safeHref(`mailto:${profile.email}`, { allowMailto: true })}>{profile.email}</a>
                <CopyButton text={profile.email} label="Copy" />
              </dd>
            </div>
            {profile.address && (
              <div>
                <dt>Address</dt>
                <dd>{profile.address}</dd>
              </div>
            )}
            <div>
              <dt>Local time</dt>
              <dd>
                <DhakaTime />
              </dd>
            </div>
          </dl>
        </div>
        <ContactForm email={profile.email} />
      </div>
    </section>
  )
}
