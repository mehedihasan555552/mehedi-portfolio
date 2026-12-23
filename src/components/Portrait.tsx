import { getImageProps } from 'next/image'
import type { ProfileData } from '@/data/defaultDb'
import { safeImageSrc } from '@/lib/sanitize'
import { assetUrl } from '@/lib/site'
import small from '@/assets/portrait-420.avif'
import medium from '@/assets/portrait-760.avif'
import large from '@/assets/portrait-1120.avif'
import fallback from '@/assets/portrait-760.webp'
import thumb from '@/assets/portrait-112.webp'

const BUNDLED = '/images/professional-mehedi.png'

/** A different photo chosen in the admin is optimised on demand instead. */
const custom = (profile: ProfileData) =>
  profile.avatarImage && profile.avatarImage !== BUNDLED ? safeImageSrc(profile.avatarImage, BUNDLED) : null

export function Portrait({ profile, sizes }: { profile: ProfileData; sizes: string }) {
  const alt = `${profile.name}, ${profile.currentRole}`
  const src = custom(profile)
  if (src) {
    // Same optimisation as <Image>, resolved on the server so its code is never sent to visitors.
    const { props } = getImageProps({ src, alt, width: 1120, height: 1120, sizes })
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} loading="eager" fetchPriority="high" />
  }
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`${assetUrl(small)} 420w, ${assetUrl(medium)} 760w, ${assetUrl(large)} 1120w`}
        sizes={sizes}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={fallback.src} width={760} height={760} alt={alt} fetchPriority="high" decoding="async" />
    </picture>
  )
}

export function PortraitThumb({ profile }: { profile: ProfileData }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="thumb" src={custom(profile) ?? thumb.src} width={48} height={48} alt="" loading="lazy" />
}
