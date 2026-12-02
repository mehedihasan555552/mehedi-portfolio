'use client'
import dynamic from 'next/dynamic'

const About = dynamic(() => import('./About'))
const ArchitectureShowcase3D = dynamic(() => import('./ArchitectureShowcase3D'))
const Experience = dynamic(() => import('./Experience'))
const Skills = dynamic(() => import('./Skills'))
const Projects = dynamic(() => import('./Projects'))
const BlogSection = dynamic(() => import('./BlogSection'))
const Education = dynamic(() => import('./Education'))
const Contact = dynamic(() => import('./Contact'))
const Footer = dynamic(() => import('./Footer'))

export default function HomeSections() {
  return (
    <>
      <About />
      <ArchitectureShowcase3D />
      <Experience />
      <Skills />
      <Projects />
      <BlogSection />
      <Education />
      <Contact />
      <Footer />
    </>
  )
}
