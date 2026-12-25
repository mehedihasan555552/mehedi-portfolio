import { BrandLogo } from '@/components/BrandLogo'
import Reflection from '@/components/Reflection'

/** The wall in front of the admin. Its opening is dark until somebody is let in. */
export default function Threshold({ lit = false, children }: { lit?: boolean; children: React.ReactNode }) {
  return (
    <div className="admin threshold" data-lit={lit || undefined}>
      <main>
        <BrandLogo height={28} />
        {children}
      </main>
      <div className="opening" aria-hidden="true">
        <div className="opening-beyond" />
      </div>
      <div className="water" aria-hidden="true">
        <Reflection />
      </div>
    </div>
  )
}
