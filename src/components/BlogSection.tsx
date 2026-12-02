'use client'
import { useState, useMemo, memo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { BLOG_CATEGORIES, type BlogPost } from '@/data/blogs'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeImageSrc } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D, ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const ClockIcon = () => (
  <svg className="w-3.5 h-3.5 inline-block mr-1 opacity-70" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path strokeLinecap="round" d="M12 7v5l3 2" />
  </svg>
)

const BlogCard = memo(function BlogCard({
  blog,
  priority = false,
  index = 0,
}: {
  blog: BlogPost
  priority?: boolean
  index?: number
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, rotateX: 6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.05, 0.25), ease: ATELIER_EASE }}
      style={{ transformPerspective: 1100 }}
      className="h-full"
    >
      <SpatialCard3D
        intensity={5.5}
        lift={-5}
        className="group relative glass-card overflow-hidden flex flex-col h-full"
      >
        <Link
          href={`/blog/${blog.slug}`}
          className="absolute inset-0 z-0 focus-visible:outline-none"
          aria-label={`Read ${blog.title}`}
        />

        <div className="relative h-48 sm:h-52 overflow-hidden flex-shrink-0 pointer-events-none">
          <Image
            src={safeImageSrc(blog.image, 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=85&auto=format')}
            alt={blog.imageAlt || blog.title}
            fill
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            unoptimized={!blog.image?.includes('images.unsplash.com')}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          />
          <span
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgb(7 8 13 / 0.88), rgb(7 8 13 / 0.22) 55%, transparent)' }}
            aria-hidden="true"
          />

          <span className="blog-category-badge absolute top-3.5 left-3.5 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
            {blog.category}
          </span>

          <span className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[12px] font-mono text-white/85">
            <span>{blog.publishedAt}</span>
            <span className="flex items-center">
              <ClockIcon />
              {blog.readingTime}
            </span>
          </span>
        </div>

        <div className="p-5 sm:p-6 flex flex-col flex-1 pointer-events-none">
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {blog.tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="px-2.5 py-[3px] text-[11.5px] font-mono font-bold text-[--text-muted]"
                style={{
                  borderRadius: 'var(--r-xs)',
                  background: 'var(--bg-2)',
                  border: '1px solid var(--border)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>

          <h3
            className="text-[19px] sm:text-[21px] font-bold leading-snug tracking-[-0.02em] transition-colors duration-200 group-hover:text-[--accent] line-clamp-2 mb-2"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {blog.title}
          </h3>

          <p className="text-[15.5px] sm:text-[16px] font-semibold leading-relaxed text-[--text-muted] line-clamp-2 mb-4">
            {blog.excerpt}
          </p>

          {blog.metrics && blog.metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-4 pt-1">
              {blog.metrics.slice(0, 2).map(m => (
                <div
                  key={m.label}
                  className="py-1.5 px-2 text-center"
                  style={{
                    borderRadius: 'var(--r-sm)',
                    background: 'var(--bg-2)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div className="text-[15px] font-mono font-bold" style={{ color: 'var(--accent)' }}>
                    {m.value}
                  </div>
                  <div className="text-[11px] font-bold text-[--text-dim] truncate font-mono uppercase tracking-wider">{m.label}</div>
                </div>
              ))}
            </div>
          )}

          <div
            className="pt-4 mt-auto flex items-center justify-between"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <span
              className="text-[14px] font-bold transition-colors duration-200 flex items-center gap-1.5"
              style={{ color: 'var(--accent)' }}
            >
              Read Article
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
            <span className="text-[12px] font-mono text-[--text-dim]">
              {blog.keyTakeaways?.length || 0} Key Takeaways
            </span>
          </div>
        </div>
      </SpatialCard3D>
    </motion.div>
  )
})

export default function BlogSection() {
  const { db } = usePortfolioData()
  const blogs = db.blogs
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredBlogs = useMemo(() => {
    return blogs.filter(b => {
      const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory
      const query = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !query ||
        b.title.toLowerCase().includes(query) ||
        b.excerpt.toLowerCase().includes(query) ||
        b.tags.some(t => t.toLowerCase().includes(query))
      return matchesCategory && matchesSearch
    })
  }, [blogs, selectedCategory, searchQuery])

  return (
    <section id="blog" className="section">
      <div className="container-x">
        <SectionHeader
          index="06"
          title="Engineering"
          emphasis="Journal"
          standfirst="In-depth technical playbooks covering Multi-Agent Systems, Hybrid RAG, Safe Tool Calling, Guardrails, and LLM Evaluation Frameworks."
        />

        <MotionReveal3D className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-9" delay={0.04}>
          <div
            className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none"
            role="tablist"
            aria-label="Filter blog posts by category"
          >
            {BLOG_CATEGORIES.slice(0, 6).map(cat => {
              const on = selectedCategory === cat
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setSelectedCategory(cat)}
                  className="relative px-4 py-2 text-[12.5px] font-mono font-bold rounded-lg whitespace-nowrap transition-colors duration-200 cursor-pointer"
                  style={{ color: on ? 'var(--on-accent)' : 'var(--text-muted)' }}
                >
                  {on && (
                    <motion.span
                      layoutId="home-blog-filter-pill"
                      className="absolute inset-0 rounded-lg -z-10"
                      style={{
                        background: 'var(--accent)',
                        boxShadow: '0 6px 18px -4px rgb(var(--accent-rgb) / 0.50)',
                      }}
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    />
                  )}
                  {!on && (
                    <span
                      className="absolute inset-0 rounded-lg -z-10 border border-[--border]"
                      style={{ background: 'var(--card)' }}
                    />
                  )}
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="relative min-w-[240px] md:w-80">
            <input
              type="text"
              placeholder="Search topics (RAG, LangGraph, Evals)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 pl-10 text-[13.5px] font-mono rounded-lg outline-none transition-all duration-200"
              style={{
                background: 'var(--card)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }}
            />
            <svg
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[--text-dim]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.35-4.35" />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-[--text-dim] hover:text-[--text]"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </MotionReveal3D>

        {filteredBlogs.length > 0 ? (
          <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredBlogs.slice(0, 6).map((blog, idx) => (
                <BlogCard key={blog.slug} blog={blog} index={idx} priority={idx < 2} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-16 glass-card p-8">
            <p className="text-[16px] text-[--text-muted] mb-3">
              No playbooks match &quot;{searchQuery}&quot;.
            </p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery('') }}
              className="btn btn-ghost text-xs"
            >
              Reset Filters
            </button>
          </div>
        )}

        <MotionReveal3D className="text-center mt-12 flex flex-col sm:flex-row items-center justify-center gap-4" delay={0.08}>
          <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Link href="/blog" className="btn btn-primary text-[13.5px]">
              Explore All {blogs.length} Playbooks →
            </Link>
          </motion.div>
          <motion.a
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            href={db.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost text-[13px] font-mono"
          >
            Review AI System Code on GitHub ↗
          </motion.a>
        </MotionReveal3D>
      </div>
    </section>
  )
}
