/**
 * The round opening mirrored in the lake: a stack of short strokes whose lengths follow
 * the circle, tight at the waterline and wider apart toward the viewer.
 */
const ROWS = 13
const JITTER = [0, 5, -4, 7, -8, 3, 9, -6, 4, -10, 8, -3, 6]
const REACH = [1, 0.94, 1.04, 0.9, 1.02, 0.86, 0.98, 0.8, 0.94, 0.72, 0.84, 0.6, 0.5]

export default function Reflection() {
  return (
    <svg className="reflection" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {Array.from({ length: ROWS }, (_, i) => {
        const t = i / (ROWS - 1)
        const y = 4 + 90 * t ** 1.35
        // Chord of the circle at this height, starting a little above its lowest point.
        const h = 0.16 + t * 0.95
        const half = 178 * Math.sqrt(Math.max(0, 1 - (1 - h) ** 2)) * REACH[i]
        return (
          <line
            key={i}
            x1={(200 - half + JITTER[i]).toFixed(1)}
            x2={(200 + half + JITTER[i]).toFixed(1)}
            y1={y.toFixed(1)}
            y2={y.toFixed(1)}
            strokeWidth={(1.6 + t * 1.8).toFixed(1)}
            opacity={(0.92 - t * 0.62).toFixed(2)}
            style={{ animationDelay: `${120 + i * 45}ms` }}
          />
        )
      })}
    </svg>
  )
}
