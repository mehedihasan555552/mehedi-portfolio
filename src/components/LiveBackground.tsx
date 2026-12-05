'use client'
import { memo } from 'react'
import { useTheme } from '@/context/ThemeContext'

/**
 * Full-page colorful atmospheric aurora wash + precision dot-matrix canvas.
 * Extends the Hero's lush indigo, violet, cyan, rose, and emerald aura down the entire website.
 */
function LiveBackgroundComponent() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Multi-Zone Luminous Aurora Nebula Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 62% 48% at 10% 16%, rgba(99, 102, 241, 0.20) 0%, transparent 62%), ' +
              'radial-gradient(ellipse 56% 46% at 88% 22%, rgba(34, 211, 238, 0.14) 0%, transparent 60%), ' +
              'radial-gradient(ellipse 58% 48% at 18% 58%, rgba(168, 85, 247, 0.14) 0%, transparent 62%), ' +
              'radial-gradient(ellipse 54% 44% at 86% 64%, rgba(244, 114, 182, 0.12) 0%, transparent 60%), ' +
              'radial-gradient(ellipse 60% 45% at 50% 94%, rgba(52, 211, 153, 0.11) 0%, transparent 62%)'
            : 'radial-gradient(ellipse 62% 48% at 10% 16%, rgba(99, 102, 241, 0.12) 0%, transparent 62%), ' +
              'radial-gradient(ellipse 56% 46% at 88% 22%, rgba(6, 182, 212, 0.11) 0%, transparent 60%), ' +
              'radial-gradient(ellipse 58% 48% at 18% 58%, rgba(168, 85, 247, 0.10) 0%, transparent 62%), ' +
              'radial-gradient(ellipse 54% 44% at 86% 64%, rgba(236, 72, 153, 0.09) 0%, transparent 60%), ' +
              'radial-gradient(ellipse 60% 45% at 50% 94%, rgba(16, 185, 129, 0.09) 0%, transparent 62%)',
        }}
      />

      {/* Slowly Breathing Ambient Aurora Orbs */}
      <div
        className="absolute -top-24 left-[12%] w-[460px] h-[460px] rounded-full blur-[120px] animate-aurora"
        style={{
          background: isDark ? 'rgba(99, 102, 241, 0.16)' : 'rgba(99, 102, 241, 0.10)',
        }}
      />
      <div
        className="absolute top-[42%] -right-24 w-[420px] h-[420px] rounded-full blur-[120px] animate-aurora"
        style={{
          background: isDark ? 'rgba(34, 211, 238, 0.12)' : 'rgba(6, 182, 212, 0.09)',
          animationDelay: '-6s',
        }}
      />
      <div
        className="absolute bottom-[-10%] left-[22%] w-[440px] h-[440px] rounded-full blur-[120px] animate-aurora"
        style={{
          background: isDark ? 'rgba(236, 72, 153, 0.11)' : 'rgba(168, 85, 247, 0.08)',
          animationDelay: '-11s',
        }}
      />

      {/* Precision Architectural Dot Matrix */}
      <div className="absolute inset-0 dot-matrix-bg opacity-90" />
    </div>
  )
}

export default memo(LiveBackgroundComponent)
