import type { ProfileData } from '@/data/defaultDb'
import { safeHref } from '@/lib/sanitize'
import Skyline from './Skyline'

export default function Footer({ profile }: { profile: ProfileData }) {
  const links = [
    { label: 'LinkedIn', href: safeHref(profile.linkedin) },
    { label: 'GitHub', href: safeHref(profile.github) },
    { label: 'X', href: safeHref(profile.twitter) },
    { label: 'Facebook', href: safeHref(profile.facebook) },
  ].filter(l => l.href !== '#')

  return (
    <footer className="site-footer">
      <Skyline />
      <div className="wrap footer-row">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <ul>
          {links.map(l => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="me noopener noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#main">Back to top</a>
      </div>
    </footer>
  )
}
