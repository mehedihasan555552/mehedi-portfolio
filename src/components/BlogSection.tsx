'use client'
import { useState, useMemo, memo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { BLOG_CATEGORIES, type BlogPost } from '@/data/blogs'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeImageSrc } from '@/lib/sanitize'
import { ATELIER_EASE } from './Spatial3D'
import SectionHeader from './SectionHeader'

const BLOG_COLORS: Record<string, { color: string; gradient: string }> = {
  'Multi-Agent Systems':   { color: '#818cf8', gradient: 'linear-gradient(90deg, #6366f1, #a855f7)' },
  'Advanced RAG':          { color: '#22d3ee', gradient: 'linear-gradient(90deg, #06b6d4, #38bdf8)' },
  'Tool Calling & Agents': { color: '#c084fc', gradient: 'linear-gradient(90deg, #a855f7, #f472b6)' },
  'LLM Architecture':      { color: '#60a5fa', gradient: 'linear-gradient(90deg, #3b82f6, #22d3ee)' },
  'AI Evals & Testing':    { color: '#34d399', gradient: 'linear-gradient(90deg, #10b981, #2dd4bf)' },
  'Guardrails & Security': { color: '#f472b6', gradient: 'linear-gradient(90deg, #ec4899, #fb7185)' },
  'Observability & MLOps': { color: '#fbbf24', gradient: 'linear-gradient(90deg, #f59e0b, #fb923c)' },
  'Scalable Backends':     { color: '#38bdf8', gradient: 'linear-gradient(90deg, #0284c7, #6366f1)' },
}

