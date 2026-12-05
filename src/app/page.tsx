import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import ProductsMarquee from '@/components/ProductsMarquee'
import HomeSections from '@/components/HomeSections'

export default function Home() {
  return (
    <main className="w-full min-h-screen bg-[--bg] text-[--text]">
      {/* Navbar, Hero & Marquee load immediately for instant LCP */}
      <Navbar />
      <Hero />
      <ProductsMarquee />
      {/* Full landing page sections with sticky left rails & full-width bento canvases */}
      <HomeSections />
    </main>
  )
}
