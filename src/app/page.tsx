import dynamic from 'next/dynamic'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'

const About = dynamic(() => import('@/components/About'))
const ArchitectureShowcase3D = dynamic(() => import('@/components/ArchitectureShowcase3D'))
const Experience = dynamic(() => import('@/components/Experience'))
const Skills = dynamic(() => import('@/components/Skills'))
const Projects = dynamic(() => import('@/components/Projects'))
const BlogSection = dynamic(() => import('@/components/BlogSection'))
const Education = dynamic(() => import('@/components/Education'))
const Contact = dynamic(() => import('@/components/Contact'))
const Footer = dynamic(() => import('@/components/Footer'))

export default function Home() {
  return (
    <main>
      {/* Navbar and Hero load immediately for instant LCP */}
      <Navbar />
      <Hero />
      {/* Code-split below-the-fold sections for ultra-fast initial paint */}
      <About />
      <ArchitectureShowcase3D />
      <Experience />
      <Skills />
      <Projects />
      <BlogSection />
      <Education />
      <Contact />
      <Footer />
    </main>
  )
}
