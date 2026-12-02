'use client'
import { memo, useId } from 'react'

/**
 * Premium v2 Atelier Emblem:
 * Sculptural 3D Folded-Ribbon "M" + Neural Star in Obsidian, Champagne Gold & Electric Cyan.
 */
export const BrandLogo = memo(function BrandLogo({ size = 42 }: { size?: number }) {
  const uid = useId().replace(/:/g, '')
  const gLeftPillar = `mh-lp-${uid}`
  const gRightPillar = `mh-rp-${uid}`
  const gLeftWing = `mh-lw-${uid}`
  const gRightWing = `mh-rw-${uid}`
  const gSpark = `mh-sp-${uid}`
  const gAura = `mh-au-${uid}`

  return (
    <div
      className="logo-emblem-shell grid place-items-center flex-shrink-0 overflow-hidden"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
      >
        <defs>
          <radialGradient id={gAura} cx="50%" cy="34%" r="56%">
            <stop offset="0%" stopColor="#f5b942" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#07080d" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={gLeftPillar} x1="15" y1="22" x2="21" y2="49" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

          <linearGradient id={gRightPillar} x1="43" y1="22" x2="49" y2="49" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>

          <linearGradient id={gLeftWing} x1="14" y1="18" x2="32" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="52%" stopColor="#f5b942" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>

          <linearGradient id={gRightWing} x1="50" y1="18" x2="32" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>

          <linearGradient id={gSpark} x1="25" y1="10" x2="39" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>

        <circle cx="32" cy="28" r="26" fill={`url(#${gAura})`} />

        <path
          d="M14.5 22H21.5V45.5C21.5 47.4 19.9 49 18 49C16.1 49 14.5 47.4 14.5 45.5V22Z"
          fill={`url(#${gLeftPillar})`}
        />
        <path
          d="M42.5 22H49.5V45.5C49.5 47.4 47.9 49 46 49C44.1 49 42.5 47.4 42.5 45.5V22Z"
          fill={`url(#${gRightPillar})`}
        />

        <path
          d="M14.5 22C14.5 17.8 18.8 17.5 20.8 19.2L32 31.4V40.6L14.5 22Z"
          fill={`url(#${gLeftWing})`}
        />
        <path
          d="M49.5 22C49.5 17.8 45.2 17.5 43.2 19.2L32 31.4V40.6L49.5 22Z"
          fill={`url(#${gRightWing})`}
        />

        <path
          d="M32 31.6V40.1"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.9"
          strokeLinecap="butt"
        />

        <path
          d="M32 10.5Q33.2 16.8 39.5 18Q33.2 19.2 32 25.5Q30.8 19.2 24.5 18Q30.8 16.8 32 10.5Z"
          fill={`url(#${gSpark})`}
        />
      </svg>
    </div>
  )
})
