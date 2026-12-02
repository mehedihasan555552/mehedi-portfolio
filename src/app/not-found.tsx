import Link from 'next/link'
import { SpatialCard3D } from '@/components/Spatial3D'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg)] text-[var(--text)]">
      <SpatialCard3D
        reveal
        intensity={7}
        lift={-4}
        className="glass-card border-beam atelier-reticle max-w-md w-full p-8 sm:p-10 text-center relative overflow-hidden"
      >
        <span className="eyebrow mb-4 inline-flex relative z-10">404 // ROUTE ERROR</span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3 relative z-10" style={{ fontFamily: 'var(--font-display)' }}>
          Node{' '}
          <span className="editorial-serif font-normal text-[1.12em] gradient-text">
            Not Found
          </span>
        </h1>
        <p className="text-[15px] text-[--text-muted] mb-8 leading-relaxed relative z-10">
          The requested system route does not exist or has been relocated within the architectural index.
        </p>
        <Link href="/" className="btn btn-primary inline-flex relative z-10">
          Return to Studio ←
        </Link>
      </SpatialCard3D>
    </div>
  )
}
