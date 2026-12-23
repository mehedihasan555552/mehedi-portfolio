/** Geometric MH monogram. The H carries a round opening in place of its crossbar gap. */
export function BrandLogo({ height = 26 }: { height?: number }) {
  return (
    <svg
      className="monogram"
      width={Math.round((height * 44) / 24)}
      height={height}
      viewBox="0 0 44 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 23V1h4.4L12 13.7 19.6 1H24v22h-4.2V8.7L13.2 19.6h-2.4L4.2 8.7V23H0Z" fill="currentColor" />
      <path d="M27 1h4.4v8.8h8.2V1H44v22h-4.4v-9H31.4v9H27V1Z" fill="currentColor" />
      <circle className="monogram-light" cx="35.5" cy="4" r="3" />
    </svg>
  )
}
