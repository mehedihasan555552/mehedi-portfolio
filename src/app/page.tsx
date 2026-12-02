import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import HomeSections from '@/components/HomeSections'

export default function Home() {
  return (
    <main>
      {/* Navbar and Hero load immediately for instant LCP */}
      <Navbar />
      <Hero />
      {/* True Client-boundary code-split below-the-fold sections */}
      <HomeSections />
    </main>
  )
}
