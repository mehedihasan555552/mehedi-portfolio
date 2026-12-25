import type { CertificationItem, EducationItem } from '@/data/defaultDb'
import { assetUrl } from '@/lib/site'
import small from '@/assets/campus-640.avif'
import large from '@/assets/campus-1280.avif'
import fallback from '@/assets/campus-1280.webp'

export default function Education({
  education,
  certifications,
}: {
  education: EducationItem[]
  certifications: CertificationItem[]
}) {
  return (
    <section id="education" className="section panel" aria-labelledby="education-title">
      <div className="wrap study">
        <h2 id="education-title">Education</h2>

        <figure className="campus">
          <picture>
            <source
              type="image/avif"
              srcSet={`${assetUrl(small)} 640w, ${assetUrl(large)} 1280w`}
              sizes="(min-width: 1024px) 46vw, 92vw"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fallback.src}
              width={1280}
              height={853}
              alt="Aerial view of the Southwest Petroleum University campus in Chengdu"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <figcaption>Southwest Petroleum University, Chengdu</figcaption>
        </figure>

        <ol className="degrees">
          {education.map(e => (
            <li key={e.degree + e.period}>
              <p className="degree-when">{e.period}</p>
              <div>
                <h3>{e.degree}</h3>
                <p>{[e.field, e.institution, e.location].filter(Boolean).join(', ')}</p>
                {e.highlight && <p className="degree-note">{e.highlight}</p>}
              </div>
            </li>
          ))}
        </ol>

        {certifications.length > 0 && (
          <div className="certs">
            <h3>Certificates</h3>
            <ul>
              {certifications.map(c => (
                <li key={c.name}>
                  <strong>{c.name}</strong>
                  <span>{c.issuer}</span>
                  <span>{c.year}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
