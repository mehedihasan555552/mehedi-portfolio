'use client'
import { useState, useEffect, useCallback, useMemo, memo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useScroll, useSpring } from 'framer-motion'
import type { BlogPost } from '@/data/blogs'
import { usePortfolioData } from '@/context/PortfolioDataContext'
import { safeHref, safeImageSrc } from '@/lib/sanitize'
import { SpatialCard3D, MotionReveal3D } from '@/components/Spatial3D'
import me from '@/../images/professional-mehedi.png'

/* ─── Copy Button for Code Blocks ─── */
function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }, [code])

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? 'Code copied to clipboard' : 'Copy code to clipboard'}
      className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-md transition-colors duration-200 cursor-pointer"
      style={{
        background: copied ? 'rgba(52, 211, 153, 0.16)' : 'rgba(15, 23, 42, 0.7)',
        color: copied ? '#34d399' : '#94a3b8',
        border: `1px solid ${copied ? 'rgba(52, 211, 153, 0.4)' : 'rgba(148, 163, 184, 0.2)'}`,
      }}
    >
      {copied ? 'Copied ✓' : 'Copy Code'}
    </button>
  )
}

/* ─── Share Button Component ─── */
function ShareControls({ title, slug }: { title: string; slug: string }) {
  const [copiedLink, setCopiedLink] = useState(false)

  const canonicalUrl = `https://mehediswpu.vercel.app/blog/${slug}`

  const copyLink = async () => {
    try {
      const shareUrl = typeof window !== 'undefined' ? window.location.href : canonicalUrl
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2200)
    } catch {}
  }

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(canonicalUrl)}`
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={copyLink}
        className="btn btn-ghost text-xs py-1.5 px-3"
        title="Copy article link"
      >
        {copiedLink ? 'Link Copied ✓' : 'Share Link 🔗'}
      </button>

      <a
        href={twitterUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 rounded-md glass-card grid place-items-center text-xs text-[--text-muted] hover:text-[--accent]"
        aria-label="Share on X / Twitter"
      >
        𝕏
      </a>

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 rounded-md glass-card grid place-items-center text-xs text-[--text-muted] hover:text-[--accent]"
        aria-label="Share on LinkedIn"
      >
        in
      </a>
    </div>
  )
}

/* ─── Markdown Content Parser Component ─── */
function MarkdownRenderer({ content }: { content: string }) {
  // Parse markdown content into structured blocks
  const blocks = useMemo(() => {
    const rawLines = content.trim().split('\n')
    const result: Array<
      | { type: 'h2'; text: string; id: string }
      | { type: 'h3'; text: string; id: string }
      | { type: 'p'; text: string }
      | { type: 'list'; items: string[] }
      | { type: 'olist'; items: string[] }
      | { type: 'table'; headers: string[]; rows: string[][] }
      | { type: 'code'; lang: string; code: string }
      | { type: 'quote'; text: string }
      | { type: 'hr' }
    > = []

    let i = 0
    while (i < rawLines.length) {
      const line = rawLines[i]

      // Code block
      if (line.trim().startsWith('```')) {
        const lang = line.trim().replace(/^```/, '') || 'text'
        const codeLines: string[] = []
        i++
        while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
          codeLines.push(rawLines[i])
          i++
        }
        result.push({ type: 'code', lang, code: codeLines.join('\n') })
        i++
        continue
      }

      // H2
      if (line.startsWith('## ')) {
        const text = line.replace('## ', '').trim()
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        result.push({ type: 'h2', text, id })
        i++
        continue
      }

      // H3
      if (line.startsWith('### ')) {
        const text = line.replace('### ', '').trim()
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        result.push({ type: 'h3', text, id })
        i++
        continue
      }

      // Horizontal rule
      if (line.trim() === '---') {
        result.push({ type: 'hr' })
        i++
        continue
      }

      // Unordered list item
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const items: string[] = []
        while (i < rawLines.length && (rawLines[i].trim().startsWith('- ') || rawLines[i].trim().startsWith('* '))) {
          items.push(rawLines[i].trim().replace(/^[-*]\s+/, ''))
          i++
        }
        result.push({ type: 'list', items })
        continue
      }

      // Ordered list item (1. , 2. , ...)
      if (/^\d+\.\s+/.test(line.trim())) {
        const items: string[] = []
        while (i < rawLines.length && /^\d+\.\s+/.test(rawLines[i].trim())) {
          items.push(rawLines[i].trim().replace(/^\d+\.\s+/, ''))
          i++
        }
        result.push({ type: 'olist', items })
        continue
      }

      // Markdown pipe table
      if (
        line.trim().startsWith('|') &&
        i + 1 < rawLines.length &&
        /^\|[\s:|-]+\|?$/.test(rawLines[i + 1].trim())
      ) {
        const parseRow = (r: string) =>
          r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
        const headers = parseRow(line)
        i += 2 // skip header + separator line
        const rows: string[][] = []
        while (i < rawLines.length && rawLines[i].trim().startsWith('|')) {
          rows.push(parseRow(rawLines[i]))
          i++
        }
        result.push({ type: 'table', headers, rows })
        continue
      }

      // Blockquote
      if (line.trim().startsWith('> ')) {
        result.push({ type: 'quote', text: line.trim().replace(/^>\s+/, '') })
        i++
        continue
      }

      // Paragraph (accumulate non-empty lines)
      if (line.trim().length > 0) {
        const paraLines: string[] = [line]
        i++
        while (
          i < rawLines.length &&
          rawLines[i].trim().length > 0 &&
          !rawLines[i].startsWith('#') &&
          !rawLines[i].startsWith('```') &&
          !rawLines[i].startsWith('---') &&
          !rawLines[i].trim().startsWith('- ') &&
          !rawLines[i].trim().startsWith('* ') &&
          !/^\d+\.\s+/.test(rawLines[i].trim()) &&
          !rawLines[i].trim().startsWith('|') &&
          !rawLines[i].trim().startsWith('> ')
        ) {
          paraLines.push(rawLines[i])
          i++
        }
        result.push({ type: 'p', text: paraLines.join(' ') })
        continue
      }

      i++
    }

    return result
  }, [content])

  return (
    <div className="space-y-7 text-[17px] sm:text-[18px] font-medium leading-[1.8] text-[--text-muted]">
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={idx}
              id={block.id}
              className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-[--text] mt-12 mb-4 scroll-mt-28 flex items-center gap-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="w-1.5 h-6 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} aria-hidden="true" />
              {block.text}
            </h2>
          )
        }

        if (block.type === 'h3') {
          return (
            <h3
              key={idx}
              id={block.id}
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-[--text] mt-9 mb-3.5 scroll-mt-28"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {block.text}
            </h3>
          )
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={idx}
              className="my-8 border-0 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, var(--border), transparent)' }}
            />
          )
        }

        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-3 my-5 pl-2 text-[16.5px] sm:text-[17.5px] font-medium">
              {block.items.map((item, liIdx) => (
                <li key={liIdx} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full mt-3 flex-shrink-0" style={{ background: 'var(--accent)' }} />
                  <span className="flex-1">{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          )
        }

        if (block.type === 'olist') {
          return (
            <ol key={idx} className="space-y-3 my-5 pl-1 text-[16.5px] sm:text-[17.5px] font-medium">
              {block.items.map((item, liIdx) => (
                <li key={liIdx} className="flex items-start gap-3">
                  <span
                    className="w-6 h-6 rounded-md grid place-items-center text-[11px] font-mono font-bold text-white mt-0.5 flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
                  >
                    {liIdx + 1}
                  </span>
                  <span className="flex-1">{renderInline(item)}</span>
                </li>
              ))}
            </ol>
          )
        }

        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="my-7 overflow-x-auto rounded-xl border border-[--hairline-strong]"
              style={{ background: 'var(--bento-bg)' }}
            >
              <table className="w-full text-left border-collapse text-[14.5px] sm:text-[15px]">
                <thead>
                  <tr className="border-b border-[--hairline-strong]" style={{ background: 'rgba(129, 140, 248, 0.12)' }}>
                    {block.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-4 py-3 font-mono text-[12px] font-bold uppercase tracking-wider text-[--text]"
                      >
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[--hairline]">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-[--accent-soft] transition-colors">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 ${cIdx === 0 ? 'font-semibold text-[--text]' : 'text-[--text-muted]'}`}
                        >
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="my-7 pl-6 pr-5 py-4 glass-card border-l-4"
              style={{ borderLeftColor: 'var(--accent)' }}
            >
              <p className="text-[16.5px] sm:text-[17.5px] font-medium text-[--text] leading-relaxed">
                {renderInline(block.text)}
              </p>
            </blockquote>
          )
        }

        if (block.type === 'code') {
          return (
            <div
              key={idx}
              className="my-7 rounded-xl overflow-hidden"
              style={{
                background: '#080d1a',
                border: '1px solid rgba(56, 189, 248, 0.22)',
                boxShadow: 'var(--sh-2)',
              }}
            >
              {/* Header bar */}
              <div
                className="flex items-center justify-between px-4 py-2.5 text-xs font-mono border-b"
                style={{ background: '#0c1326', borderColor: 'rgba(148, 163, 184, 0.14)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#fb7185' }} />
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#fbbf24' }} />
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#34d399' }} />
                  <span className="ml-2 uppercase tracking-wider text-[11px] font-semibold" style={{ color: '#94a3b8' }}>
                    {block.lang}
                  </span>
                </div>
                <CopyButton code={block.code} />
              </div>

              {/* Code block */}
              <div
                className="p-4 sm:p-5 overflow-x-auto text-[13px] sm:text-[14px] font-mono leading-relaxed"
                style={{ background: '#080d1a' }}
              >
                <pre style={{ margin: 0 }}>
                  <code style={{ color: '#e2e8f0' }}>{block.code}</code>
                </pre>
              </div>
            </div>
          )
        }

        // Paragraph
        return (
          <p
            key={idx}
            className="text-[16.5px] sm:text-[17.5px] leading-[1.8] text-[--text-muted]"
          >
            {renderInline(block.text)}
          </p>
        )
      })}
    </div>
  )
}

/* Safely render inline markdown (images, links, bold, italic, inline code) as React nodes without dangerouslySetInnerHTML */
const INLINE_TOKEN_RE = /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(INLINE_TOKEN_RE)
  return parts.map((part, idx) => {
    if (!part) return null

    if (part.startsWith('![')) {
      const m = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
      if (m) {
        const src = safeImageSrc(m[2], '')
        if (!src) return part
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={idx}
            src={src}
            alt={m[1]}
            className="my-5 rounded-xl border border-[var(--border)] max-h-[460px] w-auto object-cover shadow-md"
          />
        )
      }
    }

    if (part.startsWith('[')) {
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (m) {
        const href = safeHref(m[2], { allowHash: true })
        if (href === '#') {
          return <span key={idx}>{m[1]}</span>
        }
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline underline-offset-4 font-semibold"
          >
            {m[1]}
          </a>
        )
      }
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[--text]">
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[--text]">
          {part.slice(1, -1)}
        </em>
      )
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-2 py-0.5 rounded text-[13.5px] font-mono bg-[var(--bg-2)] text-[var(--accent)] border border-[var(--border)]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    return part
  })
}

/* ─── Main Client Component ─── */
export default memo(function BlogPostClient({
  slug,
  initialBlog,
  initialRelated,
}: {
  slug: string
  initialBlog: BlogPost | null
  initialRelated: BlogPost[]
}) {
  const { db } = usePortfolioData()
  const blog = useMemo(
    () => db.blogs.find(b => b.slug === slug) || initialBlog || db.blogs[0],
    [db.blogs, slug, initialBlog]
  )
  const related = useMemo(
    () => db.blogs.filter(b => b.slug !== blog?.slug).slice(0, 3) || initialRelated,
    [db.blogs, blog?.slug, initialRelated]
  )
  const [activeSection, setActiveSection] = useState<string>('')
  const { scrollYProgress } = useScroll()
  const readingScaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 30, restDelta: 0.001 })

  // Track active TOC item on scroll
  useEffect(() => {
    const handleScroll = () => {
      const headings = blog.tableOfContents.map(h => document.getElementById(h.id)).filter(Boolean) as HTMLElement[]
      for (let i = headings.length - 1; i >= 0; i--) {
        const el = headings[i]
        if (el.getBoundingClientRect().top <= 140) {
          setActiveSection(el.id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [blog.tableOfContents])

  return (
    <>
      {/* ── Reading Progress Bar ── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none origin-left"
        style={{
          background: 'linear-gradient(90deg, var(--accent-deep), var(--accent) 70%, var(--signal))',
          scaleX: readingScaleX,
          boxShadow: '0 0 10px rgb(var(--accent-rgb) / 0.65)',
        }}
        aria-hidden="true"
      />

      {/* ── Hero Section ── */}
      <header className="relative w-full pt-6 pb-12 overflow-hidden border-b border-[--border]">
        <div className="container-x">
          {/* Breadcrumb navigation */}
          <nav aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs font-mono font-bold text-[--text-dim] mb-6">
            <Link href="/" className="hover:text-[--text] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[--text] transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-[--accent] truncate max-w-[260px] sm:max-w-md">{blog.category}</span>
          </nav>

          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span
                  className="px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider"
                  style={{
                    borderRadius: 'var(--r-sm)',
                    background: 'var(--accent-soft)',
                    border: '1px solid var(--accent-line)',
                    color: 'var(--accent)',
                  }}
                >
                  {blog.category}
                </span>
                <span className="text-xs font-mono font-medium text-[--text-dim]">
                  Published {blog.publishedAt}
                </span>
                <span className="text-xs font-mono text-[--text-dim]">•</span>
                <span className="text-xs font-mono font-medium text-[--text-dim]">
                  {blog.readingTime}
                </span>
              </div>

              <h1
                className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.08] mb-4 text-[--text]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {blog.title}
              </h1>

              <p
                className="editorial-serif text-xl sm:text-2xl text-[--text-muted] leading-relaxed mb-6"
              >
                {blog.tagline}
              </p>

              {/* Author & Share row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[--border]">
                <div className="flex items-center gap-3">
                  <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[--accent-line]">
                    <Image
                      src={me}
                      alt="Md Mehedi Hasan"
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[--text]">Md Mehedi Hasan</div>
                    <div className="text-[11.5px] font-mono font-medium text-[--text-dim]">
                      Senior AI/LLM Engineer · 5+ Yrs Exp
                    </div>
                  </div>
                </div>

                <ShareControls title={blog.title} slug={blog.slug} />
              </div>
            </div>

            {/* Hero image preview */}
            <SpatialCard3D
              intensity={6}
              lift={-4}
              className="lg:col-span-4 relative h-64 sm:h-72 rounded-xl overflow-hidden glass-card border border-[--border] atelier-reticle"
            >
              <Image
                src={safeImageSrc(blog.image)}
                alt={blog.imageAlt}
                fill
                priority
                quality={85}
                className="object-cover"
                sizes="(max-width:1024px) 100vw, 33vw"
              />
              <span
                className="absolute inset-0 bg-gradient-to-t from-[--bg]/80 via-transparent to-transparent"
                aria-hidden="true"
              />
            </SpatialCard3D>
          </div>
        </div>
      </header>

      {/* ── Main Layout: Sidebar + Content ── */}
      <div className="container-x py-14">
        <div className="grid lg:grid-cols-12 gap-10 xl:gap-14 items-start">

          {/* ══ Sticky Sidebar (TOC + Scorecard) ══ */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6 order-2 lg:order-1">
            {/* Executive Key Takeaways */}
            <SpatialCard3D reveal intensity={5} lift={-3} className="glass-card p-5 sm:p-6 rounded-lg border border-[--border]">
              <h3 className="text-[12.5px] font-mono font-bold uppercase tracking-wider text-[--accent] mb-3.5 flex items-center gap-2 relative z-10">
                <span className="w-1.5 h-3.5 rounded-full bg-[--accent]" />
                Executive Takeaways
              </h3>
              <ul className="space-y-2.5 relative z-10">
                {blog.keyTakeaways.map((takeaway, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[14px] font-medium text-[--text-muted] leading-relaxed">
                    <span className="text-[--accent] font-mono font-bold mt-0.5">0{i + 1}</span>
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </SpatialCard3D>

            {/* Performance Metrics Scorecard */}
            {blog.metrics && blog.metrics.length > 0 && (
              <SpatialCard3D reveal revealDelay={0.05} intensity={5} lift={-3} className="glass-card p-5 sm:p-6 rounded-lg border border-[--border]">
                <h3 className="text-[12px] font-mono font-bold uppercase tracking-wider text-[--text-dim] mb-3.5 relative z-10">
                  Production Benchmarks
                </h3>
                <div className="grid grid-cols-2 gap-2.5 relative z-10">
                  {blog.metrics.map(metric => (
                    <div
                      key={metric.label}
                      className="p-3 text-center rounded-md"
                      style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}
                    >
                      <div className="text-[22px] font-mono font-bold" style={{ color: 'var(--accent)' }}>
                        {metric.value}
                      </div>
                      <div className="text-[10.5px] text-[--text-dim] uppercase tracking-wider font-mono font-bold mt-0.5">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              </SpatialCard3D>
            )}

            {/* Table of Contents */}
            {blog.tableOfContents.length > 0 && (
              <nav aria-label="Table of contents" className="glass-card p-5 rounded-lg border border-[--border]">
                <h3 className="text-[12px] font-mono font-bold uppercase tracking-wider text-[--text-dim] mb-3">
                  Table of Contents
                </h3>
                <ul className="space-y-2 text-[13.5px] font-mono font-semibold">
                  {blog.tableOfContents.map(toc => {
                    const isActive = activeSection === toc.id
                    return (
                      <li key={toc.id}>
                        <a
                          href={`#${toc.id}`}
                          className="block py-1.5 px-2 rounded transition-colors duration-150"
                          style={{
                            color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                            background: isActive ? 'var(--accent-soft)' : 'transparent',
                            borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                          }}
                        >
                          {toc.title}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            )}

            {/* Author Profile Card */}
            <SpatialCard3D reveal revealDelay={0.1} intensity={5} lift={-3} className="glass-card p-6 rounded-lg border border-[--border] text-center">
              <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden mb-3 border-2 border-[--accent] z-10">
                <Image src={me} alt="Mehedi Hasan" fill className="object-cover" sizes="64px" />
              </div>
              <div className="font-extrabold text-[16px] text-[--text] relative z-10">Md Mehedi Hasan</div>
              <div className="text-[12.5px] font-mono font-bold text-[--accent] mt-0.5 relative z-10">Sr. AI/LLM Engineer</div>
              <p className="text-[13.5px] font-medium text-[--text-muted] mt-2 leading-relaxed relative z-10">
                Specialized in multi-agent systems, RAG pipelines, agent orchestration, and scalable Python backends.
              </p>
              <div className="mt-4 flex justify-center gap-2 relative z-10">
                <a
                  href="https://www.linkedin.com/in/mehedihasan555552/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost text-xs font-bold py-1.5 px-3"
                >
                  LinkedIn
                </a>
                <a
                  href="/#contact"
                  className="btn btn-primary text-xs font-bold py-1.5 px-3"
                >
                  Hire Me
                </a>
              </div>
            </SpatialCard3D>
          </aside>

          {/* ══ Main Column (Article Content) ══ */}
          <main className="lg:col-span-8 order-1 lg:order-2">
            <MarkdownRenderer content={blog.content} />

            {/* Tags row */}
            <div className="mt-12 pt-6 border-t border-[--border] flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-mono font-bold text-[--text-dim]">Tags:</span>
              {blog.tags.map(t => (
                <span
                  key={t}
                  className="px-3 py-1 text-[12px] font-mono font-semibold rounded"
                  style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                  #{t}
                </span>
              ))}
            </div>

            {/* Back to Blog CTA */}
            <div className="mt-8 p-6 glass-card rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-extrabold text-[17px] text-[--text]">Enjoyed this engineering playbook?</h4>
                <p className="text-[14px] font-semibold text-[--text-muted] mt-0.5">Explore more deep-dive guides on production AI architecture.</p>
              </div>
              <Link href="/blog" className="btn btn-primary text-[13.5px] font-bold">
                View All {db.blogs.length} Playbooks →
              </Link>
            </div>
          </main>
        </div>

        {/* ── Related Articles ── */}
        {related.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[--border]" aria-labelledby="related-heading">
            <div className="flex items-center justify-between mb-8">
              <h2
                id="related-heading"
                className="text-2xl font-extrabold tracking-[-0.015em]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Related <span style={{ color: 'var(--accent)' }}>Articles</span>
              </h2>
              <Link href="/blog" className="text-xs font-mono font-bold text-[--accent] hover:underline">
                View All →
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {related.map((rel, idx) => (
                <MotionReveal3D key={rel.slug} delay={idx * 0.06} className="h-full">
                  <SpatialCard3D intensity={5} lift={-4} className="h-full">
                    <Link
                      href={`/blog/${rel.slug}`}
                      prefetch
                      className="group glass-card rounded-lg overflow-hidden flex flex-col h-full"
                    >
                      <div className="relative h-40 overflow-hidden">
                        <Image
                          src={safeImageSrc(rel.image)}
                          alt={rel.imageAlt}
                          fill
                          loading="lazy"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          sizes="(max-width:768px) 100vw, 33vw"
                        />
                        <span className="absolute bottom-2 left-2 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-black/70 text-white">
                          {rel.category}
                        </span>
                      </div>
                      <div className="p-4 sm:p-5 flex flex-col flex-1 relative z-10">
                        <h3
                          className="font-bold text-[16px] leading-snug group-hover:text-[--accent] transition-colors line-clamp-2 mb-2"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {rel.title}
                        </h3>
                        <p className="text-[13.5px] sm:text-[14px] font-medium text-[--text-muted] line-clamp-2 mt-auto">
                          {rel.excerpt}
                        </p>
                      </div>
                    </Link>
                  </SpatialCard3D>
                </MotionReveal3D>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
})
