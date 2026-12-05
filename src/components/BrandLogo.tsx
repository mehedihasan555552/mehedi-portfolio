'use client'
import { memo } from 'react'

/**
 * Minimalist geometric "MH" monogram matching pure monochrome-plus-brand aesthetic.
 */
export const BrandLogo = memo(function BrandLogo({ size = 32 }: { size?: number }) {
  const width = Math.round(size * 1.42)
  return (
    <span
      className="inline-flex items-center justify-center flex-shrink-0 text-[--text] transition-transform duration-300 group-hover:scale-105"
      style={{ width, height: size }}
      aria-hidden="true"
    >
      <svg
        width={width}
        height={size}
        viewBox="0 0 46 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Geometric M */}
        <path
          d="M3 26V6H7.2L14 17.6L20.8 6H25V26H21.2V12.6L15.1 22.8H12.9L6.8 12.6V26H3Z"
          fill="currentColor"
        />
        {/* Geometric H */}
        <path
          d="M28.5 6H32.3V14.1H40.2V6H44V26H40.2V17.7H32.3V26H28.5V6Z"
          fill="currentColor"
        />
        {/* Subtle electric brand dot */}
        <circle cx="43.5" cy="5.5" r="2.2" fill="var(--brand)" />
      </svg>
    </span>
  )
})
