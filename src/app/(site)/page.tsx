import type { Metadata } from 'next'
import About from '@/components/About'
import Architecture from '@/components/Architecture'
import BlogSection from '@/components/BlogSection'
import Contact from '@/components/Contact'
import Education from '@/components/Education'
import Experience from '@/components/Experience'
import Hero from '@/components/Hero'
import JsonLd from '@/components/JsonLd'
import Projects from '@/components/Projects'
import Skills from '@/components/Skills'
import { getPortfolio, getPosts, getReaders } from '@/lib/content'
import { getCover } from '@/lib/readmes'
import { SITE_URL } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolio()
  return { description: profile.heroBio, alternates: { canonical: '/' } }
}

export default async function Home() {
  const db = await getPortfolio()
  const [posts, readers, covers] = await Promise.all([
    getPosts(),
    getReaders(),
    Promise.all(db.projects.map(async p => [p.id, await getCover(p)] as const)),
  ])
  const { profile } = db

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.name,
          url: SITE_URL,
          jobTitle: profile.currentRole,
          worksFor: { '@type': 'Organization', name: profile.currentCompany },
          alumniOf: [...new Set(db.education.map(e => e.institution))].map(name => ({
            '@type': 'EducationalOrganization',
            name,
          })),
          sameAs: [profile.linkedin, profile.github, profile.twitter].filter(url => url && url !== '#'),
        }}
      />
      <Hero profile={profile} />
      <About profile={profile} />
      <Experience experiences={db.experiences} />
      <Projects projects={db.projects} covers={Object.fromEntries(covers)} github={profile.github} />
      <Architecture />
      <Skills categories={db.skillCategories} />
      <BlogSection posts={posts} readers={readers} />
      <Education education={db.education} certifications={db.certifications} />
      <Contact profile={profile} />
    </>
  )
}