const ClockIcon = () => (
  <svg className="w-3.5 h-3.5 inline-block mr-1 opacity-75" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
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
  const theme = BLOG_COLORS[blog.category] || BLOG_COLORS['Multi-Agent Systems']

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.045, 0.22), ease: ATELIER_EASE }}
      className="h-full"
    >
      <div className="bento-card group h-full">
        <div className="bento-card-inner flex flex-col h-full relative overflow-hidden">
          <span
            className="absolute top-0 inset-x-0 h-[2.5px] z-20"
            style={{ background: theme.gradient }}
            aria-hidden="true"
          />

          <Link
            href={`/blog/${blog.slug}`}
            className="absolute inset-0 z-10 focus-visible:outline-none"
            aria-label={`Read ${blog.title}`}
          />

          <div className="relative h-44 overflow-hidden flex-shrink-0 pointer-events-none">
            <Image
              src={safeImageSrc(blog.image, 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=85&auto=format')}
              alt={blog.imageAlt || blog.title}
              fill
              priority={priority}
              loading={priority ? undefined : 'lazy'}
              unoptimized={!blog.image?.includes('images.unsplash.com')}
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width:768px) 100vw, (max-width:1536px) 50vw, 33vw"
            />
            <span
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(9, 11, 24, 0.90), rgba(9, 11, 24, 0.22) 55%, transparent)' }}
              aria-hidden="true"
            />

            <span
              className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider backdrop-blur-md"
              style={{
                background: 'rgba(10, 12, 28, 0.85)',
                border: `1px solid ${theme.color}`,
                color: theme.color,
              }}
            >
              {blog.category}
            </span>

            <span className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/85">
              <span>{blog.publishedAt}</span>
              <span className="flex items-center">
                <ClockIcon />
                {blog.readingTime}
              </span>
            </span>
          </div>

          <div className="p-5 flex flex-col flex-1 relative z-10 pointer-events-none">
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {blog.tags.slice(0, 3).map(tag => (
                <span key={tag} className="skill-pill text-[11px] px-2 py-0.5">
                  #{tag}
                </span>
              ))}
            </div>

            <h3 className="text-[17.5px] font-bold leading-snug tracking-[-0.015em] text-[--text] group-hover:text-[--brand] transition-colors line-clamp-2 mb-2">
              {blog.title}
            </h3>

            <p className="text-[13.5px] leading-relaxed text-[--text-muted] line-clamp-2 mb-4">
              {blog.excerpt}
            </p>

            {blog.metrics && blog.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {blog.metrics.slice(0, 2).map(m => (
                  <div
                    key={m.label}
                    className="py-1.5 px-2 text-center rounded-xl border border-[--hairline]"
                    style={{
                      background: `linear-gradient(155deg, color-mix(in srgb, ${theme.color} 10%, var(--card)), color-mix(in srgb, var(--card) 55%, transparent))`,
                    }}
                  >
                    <div className="text-[14px] font-mono font-extrabold" style={{ color: theme.color }}>
                      {m.value}
                    </div>
                    <div className="text-[10px] text-[--text-dim] truncate font-mono uppercase tracking-wider">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3.5 mt-auto border-t border-[--hairline] flex items-center justify-between">
              <span className="text-[13px] font-bold flex items-center gap-1.5" style={{ color: theme.color }}>
                Read Playbook
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </span>
              <span className="text-[11px] font-mono text-[--text-dim]">
                {blog.keyTakeaways?.length || 0} takeaways
              </span>
            </div>
          </div>
        </div>
      </div>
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
        <div className="section-band">
          <div className="bento-rail">
            <SectionHeader
              index="06"
              title="Engineering"
              emphasis="Writing"
              standfirst="Technical playbooks covering Multi-Agent Systems, Hybrid RAG, Safe Tool Calling, Guardrails, and LLM Evaluation Frameworks."
            />

            <div className="space-y-4 min-w-0">
              {/* Filter + Search Strip */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none"
                  role="tablist"
                  aria-label="Filter blog posts by category"
                >
                  {BLOG_CATEGORIES.slice(0, 6).map(cat => {
                    const on = selectedCategory === cat
                    return (
                      <motion.button
                        key={cat}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        role="tab"
                        aria-selected={on}
                        onClick={() => setSelectedCategory(cat)}
                        className="relative isolate px-4 py-1.5 text-[12.5px] font-semibold rounded-full whitespace-nowrap transition-colors duration-200 cursor-pointer"
                        style={{ color: on ? 'var(--pill-active-fg)' : 'var(--text-muted)' }}
                      >
                        {on && (
                          <motion.span
                            layoutId="home-blog-filter-pill"
                            className="absolute inset-0 rounded-full z-0"
                            style={{
                              background: 'var(--pill-active-bg)',
                              boxShadow: 'var(--pill-active-sh)',
                            }}
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          />
                        )}
                        {!on && (
                          <span
                            className="absolute inset-0 rounded-full z-0 border border-[--hairline]"
                            style={{ background: 'var(--bento-bg-solid)' }}
                          />
                        )}
                        <span className="relative z-10">{cat}</span>
                      </motion.button>
                    )
                  })}
                </div>

                <div className="relative min-w-[230px] md:w-72">
                  <input
                    type="text"
                    placeholder="Search topics (RAG, LangGraph, Evals)..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 pl-9 text-[13px] rounded-full outline-none transition-all duration-200"
                    style={{
                      background: 'var(--bento-bg-solid)',
                      border: '1px solid var(--hairline-strong)',
                      color: 'var(--text)',
                    }}
                  />
                  <svg
                    className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[--brand]"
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[--text-dim] hover:text-[--text]"
                      aria-label="Clear search"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {filteredBlogs.length > 0 ? (
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredBlogs.slice(0, 6).map((blog, idx) => (
                      <BlogCard key={blog.slug} blog={blog} index={idx} priority={idx < 2} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="bento-card">
                  <div className="bento-card-inner text-center py-14 p-8">
                    <p className="text-[15px] text-[--text-muted] mb-3">
                      No playbooks match &quot;{searchQuery}&quot;.
                    </p>
                    <button
                      onClick={() => { setSelectedCategory('All'); setSearchQuery('') }}
                      className="btn btn-ghost text-xs"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link href="/blog" className="btn btn-primary text-xs py-2.5 px-6">
                    Explore All {blogs.length} Playbooks →
                  </Link>
                </motion.div>
                <a
                  href={db.profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono font-semibold text-[--text-muted] hover:text-[--brand] transition-colors"
                >
                  Review AI System Code on GitHub ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
