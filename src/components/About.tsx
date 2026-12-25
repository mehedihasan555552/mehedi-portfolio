import type { ProfileData } from '@/data/defaultDb'

export default function About({ profile }: { profile: ProfileData }) {
  const facts = [
    { label: 'Now', value: [profile.currentRole, profile.currentCompany].filter(Boolean).join(', ') },
    { label: 'Also', value: profile.companyBadge },
    { label: 'Based in', value: profile.location },
    ...(profile.stats ?? []),
  ].filter(f => f.value)

  return (
    <section id="about" className="section panel" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div>
          <h2 id="about-title">
            {profile.aboutTitle} {profile.aboutHighlight}
          </h2>
          <p className="lead">{profile.aboutBio1}</p>
          {profile.aboutBio2 && <p>{profile.aboutBio2}</p>}
        </div>
        <dl className="facts">
          {facts.map(f => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
