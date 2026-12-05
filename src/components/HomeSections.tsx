'use client'
import dynamic from 'next/dynamic'

const About = dynamic(() => import('./About'))
const Experience = dynamic(() => import('./Experience'))
const ArchitectureShowcase3D = dynamic(() => import('./ArchitectureShowcase3D'))
const Projects = dynamic(() => import('./Projects'))
const Skills = dynamic(() => import('./Skills'))
const BlogSection = dynamic(() => import('./BlogSection'))
const Education = dynamic(() => import('./Education'))
const Contact = dynamic(() => import('./Contact'))
const Footer = dynamic(() => import('./Footer'))

export default function HomeSections() {
  return (
    <>
      <About />
      <Experience />
      <ArchitectureShowcase3D />
      <Projects />
      <Skills />
      <BlogSection />
      <Education />
      <Contact />
      <Footer />
    </>
  )
}
