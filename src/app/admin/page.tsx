'use client'
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import StorageHelp, { StorageNotice } from '@/components/StorageHelp'
import { type Change, usePortfolioData } from '@/context/PortfolioDataContext'
import { useTheme } from '@/hooks/useTheme'
import RichTextEditor from '@/components/RichTextEditor'
import type { BlogPost, TableOfContentItem } from '@/data/blogs'
import type {
  ProjectItem,
  ExperienceItem,
  EducationItem,
  CertificationItem,
} from '@/data/defaultDb'
import { hasPrototypePollutionKey, validatePortfolioDb } from '@/lib/sanitize'
import {
  addTestVisitor,
  cityOf,
  coordinatesOf,
  type DeviceFilter,
  downloadVisitorsCsv,
  filterVisitors,
  flagOf,
  isTestVisitor,
  summariseVisitors,
  type VisitorRecord,
} from '@/lib/visitors'

/** Reloads on navigation, so the admin stylesheet never carries over to the public pages. */
const Link = (props: React.ComponentProps<'a'>) => <a {...props} />

type AdminTab =
  | 'overview'
  | 'blogs'
  | 'projects'
  | 'visitors'
  | 'media'
  | 'profile'
  | 'experience'
  | 'education'
  | 'skills'
  | 'database'

interface UploadedImageItem {
  name: string
  url: string
  size: number
  updatedAt: string
}

/** The list minus one entry, found by its contents, because positions can change between loading and saving. */
function without<T>(list: T[], item: T): T[] {
  const index = list.findIndex(x => JSON.stringify(x) === JSON.stringify(item))
  return index < 0 ? list : list.filter((_, i) => i !== index)
}

export default function AdminDashboardPage() {
  const { db, isLoaded, storage, load, updateDb, resetToDefaults } = usePortfolioData()
  const { theme, toggle } = useTheme()

  // Authentication state (server-backed HttpOnly cookie session)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const [authConfigured, setAuthConfigured] = useState(true)
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  // Image upload state
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [mediaImages, setMediaImages] = useState<UploadedImageItem[]>([])
  const [loadingMedia, setLoadingMedia] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)

  // Visitors telemetry state
  const [visitors, setVisitors] = useState<VisitorRecord[]>([])
  const [loadingVisitors, setLoadingVisitors] = useState(false)
  const [visitorSearch, setVisitorSearch] = useState('')
  const [visitorDeviceFilter, setVisitorDeviceFilter] = useState<DeviceFilter>('All')

  // Blog editor state
  const [editingBlogSlug, setEditingBlogSlug] = useState<string | null>(null)
  const [blogForm, setBlogForm] = useState<{
    slug: string
    title: string
    tagline: string
    excerpt: string
    category: BlogPost['category']
    publishedAt: string
    readingTime: string
    image: string
    imageAlt: string
    featured: boolean
    tagsText: string
    takeawaysText: string
    metricsText: string
    content: string
  }>({
    slug: '',
    title: '',
    tagline: '',
    excerpt: '',
    category: 'Multi-Agent Systems',
    publishedAt: 'Oct 2026',
    readingTime: '8 min read',
    image: '/images/professional-mehedi.png',
    imageAlt: 'Engineering architecture cover',
    featured: true,
    tagsText: 'Multi-Agent, LangGraph, Python, Production AI',
    takeawaysText:
      'Supervisor-worker topologies isolate context window pollution\nStrict Pydantic schemas prevent malformed tool invocations\nHybrid RRF retrieval boosts recall across technical corpora',
    metricsText: 'Success Rate: 94.8%\nP95 Latency: 1.8s\nToken Savings: -42%',
    content: `## 1. Architectural Problem Statement\n\nModern enterprise LLM systems require deterministic state transitions, strict schema validation, and observable execution traces.\n\n### Core Implementation Blueprint\n\n\`\`\`python\nfrom langgraph.graph import StateGraph, END\nfrom pydantic import BaseModel\n\nclass AgentState(BaseModel):\n    query: str\n    verified: bool = False\n\`\`\`\n\n- **Deterministic Routing**: Isolate specialized sub-agents behind typed state handoffs.\n- **Automated Guardrails**: Validate every tool call before execution.`,
  })
  const [showBlogModal, setShowBlogModal] = useState(false)

  // Project editor state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [showProjectModal, setShowProjectModal] = useState(false)
  const [projectForm, setProjectForm] = useState<{
    id: string
    title: string
    tagline: string
    category: string
    year: string
    description: string
    longDescription: string
    techText: string
    image: string
    galleryText: string
    github: string
    live: string
    featured: boolean
    statsText: string
    highlightsText: string
  }>({
    id: '',
    title: '',
    tagline: '',
    category: 'AI / LLM',
    year: '2026',
    description: '',
    longDescription: '',
    techText: 'Python, LangGraph, FastAPI, Qdrant, OpenAI, Docker',
    image: '/images/professional-mehedi.png',
    galleryText: '/images/professional-mehedi.png',
    github: 'https://github.com/mehedihasan555552',
    live: 'https://mehediswpu.vercel.app',
    featured: true,
    statsText: 'Accuracy: 96.4%\nLatency: <1.2s\nThroughput: 2.5k req/m',
    highlightsText:
      'Designed multi-agent orchestration layer with LangGraph\nImplemented hybrid dense + sparse BM25 vector retrieval\nBuilt real-time token streaming and OpenTelemetry tracing',
  })

  // Profile form state
  const [profileForm, setProfileForm] = useState(db.profile)
  const [rolesText, setRolesText] = useState(db.profile.roles.join('\n'))
  const [taglinesText, setTaglinesText] = useState(db.profile.navTaglines.join('\n'))
  const [statsText, setStatsText] = useState(
    db.profile.stats.map(s => `${s.label}: ${s.value}`).join('\n')
  )

  // Experience form state
  const [editingExpId, setEditingExpId] = useState<number | null>(null)
  const [showExpModal, setShowExpModal] = useState(false)
  const [expForm, setExpForm] = useState<{
    period: string
    role: string
    company: string
    type: string
    description: string
    highlightsText: string
    stackText: string
    tone: string
    companyUrl: string
  }>({
    period: '2026 – Present',
    role: 'Senior AI/LLM Engineer',
    company: '',
    type: 'Full-time',
    description: '',
    highlightsText: '',
    stackText: 'Python, LangGraph, FastAPI, RAG, Docker',
    tone: 'var(--accent)',
    companyUrl: '',
  })

  // Education & Certification form state
  const [eduForm, setEduForm] = useState<EducationItem>({
    period: '2018 – 2022',
    degree: 'Bachelor of Science (B.Sc.)',
    field: 'Computer Science & Engineering',
    institution: '',
    desc: '',
    tone: 'var(--accent)',
  })
  const [certForm, setCertForm] = useState<CertificationItem>({
    name: '',
    issuer: '',
    year: '2026',
  })

  // Skills form state
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillLevel, setNewSkillLevel] = useState(92)
  const [newCatTitle, setNewCatTitle] = useState('')
  const [newCatSkills, setNewCatSkills] = useState('')

  // Fill the profile form when the saved profile changes. Compared by content, so saving something
  // else never throws away what is being typed here.
  const savedProfile = JSON.stringify(db.profile)
  useEffect(() => {
    const profile: typeof db.profile = JSON.parse(savedProfile)
    setProfileForm(profile)
    setRolesText(profile.roles.join('\n'))
    setTaglinesText(profile.navTaglines.join('\n'))
    setStatsText(profile.stats.map(s => `${s.label}: ${s.value}`).join('\n'))
  }, [savedProfile])

  // Verify active server session cookie on mount
  useEffect(() => {
    let active = true
    fetch('/api/auth', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (!active) return
        setAuthConfigured(data?.configured !== false)
        if (data?.authenticated) {
          setIsAuthenticated(true)
          setAdminEmail(String(data.email || ''))
        } else {
          setIsAuthenticated(false)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthChecking(false)
      })
    return () => {
      active = false
    }
  }, [])

  const notify = (type: 'success' | 'error' | 'info', text: string, stays = type === 'error') => {
    setStatusBanner({ type, text })
    if (stays) return
    setTimeout(() => {
      setStatusBanner(prev => (prev?.text === text ? null : prev))
    }, 5500)
  }

  const isSaving = useRef(false)

  /** Every edit is saved through here, so the message always matches what really happened. */
  const save = async (change: Change, done: string): Promise<boolean> => {
    if (isSaving.current) {
      notify('info', 'Still saving the last change. Try this one again in a moment.')
      return false
    }
    isSaving.current = true
    notify('info', 'Saving…', true)
    const res = await updateDb(change)
    isSaving.current = false
    if (!res.ok) {
      notify('error', res.error || 'Nothing was saved. Try again.')
      if (res.status === 401) setIsAuthenticated(false)
      return false
    }
    const note =
      res.kind === 'github'
        ? ' The site updates once Vercel has rebuilt it.'
        : res.kind === 'temporary'
        ? ' This save will not last: see Storage & Backup.'
        : ''
    notify('success', done + note)
    return true
  }

  // Images the site can use
  const fetchMediaLibrary = useCallback(async () => {
    setLoadingMedia(true)
    try {
      const res = await fetch('/api/upload', { cache: 'no-store' })
      if (res.status === 401) {
        setIsAuthenticated(false)
        return
      }
      const data = await res.json()
      if (data?.ok && Array.isArray(data.images)) {
        setMediaImages(data.images)
      }
    } catch {
      // ignore
    } finally {
      setLoadingMedia(false)
    }
  }, [])

  // Fetch unique visitors telemetry
  const fetchVisitors = useCallback(async () => {
    setLoadingVisitors(true)
    try {
      const res = await fetch('/api/visitors', { cache: 'no-store' })
      if (res.status === 401) {
        setIsAuthenticated(false)
        return
      }
      const data = await res.json()
      if (data?.ok && Array.isArray(data.visitors)) {
        setVisitors(data.visitors)
      }
    } catch {
      // ignore
    } finally {
      setLoadingVisitors(false)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      // Only a signed-in admin gets the newest saved copy, so this waits for the sign-in.
      load()
      fetchMediaLibrary()
      fetchVisitors()
    }
  }, [isAuthenticated, load, fetchMediaLibrary, fetchVisitors])

  const uploadImageFile = async (
    file: File,
    fieldKey: string,
    onSuccessUrl: (url: string) => void
  ) => {
    setUploadingField(fieldKey)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      if (res.status === 401) {
        setIsAuthenticated(false)
        notify('error', 'Session expired. Please sign in again.')
        return
      }
      // Vercel turns away requests over 4.5 MB before they reach the site, without a message.
      const data = await res.json().catch(() => null)
      if (data?.ok && data?.url) {
        onSuccessUrl(data.url)
        notify('success', `Uploaded ${data.fileName} (${Math.round(data.size / 1024)} KB).`)
        fetchMediaLibrary()
      } else {
        notify('error', data?.error || (res.status === 413 ? 'That image is too large to upload.' : 'Image upload failed.'))
      }
    } catch {
      notify('error', 'Failed to upload image file')
    } finally {
      setUploadingField(null)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setAuthSubmitting(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.ok && data?.authenticated) {
        setIsAuthenticated(true)
        setAdminEmail(String(data.email || emailInput.trim()))
        setPasswordInput('')
        notify('success', `Signed in to Full-Page Admin Studio (${data.email || 'Admin'}).`)
      } else {
        setAuthError(
          data?.error || 'Invalid credentials. Please check your admin email and password.'
        )
      }
    } catch {
      setAuthError('Unable to reach authentication service.')
    } finally {
      setAuthSubmitting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE' })
    } catch {}
    setIsAuthenticated(false)
    setAdminEmail('')
    setPasswordInput('')
  }

  /* ─── BLOG CRUD HANDLERS ─── */
  const openNewBlogModal = () => {
    setActiveTab('blogs')
    setEditingBlogSlug(null)
    setBlogForm({
      slug: '',
      title: '',
      tagline: '',
      excerpt: '',
      category: 'Multi-Agent Systems',
      publishedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      readingTime: '8 min read',
      image: '/images/professional-mehedi.png',
      imageAlt: 'Technical architecture cover',
      featured: true,
      tagsText: 'Multi-Agent, LangGraph, Python, Production AI',
      takeawaysText:
        'Supervisor-worker topologies isolate context window pollution\nStrict Pydantic schemas prevent malformed tool invocations\nHybrid RRF retrieval boosts recall across technical corpora',
      metricsText: 'Success Rate: 94.8%\nP95 Latency: 1.8s\nToken Savings: -42%',
      content: `## 1. Architectural Problem Statement\n\nModern enterprise LLM systems require deterministic state transitions, strict schema validation, and observable execution traces.\n\n### Core Implementation Blueprint\n\n\`\`\`python\nfrom langgraph.graph import StateGraph, END\nfrom pydantic import BaseModel\n\nclass AgentState(BaseModel):\n    query: str\n    verified: bool = False\n\`\`\`\n\n- **Deterministic Routing**: Isolate specialized sub-agents behind typed state handoffs.\n- **Automated Guardrails**: Validate every tool call before execution.`,
    })
    setShowBlogModal(true)
  }

  const openEditBlogModal = (blog: BlogPost) => {
    setActiveTab('blogs')
    setEditingBlogSlug(blog.slug)
    setBlogForm({
      slug: blog.slug,
      title: blog.title,
      tagline: blog.tagline,
      excerpt: blog.excerpt,
      category: blog.category,
      publishedAt: blog.publishedAt,
      readingTime: blog.readingTime,
      image: blog.image,
      imageAlt: blog.imageAlt,
      featured: Boolean(blog.featured),
      tagsText: blog.tags.join(', '),
      takeawaysText: blog.keyTakeaways.join('\n'),
      metricsText: (blog.metrics || []).map(m => `${m.label}: ${m.value}`).join('\n'),
      content: blog.content,
    })
    setShowBlogModal(true)
  }

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blogForm.title.trim()) {
      notify('error', 'Blog title is required.')
      return
    }

    const generatedSlug =
      blogForm.slug.trim() ||
      blogForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

    const headings: TableOfContentItem[] = Array.from(blogForm.content.matchAll(/^##\s+(.+)$/gm)).map(m => {
      const title = m[1].trim()
      const id = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      return { id, title, level: 2 }
    })

    const metrics = blogForm.metricsText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(line => {
        const idx = line.indexOf(':')
        if (idx === -1) return { label: line, value: '100%' }
        return {
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        }
      })

    const newPost: BlogPost = {
      slug: generatedSlug,
      title: blogForm.title.trim(),
      tagline: blogForm.tagline.trim() || blogForm.excerpt.trim(),
      excerpt: blogForm.excerpt.trim(),
      category: blogForm.category,
      publishedAt: blogForm.publishedAt.trim() || 'Oct 2026',
      readingTime: blogForm.readingTime.trim() || '8 min read',
      image: blogForm.image.trim() || '/images/professional-mehedi.png',
      imageAlt: blogForm.imageAlt.trim() || blogForm.title.trim(),
      featured: blogForm.featured,
      tags: blogForm.tagsText
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      keyTakeaways: blogForm.takeawaysText
        .split('\n')
        .map(t => t.trim())
        .filter(Boolean),
      metrics,
      tableOfContents:
        headings.length > 0
          ? headings
          : [{ id: 'overview', title: '1. Architectural Overview', level: 2 }],
      content: blogForm.content,
    }

    const saved = await save(prev => {
      const exists = prev.blogs.some(b => b.slug === (editingBlogSlug || generatedSlug))
      const updatedBlogs = exists
        ? prev.blogs.map(b => (b.slug === (editingBlogSlug || generatedSlug) ? newPost : b))
        : [newPost, ...prev.blogs]
      return { ...prev, blogs: updatedBlogs }
    }, `Saved the article "${newPost.title}".`)
    if (!saved) return

    setShowBlogModal(false)
    setEditingBlogSlug(null)
  }

  const handleDeleteBlog = async (slug: string, title: string) => {
    if (!window.confirm(`Delete blog post "${title}"?`)) return
    await save(
      prev => ({ ...prev, blogs: prev.blogs.filter(b => b.slug !== slug) }),
      `Deleted the article "${title}".`
    )
  }

  /* ─── PROJECT CRUD HANDLERS ─── */
  const openNewProjectModal = () => {
    setActiveTab('projects')
    setEditingProjectId(null)
    setProjectForm({
      id: '',
      title: '',
      tagline: '',
      category: 'AI / LLM',
      year: '2026',
      description: '',
      longDescription: '',
      techText: 'Python, LangGraph, FastAPI, Qdrant, OpenAI, Docker',
      image: '/images/professional-mehedi.png',
      galleryText: '/images/professional-mehedi.png',
      github: 'https://github.com/mehedihasan555552',
      live: 'https://mehediswpu.vercel.app',
      featured: true,
      statsText: 'Accuracy: 96.4%\nLatency: <1.2s\nThroughput: 2.5k req/m',
      highlightsText:
        'Designed multi-agent orchestration layer with LangGraph\nImplemented hybrid dense + sparse BM25 vector retrieval\nBuilt real-time token streaming and OpenTelemetry tracing',
    })
    setShowProjectModal(true)
  }

  const openEditProjectModal = (proj: ProjectItem) => {
    setActiveTab('projects')
    setEditingProjectId(proj.id)
    setProjectForm({
      id: proj.id,
      title: proj.title,
      tagline: proj.tagline,
      category: proj.category,
      year: proj.year,
      description: proj.description,
      longDescription: proj.longDescription,
      techText: proj.tech.join(', '),
      image: proj.image,
      galleryText: (proj.gallery || [proj.image]).join('\n'),
      github: proj.github,
      live: proj.live,
      featured: proj.featured,
      statsText: (proj.stats || []).map(s => `${s.label}: ${s.value}`).join('\n'),
      highlightsText: (proj.highlights || []).join('\n'),
    })
    setShowProjectModal(true)
  }

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectForm.title.trim()) {
      notify('error', 'Project title is required.')
      return
    }

    const genId =
      projectForm.id.trim() ||
      projectForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

    const stats = projectForm.statsText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(line => {
        const idx = line.indexOf(':')
        if (idx === -1) return { label: line, value: '100%' }
        return {
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        }
      })

    const gallery = projectForm.galleryText
      .split('\n')
      .map(u => u.trim())
      .filter(Boolean)

    const newProj: ProjectItem = {
      id: genId,
      title: projectForm.title.trim(),
      tagline: projectForm.tagline.trim() || projectForm.description.trim(),
      category: projectForm.category.trim() || 'AI / LLM',
      year: projectForm.year.trim() || '2026',
      description: projectForm.description.trim(),
      longDescription: projectForm.longDescription.trim() || projectForm.description.trim(),
      tech: projectForm.techText
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      image: projectForm.image.trim() || '/images/professional-mehedi.png',
      gallery: gallery.length > 0 ? gallery : [projectForm.image.trim()],
      github: projectForm.github.trim() || 'https://github.com/mehedihasan555552',
      live: projectForm.live.trim() || 'https://mehediswpu.vercel.app',
      featured: projectForm.featured,
      gradient: 'from-emerald-500/20 via-teal-500/10 to-cyan-500/20',
      stats,
      highlights: projectForm.highlightsText
        .split('\n')
        .map(h => h.trim())
        .filter(Boolean),
    }

    const saved = await save(prev => {
      const exists = prev.projects.some(p => p.id === (editingProjectId || genId))
      const updated = exists
        ? prev.projects.map(p => (p.id === (editingProjectId || genId) ? newProj : p))
        : [newProj, ...prev.projects]
      return { ...prev, projects: updated }
    }, `Saved the project "${newProj.title}".`)
    if (!saved) return

    setShowProjectModal(false)
    setEditingProjectId(null)
  }

  const handleDeleteProject = async (id: string, title: string) => {
    if (!window.confirm(`Delete project "${title}"?`)) return
    await save(
      prev => ({ ...prev, projects: prev.projects.filter(p => p.id !== id) }),
      `Deleted the project "${title}".`
    )
  }

  /* ─── PROFILE SAVE HANDLER ─── */
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsedStats = statsText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(line => {
        const idx = line.indexOf(':')
        if (idx === -1) return { label: line, value: '100%' }
        return {
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        }
      })

    const updatedProfile = {
      ...profileForm,
      roles: rolesText
        .split('\n')
        .map(r => r.trim())
        .filter(Boolean),
      navTaglines: taglinesText
        .split('\n')
        .map(t => t.trim())
        .filter(Boolean),
      stats: parsedStats.length > 0 ? parsedStats : db.profile.stats,
    }

    await save(prev => ({ ...prev, profile: updatedProfile }), 'Saved your profile.')
  }

  /* ─── EXPERIENCE CRUD HANDLERS ─── */
  const openNewExpModal = () => {
    setEditingExpId(null)
    setExpForm({
      period: '2026 – Present',
      role: '',
      company: '',
      type: 'Full-time',
      description: '',
      highlightsText: '',
      stackText: 'Python, LangGraph, FastAPI, RAG',
      tone: 'var(--accent)',
      companyUrl: '',
    })
    setShowExpModal(true)
  }

  const openEditExpModal = (exp: ExperienceItem) => {
    setEditingExpId(exp.id)
    setExpForm({
      period: exp.period,
      role: exp.role,
      company: exp.company,
      type: exp.type,
      description: exp.description,
      highlightsText: exp.highlights.join('\n'),
      stackText: exp.stack.join(', '),
      tone: exp.tone || 'var(--accent)',
      companyUrl: exp.companyUrl || '',
    })
    setShowExpModal(true)
  }

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!expForm.role.trim() || !expForm.company.trim()) {
      notify('error', 'Role and Company name are required.')
      return
    }

    const saved = await save(prev => {
      const nextId =
        editingExpId !== null
          ? editingExpId
          : prev.experiences.reduce((m, x) => Math.max(m, x.id), 0) + 1

      const item: ExperienceItem = {
        id: nextId,
        period: expForm.period.trim(),
        role: expForm.role.trim(),
        company: expForm.company.trim(),
        type: expForm.type.trim(),
        description: expForm.description.trim(),
        highlights: expForm.highlightsText
          .split('\n')
          .map(h => h.trim())
          .filter(Boolean),
        stack: expForm.stackText
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
        tone: expForm.tone,
        companyUrl: expForm.companyUrl.trim() || undefined,
      }

      const exists = prev.experiences.some(x => x.id === editingExpId)
      const experiences = exists
        ? prev.experiences.map(x => (x.id === editingExpId ? item : x))
        : [item, ...prev.experiences]

      return { ...prev, experiences }
    }, `Saved the role "${expForm.role.trim()}".`)
    if (!saved) return

    setShowExpModal(false)
    setEditingExpId(null)
  }

  const handleDeleteExperience = async (id: number, role: string) => {
    if (!window.confirm(`Delete experience "${role}"?`)) return
    await save(
      prev => ({ ...prev, experiences: prev.experiences.filter(x => x.id !== id) }),
      `Deleted the role "${role}".`
    )
  }

  /* ─── EDUCATION & CERTIFICATIONS HANDLERS ─── */
  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!eduForm.degree.trim() || !eduForm.institution.trim()) return
    if (!(await save(prev => ({ ...prev, education: [eduForm, ...prev.education] }), 'Added the degree.'))) return
    setEduForm({
      period: '2022 – 2024',
      degree: '',
      field: '',
      institution: '',
      desc: '',
      tone: 'var(--accent)',
    })
  }

  const handleDeleteEducation = async (item: EducationItem) => {
    await save(prev => ({ ...prev, education: without(prev.education, item) }), `Removed "${item.degree}".`)
  }

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!certForm.name.trim()) return
    const added = await save(
      prev => ({ ...prev, certifications: [certForm, ...prev.certifications] }),
      'Added the certificate.'
    )
    if (added) setCertForm({ name: '', issuer: '', year: '2026' })
  }

  const handleDeleteCert = async (item: CertificationItem) => {
    await save(prev => ({ ...prev, certifications: without(prev.certifications, item) }), `Removed "${item.name}".`)
  }

  /* ─── SKILLS HANDLERS ─── */
  const handleAddProficiency = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSkillName.trim()) return
    const added = await save(prev => ({
      ...prev,
      proficiencies: [
        ...prev.proficiencies,
        {
          name: newSkillName.trim(),
          level: Number(newSkillLevel),
          delay: prev.proficiencies.length * 80,
        },
      ],
    }), `Added "${newSkillName.trim()}".`)
    if (!added) return
    setNewSkillName('')
    setNewSkillLevel(92)
  }

  const handleDeleteProficiency = async (name: string) => {
    await save(
      prev => ({ ...prev, proficiencies: prev.proficiencies.filter(p => p.name !== name) }),
      `Removed "${name}".`
    )
  }

  const handleAddSkillCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatTitle.trim() || !newCatSkills.trim()) return
    const added = await save(prev => ({
      ...prev,
      skillCategories: [
        ...prev.skillCategories,
        {
          title: newCatTitle.trim(),
          tone: 'var(--accent)',
          skills: newCatSkills
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
        },
      ],
    }), `Added "${newCatTitle.trim()}".`)
    if (!added) return
    setNewCatTitle('')
    setNewCatSkills('')
  }

  const handleDeleteSkillCategory = async (title: string) => {
    await save(
      prev => ({ ...prev, skillCategories: prev.skillCategories.filter(c => c.title !== title) }),
      `Removed "${title}".`
    )
  }

  /* ─── DATABASE EXPORT / IMPORT / RESET ─── */
  const handleExportJson = () => {
    const dataStr = JSON.stringify(db, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'local-db.json'
    a.click()
    URL.revokeObjectURL(url)
    notify('success', 'Downloaded a copy of all content as local-db.json.')
  }

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async event => {
      try {
        const parsed = JSON.parse(String(event.target?.result || '{}'))
        if (hasPrototypePollutionKey(parsed)) {
          notify('error', 'Rejected JSON file containing forbidden keys.')
          return
        }
        const validated = validatePortfolioDb(parsed)
        if (!validated.ok) {
          notify('error', validated.error || 'Invalid JSON format.')
          return
        }
        await save(validated.data, `Replaced all content with ${file.name}.`)
      } catch {
        notify('error', 'Could not parse JSON file.')
      }
    }
    reader.readAsText(file)
  }

  /* ─── VISITOR ANALYTICS HELPERS ─── */
  const filteredVisitors = useMemo(
    () => filterVisitors(visitors, visitorSearch, visitorDeviceFilter),
    [visitors, visitorSearch, visitorDeviceFilter]
  )
  const visitorStats = useMemo(() => summariseVisitors(visitors), [visitors])

  const handleTestVisitor = async () => {
    const result = await addTestVisitor().catch(() => null)
    if (result?.signedOut) setIsAuthenticated(false)
    else if (result?.visitors) {
      setVisitors(result.visitors)
      notify('success', `Added a test visitor from ${result.city}`)
    } else notify('error', 'Failed to add a test visitor')
  }

  const handleClearVisitors = async () => {
    if (!window.confirm('Delete every entry in the visitor log? This cannot be undone.')) return
    const data = await fetch('/api/visitors', { method: 'DELETE' })
      .then(r => r.json())
      .catch(() => null)
    if (data?.ok) {
      setVisitors([])
      notify('info', 'Cleared the visitor log.')
    } else notify('error', data?.error || 'Failed to clear the visitor log.')
  }

  const sidebarGroups: {
    groupTitle: string
    items: {
      id: AdminTab
      label: string
      sub: string
      icon: string
      badge?: number | string
    }[]
  }[] = [
    {
      groupTitle: '01 // COMMAND CENTER',
      items: [
        {
          id: 'overview',
          label: 'Dashboard Overview',
          sub: 'Step-by-Step Quick Start',
          icon: '📊',
        },
        {
          id: 'visitors',
          label: 'Unique Visitors',
          sub: 'Live Geo & Device Logs',
          icon: '🌍',
          badge: visitors.length,
        },
      ],
    },
    {
      groupTitle: '02 // CONTENT & MEDIA STUDIO',
      items: [
        {
          id: 'blogs',
          label: 'Technical Blogs',
          sub: 'Rich Text & Playbooks',
          icon: '📝',
          badge: db.blogs.length,
        },
        {
          id: 'projects',
          label: 'Projects & Case Studies',
          sub: 'Case Studies & Screenshots',
          icon: '🚀',
          badge: db.projects.length,
        },
        {
          id: 'media',
          label: 'Image Library',
          sub: 'Upload & Manage Photos',
          icon: '🖼️',
          badge: mediaImages.length,
        },
      ],
    },
    {
      groupTitle: '03 // PROFILE & RESUME DATA',
      items: [
        {
          id: 'profile',
          label: 'Profile & Hero Avatar',
          sub: 'Portrait, Role & Bio',
          icon: '👤',
        },
        {
          id: 'experience',
          label: 'Work Experience',
          sub: 'Career Timeline',
          icon: '💼',
          badge: db.experiences.length,
        },
        {
          id: 'education',
          label: 'Education & Certs',
          sub: 'Degrees & Credentials',
          icon: '🎓',
          badge: db.education.length + db.certifications.length,
        },
        {
          id: 'skills',
          label: 'Skills & AI Stack',
          sub: 'Proficiencies & Categories',
          icon: '⚡',
          badge: db.skillCategories.length,
        },
        {
          id: 'database',
          label: 'Storage & Backup',
          sub: 'Where Your Edits Are Kept',
          icon: '💾',
        },
      ],
    },
  ]

  const allSidebarItems = sidebarGroups.flatMap(g => g.items)
  const currentTabMeta =
    allSidebarItems.find(i => i.id === activeTab) || allSidebarItems[0]

  return (
    <div
      className="min-h-screen w-full flex flex-col"
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
    >
      {!isAuthenticated ? (
        /* ══════════════════════════════════════════════════════════════
           FULL-SCREEN ADMIN LOGIN PORTAL (HIGH CONTRAST & EASY TO READ)
           ══════════════════════════════════════════════════════════════ */
        <main className="flex-1 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
          <div
            className="w-full max-w-lg glass-card border-beam atelier-reticle p-8 sm:p-10 rounded-3xl border border-[--border] shadow-2xl relative z-10"
          >
            <div className="flex items-center justify-between mb-6">
              <Link
                href="/"
                className="text-xs font-mono font-extrabold text-[--text] hover:text-[--accent] flex items-center gap-1.5"
              >
                ← Back to Live Portfolio
              </Link>
              <button
                onClick={toggle}
                type="button"
                className="px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold border border-[--border] bg-[--bg-2] text-[--text] hover:border-[--accent]"
              >
                {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div
                className="w-14 h-14 rounded-2xl grid place-items-center font-mono font-black text-lg flex-shrink-0"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent-deep), var(--accent) 60%, var(--signal))',
                  color: 'var(--on-accent)',
                  boxShadow: '0 10px 25px -5px rgb(var(--accent-rgb) / 0.5)',
                }}
              >
                M.AI
              </div>
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-[--accent] font-extrabold block">
                  // Full-Screen CMS &amp; Visitor Intelligence
                </span>
                <h1
                  className="text-2xl sm:text-3xl font-black tracking-tight text-[--text]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Portfolio Admin Studio
                </h1>
              </div>
            </div>

            <p className="text-sm font-semibold text-[--text-muted] mb-6 leading-relaxed">
              Sign in to publish articles, manage projects and images, and see who has visited.
            </p>

            {authError && (
              <div
                className="mb-5 p-4 rounded-xl text-xs font-mono font-extrabold"
                style={{
                  background: 'rgb(239 68 68 / 0.14)',
                  border: '1.5px solid rgb(239 68 68 / 0.45)',
                  color: '#dc2626',
                }}
              >
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-extrabold uppercase tracking-wider text-[--text] mb-2">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-3.5 rounded-xl text-sm font-bold outline-none transition-all bg-[--bg-2] border border-[--border] text-[--text]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-extrabold uppercase tracking-wider text-[--text] mb-2">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onChange={e => setPasswordInput(e.target.value)}
                    placeholder="••••••••••••••••"
                    className="w-full px-4 py-3.5 pr-16 rounded-xl text-sm font-bold outline-none transition-all bg-[--bg-2] border border-[--border] text-[--text]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-extrabold text-[--text-muted] hover:text-[--accent]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authSubmitting || authChecking}
                className="btn btn-primary w-full justify-center py-4 text-sm font-extrabold mt-2"
              >
                {authChecking
                  ? 'Verifying Session...'
                  : authSubmitting
                  ? 'Signing In...'
                  : 'Sign In to Admin Studio →'}
              </button>
            </form>

            {!authConfigured && (
              <div
                className="mt-5 p-3.5 rounded-xl text-xs font-mono font-semibold"
                style={{
                  background: 'rgb(245 158 11 / 0.12)',
                  border: '1px solid rgb(245 158 11 / 0.4)',
                  color: '#d97706',
                }}
              >
                Server authentication is not configured. Set{' '}
                <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> (or{' '}
                <code>ADMIN_PASSWORD_HASH</code>), and{' '}
                <code>ADMIN_SESSION_SECRET</code> in your environment.
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[--border] flex items-center justify-between text-xs font-mono font-bold text-[--text-muted]">
              <span>Protected by HttpOnly Signed Session</span>
              <span className="text-[--accent]">Rate-Limited</span>
            </div>
          </div>
        </main>
      ) : (
        /* ══════════════════════════════════════════════════════════════
           FULL-PAGE ADMIN WORKSPACE (GROUPED SIDEBAR + TOPBAR + MAIN)
           ══════════════════════════════════════════════════════════════ */
        <div className="flex-1 flex flex-col lg:flex-row min-h-screen w-full">
          {/* ── LEFT FULL-HEIGHT SIDEBAR ── */}
          <aside
            className="w-full lg:w-72 xl:w-80 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-[--border] flex flex-col justify-between lg:sticky lg:top-0 lg:h-screen overflow-y-auto"
            style={{
              background: 'var(--bg-2)',
            }}
          >
            <div className="p-5 sm:p-6 space-y-6">
              {/* Brand Header */}
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-[--border]">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl grid place-items-center font-mono font-black text-sm flex-shrink-0"
                    style={{
                      background:
                        'linear-gradient(135deg, var(--accent-deep), var(--accent) 65%, var(--signal))',
                      color: 'var(--on-accent)',
                      boxShadow: '0 6px 18px -4px rgb(var(--accent-rgb) / 0.45)',
                    }}
                  >
                    M.AI
                  </div>
                  <div>
                    <div
                      className="font-black text-lg tracking-tight text-[--text] leading-none"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Admin <span style={{ color: 'var(--accent)' }}>Studio</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-[--text-muted] flex items-center gap-1.5 mt-1">
                      <span className="w-2 h-2 rounded-full bg-[--accent] animate-pulse" />
                      {adminEmail || 'Authenticated Admin'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggle}
                  title="Switch Light / Dark Mode"
                  className="px-3 py-2 rounded-xl border border-[--border] text-xs font-mono font-extrabold hover:border-[--accent] bg-[--bg] text-[--text]"
                >
                  {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
                </button>
              </div>

              {/* Categorized Navigation Groups */}
              <div className="space-y-5">
                {sidebarGroups.map(group => (
                  <div key={group.groupTitle}>
                    <div className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-[--text-dim] px-2 mb-2">
                      {group.groupTitle}
                    </div>
                    <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
                      {group.items.map(item => {
                        const active = activeTab === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveTab(item.id)}
                            className="flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-xl text-left transition-all"
                            style={{
                              background: active ? 'var(--accent)' : 'var(--bg)',
                              color: active ? 'var(--on-accent)' : 'var(--text)',
                              border: active
                                ? '1.5px solid var(--accent)'
                                : '1px solid var(--border)',
                              boxShadow: active
                                ? '0 8px 20px -6px rgb(var(--accent-rgb) / 0.45)'
                                : 'none',
                            }}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-lg flex-shrink-0">{item.icon}</span>
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold truncate">
                                  {item.label}
                                </div>
                                <div
                                  className="text-[10.5px] font-mono font-semibold truncate hidden sm:block"
                                  style={{
                                    color: active
                                      ? 'color-mix(in oklch, var(--on-accent) 90%, transparent)'
                                      : 'var(--text-muted)',
                                  }}
                                >
                                  {item.sub}
                                </div>
                              </div>
                            </div>
                            {item.badge !== undefined && (
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-extrabold flex-shrink-0"
                                style={{
                                  background: active
                                    ? 'rgb(0 0 0 / 0.25)'
                                    : 'var(--bg-2)',
                                  color: active ? 'var(--on-accent)' : 'var(--accent)',
                                  border: active ? 'none' : '1px solid var(--border)',
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </nav>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Footer Quick Actions */}
            <div className="p-5 sm:p-6 border-t border-[--border] space-y-2.5 bg-[--bg]">
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/"
                  target="_blank"
                  className="btn btn-ghost text-xs py-2.5 px-3 justify-center font-mono font-bold"
                >
                  Live Site ↗
                </Link>
                <Link
                  href="/visitors"
                  target="_blank"
                  className="btn btn-ghost text-xs py-2.5 px-3 justify-center font-mono font-bold"
                >
                  /visitors ↗
                </Link>
              </div>
              <button
                type="button"
                onClick={handleExportJson}
                className="w-full btn btn-ghost text-xs py-2.5 px-3 justify-center font-mono font-bold"
              >
                ⬇ Export local-db.json
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 px-3 rounded-xl text-xs font-mono font-extrabold transition-all text-center"
                style={{
                  background: 'rgb(239 68 68 / 0.14)',
                  border: '1.5px solid rgb(239 68 68 / 0.35)',
                  color: '#dc2626',
                }}
              >
                Sign Out of Admin
              </button>
            </div>
          </aside>

          {/* ── FULL-WIDTH MAIN WORKSPACE ── */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Command Header */}
            <header
              className="sticky top-0 z-30 px-6 lg:px-10 py-5 border-b border-[--border] flex flex-wrap items-center justify-between gap-4"
              style={{
                background: 'var(--bg)',
              }}
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[--accent] font-extrabold">
                  <span>{currentTabMeta.sub}</span>
                  <span>•</span>
                  <span>
                    {storage?.problem
                      ? '⚠ Storage needs attention'
                      : !isLoaded || !storage
                      ? 'Loading content…'
                      : { github: '✓ Saving to GitHub', project: '✓ Saving to this project', temporary: '⚠ Edits do not last' }[storage.kind]}
                  </span>
                </div>
                <h1
                  className="text-2xl sm:text-3xl font-black tracking-tight text-[--text] mt-0.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {currentTabMeta.icon} {currentTabMeta.label}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={openNewBlogModal}
                  className="btn btn-primary text-xs py-2.5 px-4 font-extrabold"
                >
                  + Write Blog Post
                </button>
                <button
                  type="button"
                  onClick={openNewProjectModal}
                  className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-extrabold"
                >
                  + Add Project
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('visitors')}
                  className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-extrabold"
                >
                  🌍 Visitors ({visitors.length})
                </button>
                <Link
                  href="/"
                  className="btn btn-ghost text-xs py-2.5 px-4 font-mono font-extrabold"
                >
                  View Portfolio ↗
                </Link>
              </div>
            </header>

            {/* Workspace Content Area */}
            <main className="flex-1 w-full px-6 lg:px-10 py-8 space-y-8 max-w-[1600px]">
              {storage && <StorageNotice storage={storage} onOpen={() => setActiveTab('database')} />}

              {/* Status message. Fixed, so it is visible from the bottom of a long form too. */}
              {statusBanner && (
                <div
                  role={statusBanner.type === 'error' ? 'alert' : 'status'}
                  className="fixed bottom-6 right-6 left-6 sm:left-auto sm:max-w-xl z-50 p-4 rounded-2xl text-sm font-mono font-extrabold flex items-start justify-between gap-4 shadow-2xl"
                  style={{
                    background: 'var(--bg)',
                    border:
                      statusBanner.type === 'success'
                        ? '1.5px solid var(--accent-line)'
                        : statusBanner.type === 'error'
                        ? '1.5px solid rgb(239 68 68 / 0.4)'
                        : '1.5px solid var(--border)',
                    color:
                      statusBanner.type === 'success'
                        ? 'var(--accent)'
                        : statusBanner.type === 'error'
                        ? '#dc2626'
                        : 'var(--text)',
                  }}
                >
                  <span>
                    {{ success: '✓ ', error: '⚠ ', info: '' }[statusBanner.type]}
                    {statusBanner.text}
                  </span>
                  <button
                    onClick={() => setStatusBanner(null)}
                    className="text-xs font-extrabold opacity-80 hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 0: STEP-BY-STEP COMMAND CENTER OVERVIEW (`overview`)
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* 4 Interactive KPI Summary Cards */}
                  <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
                    <div className="glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                            01 // Engineering Blogs
                          </span>
                          <span className="text-2xl">📝</span>
                        </div>
                        <div
                          className="text-4xl font-black mt-2 text-[--text]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {db.blogs.length}
                        </div>
                        <p className="text-xs font-semibold text-[--text-muted] mt-1">
                          Technical playbooks with Rich Text &amp; code blocks
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-[--border]">
                        <button
                          type="button"
                          onClick={openNewBlogModal}
                          className="btn btn-primary text-xs py-2 px-3.5 flex-1 justify-center font-extrabold"
                        >
                          + Write New Blog
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('blogs')}
                          className="btn btn-ghost text-xs py-2 px-3 font-mono font-bold"
                        >
                          Manage
                        </button>
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                            02 // Featured Projects
                          </span>
                          <span className="text-2xl">🚀</span>
                        </div>
                        <div
                          className="text-4xl font-black mt-2 text-[--text]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {db.projects.length}
                        </div>
                        <p className="text-xs font-semibold text-[--text-muted] mt-1">
                          Production AI &amp; LLM system case studies
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-[--border]">
                        <button
                          type="button"
                          onClick={openNewProjectModal}
                          className="btn btn-primary text-xs py-2 px-3.5 flex-1 justify-center font-extrabold"
                        >
                          + Add Project
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('projects')}
                          className="btn btn-ghost text-xs py-2 px-3 font-mono font-bold"
                        >
                          Manage
                        </button>
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                            03 // Unique Visitors
                          </span>
                          <span className="text-2xl">🌍</span>
                        </div>
                        <div
                          className="text-4xl font-black mt-2"
                          style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}
                        >
                          {visitorStats.total}
                        </div>
                        <p className="text-xs font-semibold text-[--text-muted] mt-1">
                          {visitorStats.visits} total views across {visitorStats.countries}{' '}
                          countries
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-[--border]">
                        <button
                          type="button"
                          onClick={() => setActiveTab('visitors')}
                          className="btn btn-primary text-xs py-2 px-3.5 flex-1 justify-center font-extrabold"
                        >
                          Inspect IPs &amp; Geo
                        </button>
                        <Link
                          href="/visitors"
                          target="_blank"
                          className="btn btn-ghost text-xs py-2 px-3 font-mono font-bold"
                        >
                          /visitors ↗
                        </Link>
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                            04 // Image Folder
                          </span>
                          <span className="text-2xl">🖼️</span>
                        </div>
                        <div
                          className="text-4xl font-black mt-2 text-[--text]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {mediaImages.length}
                        </div>
                        <p className="text-xs font-semibold text-[--text-muted] mt-1">
                          Ready to use on any page
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-[--border]">
                        <button
                          type="button"
                          onClick={() => setActiveTab('media')}
                          className="btn btn-primary text-xs py-2 px-3.5 flex-1 justify-center font-extrabold"
                        >
                          Upload / Manage Images
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Step-by-Step Visual Guide */}
                  <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--accent-line]">
                    <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                      // Easy Step-by-Step Admin Workflow
                    </div>
                    <h2
                      className="text-xl sm:text-2xl font-black text-[--text] mt-1"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      How to Update Your Portfolio in 3 Simple Steps
                    </h2>

                    <div className="grid md:grid-cols-3 gap-5 mt-5">
                      <div className="p-5 rounded-2xl bg-[--bg-2] border border-[--border] space-y-2">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-mono font-extrabold"
                          style={{
                            background: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            border: '1px solid var(--accent-line)',
                          }}
                        >
                          STEP 01 • UPLOAD IMAGES
                        </span>
                        <h3 className="text-base font-extrabold text-[--text]">
                          Upload Images
                        </h3>
                        <p className="text-xs font-semibold text-[--text-muted] leading-relaxed">
                          Add article covers, project screenshots or a new portrait. They are resized for the web as they upload.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('media')}
                          className="text-xs font-mono font-extrabold text-[--accent] hover:underline pt-1 inline-block"
                        >
                          Go to Image Folder →
                        </button>
                      </div>

                      <div className="p-5 rounded-2xl bg-[--bg-2] border border-[--border] space-y-2">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-mono font-extrabold"
                          style={{
                            background: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            border: '1px solid var(--accent-line)',
                          }}
                        >
                          STEP 02 • WRITE &amp; EDIT CONTENT
                        </span>
                        <h3 className="text-base font-extrabold text-[--text]">
                          Use the Rich Text &amp; Markdown Editor
                        </h3>
                        <p className="text-xs font-semibold text-[--text-muted] leading-relaxed">
                          Write technical blog posts or project case studies with 1-click formatting buttons, Python/TS code blocks, embedded images, and side-by-side live preview.
                        </p>
                        <button
                          type="button"
                          onClick={openNewBlogModal}
                          className="text-xs font-mono font-extrabold text-[--accent] hover:underline pt-1 inline-block"
                        >
                          Open Rich Text Editor →
                        </button>
                      </div>

                      <div className="p-5 rounded-2xl bg-[--bg-2] border border-[--border] space-y-2">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-mono font-extrabold"
                          style={{
                            background: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            border: '1px solid var(--accent-line)',
                          }}
                        >
                          STEP 03 • MONITOR VISITORS &amp; SYNC
                        </span>
                        <h3 className="text-base font-extrabold text-[--text]">
                          See Visitors &amp; Back Up Content
                        </h3>
                        <p className="text-xs font-semibold text-[--text-muted] leading-relaxed">
                          See who has opened the site, from roughly where, and on what device, or download <code className="font-mono">local-db.json</code> for Vercel deployment.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab('visitors')}
                          className="text-xs font-mono font-extrabold text-[--accent] hover:underline pt-1 inline-block"
                        >
                          View Unique Visitors →
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Preview: Recent Visitors + Recent Blogs */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    <div className="glass-card p-6 rounded-2xl border border-[--border] space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-[--text]">
                          🌍 Latest Visitors
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('visitors')}
                          className="text-xs font-mono font-extrabold text-[--accent] hover:underline"
                        >
                          View All ({visitors.length}) →
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {!visitors.length && (
                          <p className="text-xs font-semibold text-[--text-muted]">No visits yet.</p>
                        )}
                        {visitors.slice(0, 4).map(v => (
                          <div
                            key={`${v.visitorId} ${v.ip}`}
                            className="p-3.5 rounded-xl bg-[--bg-2] border border-[--border] flex items-center justify-between gap-3"
                          >
                            <div>
                              <div className="text-xs font-extrabold text-[--text] flex items-center gap-2">
                                <span>{flagOf(v.countryCode)}</span>
                                <span>{[v.city, v.country].filter(Boolean).join(', ') || 'Place unknown'}</span>
                                <span className="px-2 py-0.5 rounded font-mono text-[11px] bg-[--bg] border border-[--border] text-[--accent]">
                                  {v.ip || 'Unknown'}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono font-semibold text-[--text-muted] mt-1">
                                {[coordinatesOf(v), v.deviceType, v.os].filter(Boolean).join(' • ')}
                              </div>
                            </div>
                            <span className="text-xs font-mono font-extrabold text-[--accent]">
                              {v.visitCount}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border] space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-extrabold text-[--text]">
                          📝 Recent Technical Blog Posts
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('blogs')}
                          className="text-xs font-mono font-extrabold text-[--accent] hover:underline"
                        >
                          Manage All ({db.blogs.length}) →
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {db.blogs.slice(0, 4).map(b => (
                          <div
                            key={b.slug}
                            className="p-3.5 rounded-xl bg-[--bg-2] border border-[--border] flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-[--text] truncate">
                                {b.title}
                              </div>
                              <div className="text-[11px] font-mono font-semibold text-[--text-muted] mt-0.5">
                                {b.category} • {b.publishedAt}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => openEditBlogModal(b)}
                              className="btn btn-ghost text-xs py-1.5 px-3 font-mono font-bold flex-shrink-0"
                            >
                              Edit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 1: BLOGS MANAGEMENT + RICH TEXT EDITOR + IMAGE UPLOAD
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'blogs' && (
                <div className="space-y-6">
                  {showBlogModal && (
                    <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--accent-line] shadow-2xl">
                      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[--border]">
                        <div>
                          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                            // Rich Text &amp; Markdown Engineering Editor
                          </span>
                          <h3
                            className="text-xl font-extrabold text-[--text]"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {editingBlogSlug
                              ? `Edit Blog: ${blogForm.title}`
                              : 'Publish New Technical Blog Post'}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowBlogModal(false)}
                          className="btn btn-ghost text-xs py-1.5 px-3 font-mono font-bold"
                        >
                          ✕ Close Editor
                        </button>
                      </div>

                      <form onSubmit={handleSaveBlog} className="space-y-5">
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="md:col-span-2">
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Article Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={blogForm.title}
                              onChange={e => setBlogForm({ ...blogForm, title: e.target.value })}
                              placeholder="e.g. Architecting Multi-Agent Systems in Production"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              URL Slug (auto-generated if blank)
                            </label>
                            <input
                              type="text"
                              value={blogForm.slug}
                              onChange={e => setBlogForm({ ...blogForm, slug: e.target.value })}
                              placeholder="multi-agent-systems-production"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Category
                            </label>
                            <select
                              value={blogForm.category}
                              onChange={e =>
                                setBlogForm({
                                  ...blogForm,
                                  category: e.target.value as BlogPost['category'],
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            >
                              <option value="Multi-Agent Systems">Multi-Agent Systems</option>
                              <option value="Advanced RAG">Advanced RAG</option>
                              <option value="LLM Architecture">LLM Architecture</option>
                              <option value="AI Evals & Guardrails">AI Evals &amp; Guardrails</option>
                              <option value="Production Python">Production Python</option>
                              <option value="Tool Calling & Agents">Tool Calling &amp; Agents</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Published Date
                            </label>
                            <input
                              type="text"
                              value={blogForm.publishedAt}
                              onChange={e =>
                                setBlogForm({ ...blogForm, publishedAt: e.target.value })
                              }
                              placeholder="Oct 2026"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Reading Time
                            </label>
                            <input
                              type="text"
                              value={blogForm.readingTime}
                              onChange={e =>
                                setBlogForm({ ...blogForm, readingTime: e.target.value })
                              }
                              placeholder="9 min read"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        {/* Cover Image URL + Direct Upload to images/ folder */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Cover Image (uploads appear at the top of the article, stock links do not)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={blogForm.image}
                                onChange={e => setBlogForm({ ...blogForm, image: e.target.value })}
                                placeholder="/images/my-cover.png or https://..."
                                className="flex-1 px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                              />
                              <label className="btn btn-primary text-xs py-2.5 px-3.5 cursor-pointer flex-shrink-0 font-bold">
                                {uploadingField === 'blog-cover'
                                  ? '⏳ Uploading...'
                                  : '📤 Upload Image'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={e => {
                                    const f = e.target.files?.[0]
                                    if (f) {
                                      uploadImageFile(f, 'blog-cover', url =>
                                        setBlogForm(prev => ({ ...prev, image: url }))
                                      )
                                    }
                                    e.target.value = ''
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Tags (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={blogForm.tagsText}
                              onChange={e => setBlogForm({ ...blogForm, tagsText: e.target.value })}
                              placeholder="LangGraph, Multi-Agent, Python, FastAPI"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                            Tagline / Subtitle
                          </label>
                          <input
                            type="text"
                            value={blogForm.tagline}
                            onChange={e => setBlogForm({ ...blogForm, tagline: e.target.value })}
                            placeholder="Moving beyond naive autonomous loops to deterministic state-machine architectures."
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                            Short Excerpt / Summary *
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={blogForm.excerpt}
                            onChange={e => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                            placeholder="1-2 sentence summary shown on blog cards..."
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Executive Takeaways (one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={blogForm.takeawaysText}
                              onChange={e =>
                                setBlogForm({ ...blogForm, takeawaysText: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Benchmark Metrics (Label: Value, one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={blogForm.metricsText}
                              onChange={e =>
                                setBlogForm({ ...blogForm, metricsText: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        {/* RICH TEXT & MARKDOWN EDITOR */}
                        <RichTextEditor
                          label="Full Article Body (Rich Text / Markdown / Code / Image Upload)"
                          value={blogForm.content}
                          onChange={content => setBlogForm({ ...blogForm, content })}
                          rows={16}
                        />

                        <div className="flex items-center justify-end gap-3 pt-3">
                          <button
                            type="button"
                            onClick={() => setShowBlogModal(false)}
                            className="btn btn-ghost text-xs py-2.5 px-5 font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary text-xs py-2.5 px-6 font-extrabold"
                          >
                            💾 Save &amp; Publish Blog Post
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Blog Posts Grid */}
                  <div className="grid xl:grid-cols-2 gap-4">
                    {db.blogs.map(blog => (
                      <div
                        key={blog.slug}
                        className="glass-card p-5 rounded-2xl border border-[--border] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[--accent-line] transition-all"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="px-2.5 py-0.5 text-xs font-mono font-extrabold rounded"
                              style={{
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                                border: '1px solid var(--accent-line)',
                              }}
                            >
                              {blog.category}
                            </span>
                            <span className="text-xs font-mono font-bold text-[--text-dim]">
                              {blog.publishedAt} • {blog.readingTime}
                            </span>
                          </div>
                          <h3
                            className="text-base font-extrabold text-[--text] truncate"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {blog.title}
                          </h3>
                          <p className="text-xs font-semibold text-[--text-muted] line-clamp-2">
                            {blog.excerpt}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Link
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            className="btn btn-ghost text-xs py-1.5 px-3 font-mono font-bold"
                          >
                            View ↗
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditBlogModal(blog)}
                            className="btn btn-ghost text-xs py-1.5 px-3 font-mono font-extrabold"
                            style={{
                              borderColor: 'var(--accent-line)',
                              color: 'var(--accent)',
                            }}
                          >
                            Edit in Rich Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBlog(blog.slug, blog.title)}
                            className="px-3 py-1.5 rounded-lg text-xs font-mono font-extrabold"
                            style={{
                              background: 'rgb(239 68 68 / 0.12)',
                              color: '#dc2626',
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 2: PROJECTS MANAGEMENT + RICH EDITOR + IMAGE UPLOAD
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  {showProjectModal && (
                    <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--accent-line] shadow-2xl">
                      <div className="flex items-center justify-between pb-4 mb-6 border-b border-[--border]">
                        <h3
                          className="text-xl font-extrabold text-[--text]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {editingProjectId
                            ? `Edit Project: ${projectForm.title}`
                            : 'Add New Featured Project'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowProjectModal(false)}
                          className="btn btn-ghost text-xs py-1.5 px-3 font-bold"
                        >
                          ✕ Cancel
                        </button>
                      </div>

                      <form onSubmit={handleSaveProject} className="space-y-5">
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Project Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={projectForm.title}
                              onChange={e =>
                                setProjectForm({ ...projectForm, title: e.target.value })
                              }
                              placeholder="e.g. Autonomous Enterprise RAG Copilot"
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Category &amp; Year
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={projectForm.category}
                                onChange={e =>
                                  setProjectForm({ ...projectForm, category: e.target.value })
                                }
                                placeholder="AI / LLM"
                                className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                              />
                              <input
                                type="text"
                                value={projectForm.year}
                                onChange={e =>
                                  setProjectForm({ ...projectForm, year: e.target.value })
                                }
                                placeholder="2026"
                                className="w-full px-3 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                            Tagline / Subtitle
                          </label>
                          <input
                            type="text"
                            value={projectForm.tagline}
                            onChange={e =>
                              setProjectForm({ ...projectForm, tagline: e.target.value })
                            }
                            placeholder="Multi-Agent LLM Orchestration & Hybrid Vector Search"
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                            Short Card Description *
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={projectForm.description}
                            onChange={e =>
                              setProjectForm({ ...projectForm, description: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        {/* Rich Text Editor for Project Case Study */}
                        <RichTextEditor
                          label="Detailed Case Study Description (Rich Text & Markdown)"
                          value={projectForm.longDescription}
                          onChange={longDescription =>
                            setProjectForm({ ...projectForm, longDescription })
                          }
                          rows={8}
                        />

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Screenshot (uploads appear on the project page, stock links do not)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={projectForm.image}
                                onChange={e =>
                                  setProjectForm({ ...projectForm, image: e.target.value })
                                }
                                className="flex-1 px-3 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                              />
                              <label className="btn btn-primary text-xs py-2.5 px-3 cursor-pointer flex-shrink-0 font-bold">
                                {uploadingField === 'proj-cover' ? '⏳' : '📤 Upload'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={e => {
                                    const f = e.target.files?.[0]
                                    if (f) {
                                      uploadImageFile(f, 'proj-cover', url =>
                                        setProjectForm(prev => ({
                                          ...prev,
                                          image: url,
                                          galleryText: prev.galleryText
                                            ? `${url}\n${prev.galleryText}`
                                            : url,
                                        }))
                                      )
                                    }
                                    e.target.value = ''
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              GitHub URL
                            </label>
                            <input
                              type="text"
                              value={projectForm.github}
                              onChange={e =>
                                setProjectForm({ ...projectForm, github: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Live Demo URL
                            </label>
                            <input
                              type="text"
                              value={projectForm.live}
                              onChange={e =>
                                setProjectForm({ ...projectForm, live: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                            Tech Stack (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={projectForm.techText}
                            onChange={e =>
                              setProjectForm({ ...projectForm, techText: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Key Highlights (one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={projectForm.highlightsText}
                              onChange={e =>
                                setProjectForm({ ...projectForm, highlightsText: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                              Metrics (Label: Value, one per line)
                            </label>
                            <textarea
                              rows={3}
                              value={projectForm.statsText}
                              onChange={e =>
                                setProjectForm({ ...projectForm, statsText: e.target.value })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowProjectModal(false)}
                            className="btn btn-ghost text-xs py-2.5 px-5 font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary text-xs py-2.5 px-6 font-extrabold"
                          >
                            💾 Save Project
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {db.projects.map(proj => (
                      <div
                        key={proj.id}
                        className="glass-card p-5 rounded-2xl border border-[--border] flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className="px-2.5 py-0.5 text-xs font-mono font-extrabold rounded"
                              style={{
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                              }}
                            >
                              {proj.category} • {proj.year}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditProjectModal(proj)}
                                className="btn btn-ghost text-xs py-1 px-2.5 font-mono font-bold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id, proj.title)}
                                className="px-2.5 py-1 rounded text-xs font-mono font-extrabold"
                                style={{
                                  background: 'rgb(239 68 68 / 0.12)',
                                  color: '#dc2626',
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                          <h3
                            className="text-base font-extrabold text-[--text]"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {proj.title}
                          </h3>
                          <p className="text-xs font-semibold text-[--text-muted] mt-1 line-clamp-2">
                            {proj.description}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[--border]">
                          {proj.tech.slice(0, 6).map(t => (
                            <span
                              key={t}
                              className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-[--bg-2] text-[--text-muted]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 3: VISITOR LOG
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'visitors' && (
                <div className="space-y-6">
                  {/* Top KPI Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="glass-card p-6 rounded-2xl border border-[--border]">
                      <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                        Unique Visitors
                      </div>
                      <div
                        className="text-4xl font-black mt-1"
                        style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}
                      >
                        {visitorStats.total}
                      </div>
                      <div className="text-xs font-semibold text-[--text-muted] mt-1">
                        One per browser and network
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border]">
                      <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                        Total Page Sessions
                      </div>
                      <div
                        className="text-4xl font-black mt-1 text-[--text]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {visitorStats.visits}
                      </div>
                      <div className="text-xs font-semibold text-[--text-muted] mt-1">
                        Across portfolio &amp; engineering blogs
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border]">
                      <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                        Countries Reached
                      </div>
                      <div
                        className="text-4xl font-black mt-1 text-[--text]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {visitorStats.countries}
                      </div>
                      <div className="text-xs font-semibold text-[--text-muted] mt-1">
                        Estimated from the network
                      </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-[--border]">
                      <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--text-dim]">
                        Device Breakdown
                      </div>
                      <div
                        className="text-3xl font-black mt-1 text-[--text]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        💻 {visitorStats.desktop}{' '}
                        <span className="text-sm font-mono text-[--text-dim]">/</span> 📱{' '}
                        {visitorStats.mobile}
                      </div>
                      <div className="text-xs font-semibold text-[--text-muted] mt-1">
                        Desktop vs Mobile/Tablet
                      </div>
                    </div>
                  </div>

                  {/* Country Breakdown Bar + Search Filter */}
                  <div className="grid lg:grid-cols-3 gap-4">
                    <div className="glass-card p-6 rounded-2xl border border-[--border]">
                      <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent] mb-3.5">
                        🌍 Top Visitor Locations
                      </div>
                      <div className="space-y-3">
                        {!visitorStats.total && (
                          <p className="text-xs font-semibold text-[--text-muted]">No visits yet.</p>
                        )}
                        {visitorStats.topCountries.slice(0, 5).map(c => {
                          const pct = Math.round(
                            (c.count / visitorStats.total) * 100
                          )
                          return (
                            <div key={c.country} className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-mono">
                                <span className="font-extrabold text-[--text]">
                                  {flagOf(c.code)} {c.country}
                                </span>
                                <span className="font-bold text-[--text-muted]">
                                  {c.count} visitor{c.count > 1 ? 's' : ''} ({pct}%)
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[--bg-2] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${pct}%`,
                                    background: 'var(--accent)',
                                  }}
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-[--border] flex flex-col justify-between gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                            // Visitor Log
                          </div>
                          <p className="text-xs font-semibold text-[--text-muted] mt-1">
                            Addresses are shortened before they are stored. On Vercel the log is kept in temporary storage, so it empties itself regularly.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleTestVisitor}
                            className="btn btn-primary text-xs py-2 px-3.5 font-extrabold"
                          >
                            + Add Test Visitor
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadVisitorsCsv(visitors)}
                            className="btn btn-ghost text-xs py-2 px-3.5 font-mono font-bold"
                          >
                            ⬇ CSV
                          </button>
                          <button
                            type="button"
                            onClick={fetchVisitors}
                            className="btn btn-ghost text-xs py-2 px-3.5 font-mono font-bold"
                          >
                            {loadingVisitors ? '⏳' : '↻ Refresh'}
                          </button>
                          <button
                            type="button"
                            onClick={handleClearVisitors}
                            className="px-3 py-2 rounded-xl text-xs font-mono font-extrabold"
                            style={{
                              background: 'rgb(239 68 68 / 0.12)',
                              color: '#dc2626',
                            }}
                          >
                            Clear Log
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="text"
                          value={visitorSearch}
                          onChange={e => setVisitorSearch(e.target.value)}
                          placeholder="Search network, city, country, OS, browser or page"
                          className="flex-1 min-w-[240px] px-4 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                        <div className="flex items-center gap-1 bg-[--bg-2] p-1 rounded-xl border border-[--border]">
                          {(['All', 'Desktop', 'Mobile', 'Tablet'] as const).map(dev => (
                            <button
                              key={dev}
                              type="button"
                              onClick={() => setVisitorDeviceFilter(dev)}
                              className="px-3 py-1.5 rounded-lg text-xs font-mono font-extrabold transition-all"
                              style={{
                                background:
                                  visitorDeviceFilter === dev ? 'var(--accent)' : 'transparent',
                                color:
                                  visitorDeviceFilter === dev
                                    ? 'var(--on-accent)'
                                    : 'var(--text)',
                              }}
                            >
                              {dev}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Full-Bleed Unique Visitors Table */}
                  <div className="glass-card rounded-2xl border border-[--border] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr
                            className="border-b border-[--border] text-xs font-mono font-extrabold uppercase tracking-wider text-[--text]"
                            style={{ background: 'var(--bg-2)' }}
                          >
                            <th className="py-4 px-5">Network (shortened address)</th>
                            <th className="py-4 px-5">Approximate Location</th>
                            <th className="py-4 px-5">Device, OS &amp; Browser</th>
                            <th className="py-4 px-5">Pages Visited</th>
                            <th className="py-4 px-5 text-center">Visits</th>
                            <th className="py-4 px-5">Last Active</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[--border] text-xs">
                          {!filteredVisitors.length && (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-10 px-5 text-center text-sm font-semibold text-[--text-muted]"
                              >
                                {visitors.length
                                  ? 'No visitor matches that search.'
                                  : 'No visits yet. They appear here as people open the site.'}
                              </td>
                            </tr>
                          )}
                          {filteredVisitors.map(v => (
                            <tr
                              key={`${v.visitorId} ${v.ip}`}
                              className="hover:bg-[--bg-2]/60 transition-colors"
                            >
                              {/* Network */}
                              <td className="py-4 px-5 align-top">
                                <div className="flex items-center gap-2">
                                  <span
                                    className="px-2.5 py-1 rounded-lg font-mono font-extrabold text-xs"
                                    style={{
                                      background: 'var(--accent-soft)',
                                      color: 'var(--accent)',
                                      border: '1.5px solid var(--accent-line)',
                                    }}
                                  >
                                    {v.ip || 'Unknown'}
                                  </span>
                                  {isTestVisitor(v) && (
                                    <span className="text-xs font-mono font-bold text-[--text-dim]">Test entry</span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-[--text-dim] mt-0.5">
                                  ID: {v.visitorId}
                                </div>
                              </td>

                              {/* Device Location */}
                              <td className="py-4 px-5 align-top">
                                <div className="font-extrabold text-[--text] flex items-center gap-1.5 text-sm">
                                  <span>{flagOf(v.countryCode)}</span>
                                  <span>{cityOf(v)}</span>
                                </div>
                                {v.country && (
                                  <div className="text-xs font-extrabold text-[--accent] mt-0.5">{v.country}</div>
                                )}
                                <div className="text-xs font-mono font-semibold text-[--text-muted] mt-1">
                                  {[coordinatesOf(v), v.timezone && `🕒 ${v.timezone}`].filter(Boolean).join(' • ')}
                                </div>
                              </td>

                              {/* Device / OS / Browser */}
                              <td className="py-4 px-5 align-top">
                                <div className="font-extrabold text-[--text] flex items-center gap-1.5 text-sm">
                                  <span>
                                    {v.deviceType === 'Mobile'
                                      ? '📱'
                                      : v.deviceType === 'Tablet'
                                      ? '📟'
                                      : '💻'}
                                  </span>
                                  <span>{[v.deviceType, v.os].filter(Boolean).join(' • ')}</span>
                                </div>
                                <div className="text-xs font-mono font-semibold text-[--text-muted] mt-1">
                                  🌐 {v.browser || 'Unknown'} • 🖥️ {v.screen || 'Unknown'}
                                </div>
                                <div className="text-[11px] font-mono text-[--text-dim] mt-0.5">
                                  Ref: {v.referrer}
                                </div>
                              </td>

                              {/* Pages Visited */}
                              <td className="py-4 px-5 align-top">
                                <div className="flex flex-wrap gap-1.5 max-w-xs">
                                  {v.pagesVisited.map(p => (
                                    <span
                                      key={p}
                                      className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[--bg-2] border border-[--border] text-[--text]"
                                    >
                                      {p}
                                    </span>
                                  ))}
                                </div>
                              </td>

                              {/* Visit Count */}
                              <td className="py-4 px-5 align-top text-center">
                                <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-mono font-extrabold bg-[--bg-2] border border-[--border] text-[--accent]">
                                  {v.visitCount}x
                                </span>
                              </td>

                              {/* Timestamps */}
                              <td className="py-4 px-5 align-top font-mono text-xs text-[--text-muted]">
                                <div className="text-[--text] font-extrabold">
                                  {new Date(v.lastActive).toLocaleString()}
                                </div>
                                <div className="text-[11px] font-semibold text-[--text-dim] mt-1">
                                  First: {new Date(v.firstSeen).toLocaleDateString()}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 4: IMAGE LIBRARY
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'media' && (
                <div className="space-y-6">
                  <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--accent-line]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                          // Image Library
                        </span>
                        <h2
                          className="text-xl font-extrabold text-[--text] mt-1"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          Upload &amp; Manage Portfolio Images
                        </h2>
                        <p className="text-xs font-semibold text-[--text-muted] mt-1">
                          Images are resized for the web and saved in{' '}
                          <code className="px-1.5 py-0.5 rounded bg-[--bg-2] text-[--accent] font-mono font-bold">
                            public/images
                          </code>
                          . Use a path from here as a project screenshot or an article cover.
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="btn btn-primary text-xs py-3 px-5 font-extrabold cursor-pointer">
                          {uploadingField === 'media-library'
                            ? '⏳ Uploading…'
                            : '📤 Upload New Image'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files?.[0]
                              if (file) {
                                uploadImageFile(file, 'media-library', () => {})
                              }
                              e.target.value = ''
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={fetchMediaLibrary}
                          className="btn btn-ghost text-xs py-3 px-4 font-mono font-bold"
                        >
                          {loadingMedia ? '⏳' : '↻ Refresh'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Image Gallery Grid */}
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                    {mediaImages.map(img => (
                      <div
                        key={img.url}
                        className="glass-card rounded-2xl border border-[--border] overflow-hidden flex flex-col justify-between group"
                      >
                        <div className="relative h-48 w-full bg-[--bg-2] overflow-hidden flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-4 space-y-3">
                          <div>
                            <div
                              className="text-xs font-extrabold text-[--text] truncate"
                              title={img.name}
                            >
                              {img.name}
                            </div>
                            <div className="text-xs font-mono font-bold text-[--accent] truncate mt-0.5">
                              {img.url}
                            </div>
                            <div className="text-[11px] font-mono font-semibold text-[--text-dim] mt-0.5">
                              {(img.size / 1024).toFixed(1)} KB
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[--border]">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(img.url)
                                setCopiedUrl(img.url)
                                setTimeout(() => setCopiedUrl(null), 2000)
                                notify('info', `Copied image path: ${img.url}`)
                              }}
                              className="btn btn-ghost text-xs py-1.5 px-2.5 justify-center font-mono font-bold"
                            >
                              {copiedUrl === img.url ? '✓ Copied!' : '📋 Copy Path'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                save(
                                  prev => ({ ...prev, profile: { ...prev.profile, avatarImage: img.url } }),
                                  `${img.name} is now the home page portrait.`
                                )
                              }
                              className="btn btn-primary text-xs py-1.5 px-2.5 justify-center font-mono font-bold"
                            >
                              👤 Set Hero Photo
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 5: PROFILE, HERO AVATAR UPLOAD & CONTACT EDITOR
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="glass-card p-6 sm:p-8 rounded-3xl border border-[--border] space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[--border]">
                    <div>
                      <h2
                        className="text-xl font-extrabold text-[--text]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Profile, Portrait &amp; Contact Information
                      </h2>
                      <p className="text-xs font-semibold text-[--text-muted] mt-0.5">
                        Update your portrait, name, role, statement, bio, stats, and social links.
                      </p>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary text-xs py-2.5 px-6 font-extrabold"
                    >
                      💾 Save Profile Changes
                    </button>
                  </div>

                  {/* Portrait upload */}
                  <div className="p-5 rounded-2xl border border-[--accent-line] bg-[--bg-2] flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[--accent] flex-shrink-0 bg-[--bg]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={profileForm.avatarImage || '/images/professional-mehedi.png'}
                          alt="Hero Avatar Preview"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div>
                        <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                          Portrait
                        </span>
                        <h3 className="text-base font-extrabold text-[--text]">
                          Photo in the round opening on the home page
                        </h3>
                        <p className="text-xs font-semibold text-[--text-muted] mt-0.5">
                          Current path:{' '}
                          <code className="font-mono font-bold text-[--accent]">
                            {profileForm.avatarImage || '/images/professional-mehedi.png'}
                          </code>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                      <input
                        type="text"
                        value={profileForm.avatarImage || '/images/professional-mehedi.png'}
                        onChange={e =>
                          setProfileForm({ ...profileForm, avatarImage: e.target.value })
                        }
                        placeholder="/images/professional-mehedi.png"
                        className="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[--bg] border border-[--border] text-[--text] min-w-[220px]"
                      />
                      <label className="btn btn-primary text-xs py-2.5 px-4 font-extrabold cursor-pointer">
                        {uploadingField === 'hero-avatar'
                          ? '⏳ Uploading...'
                          : '📤 Upload New Hero Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={e => {
                            const f = e.target.files?.[0]
                            if (f) {
                              uploadImageFile(f, 'hero-avatar', url =>
                                setProfileForm(prev => ({ ...prev, avatarImage: url }))
                              )
                            }
                            e.target.value = ''
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        First Name (Hero Headline)
                      </label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={e =>
                          setProfileForm({ ...profileForm, firstName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        Last Name (Hero Headline)
                      </label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={e =>
                          setProfileForm({ ...profileForm, lastName: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        Current Role
                      </label>
                      <input
                        type="text"
                        value={profileForm.currentRole}
                        onChange={e =>
                          setProfileForm({ ...profileForm, currentRole: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        Current Company
                      </label>
                      <input
                        type="text"
                        value={profileForm.currentCompany}
                        onChange={e =>
                          setProfileForm({ ...profileForm, currentCompany: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                      Statement under your name
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.aboutQuote}
                      onChange={e => setProfileForm({ ...profileForm, aboutQuote: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                      Description shown in search results
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.heroBio}
                      onChange={e => setProfileForm({ ...profileForm, heroBio: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        About Heading, First Part
                      </label>
                      <input
                        type="text"
                        value={profileForm.aboutTitle}
                        onChange={e => setProfileForm({ ...profileForm, aboutTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        About Heading, Second Part
                      </label>
                      <input
                        type="text"
                        value={profileForm.aboutHighlight}
                        onChange={e => setProfileForm({ ...profileForm, aboutHighlight: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                        Stats (Label: Value)
                      </label>
                      <textarea
                        rows={4}
                        value={statsText}
                        onChange={e => setStatsText(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[--border]">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <h3 className="text-sm font-mono font-extrabold uppercase tracking-wider text-[--accent]">
                        About Section
                      </h3>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          About Paragraph 1
                        </label>
                        <textarea
                          rows={3}
                          value={profileForm.aboutBio1}
                          onChange={e =>
                            setProfileForm({ ...profileForm, aboutBio1: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          About Paragraph 2
                        </label>
                        <textarea
                          rows={3}
                          value={profileForm.aboutBio2}
                          onChange={e =>
                            setProfileForm({ ...profileForm, aboutBio2: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[--border]">
                    <h3 className="text-sm font-mono font-extrabold uppercase tracking-wider text-[--accent] mb-4">
                      Contact Details &amp; Social Links
                    </h3>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          Public Email
                        </label>
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={e =>
                            setProfileForm({ ...profileForm, email: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          Primary Phone / WhatsApp
                        </label>
                        <input
                          type="text"
                          value={profileForm.phonePrimary}
                          onChange={e =>
                            setProfileForm({ ...profileForm, phonePrimary: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          Location
                        </label>
                        <input
                          type="text"
                          value={profileForm.location}
                          onChange={e =>
                            setProfileForm({ ...profileForm, location: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          LinkedIn URL
                        </label>
                        <input
                          type="text"
                          value={profileForm.linkedin}
                          onChange={e =>
                            setProfileForm({ ...profileForm, linkedin: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          GitHub URL
                        </label>
                        <input
                          type="text"
                          value={profileForm.github}
                          onChange={e =>
                            setProfileForm({ ...profileForm, github: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1.5">
                          X / Twitter URL
                        </label>
                        <input
                          type="text"
                          value={profileForm.twitter}
                          onChange={e =>
                            setProfileForm({ ...profileForm, twitter: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 6: WORK EXPERIENCE MANAGEMENT
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'experience' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2
                        className="text-xl font-extrabold text-[--text]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Manage Work Experience ({db.experiences.length})
                      </h2>
                      <p className="text-xs font-semibold text-[--text-muted]">
                        Add new roles or edit your career timeline.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openNewExpModal}
                      className="btn btn-primary text-xs py-2.5 px-5 font-extrabold"
                    >
                      + Add Experience Role
                    </button>
                  </div>

                  {showExpModal && (
                    <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--accent-line]">
                      <h3 className="text-lg font-extrabold text-[--text] mb-4">
                        {editingExpId !== null ? 'Edit Experience' : 'Add Experience'}
                      </h3>
                      <form onSubmit={handleSaveExperience} className="space-y-4">
                        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Role Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={expForm.role}
                              onChange={e => setExpForm({ ...expForm, role: e.target.value })}
                              className="w-full px-3.5 py-2 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Company *
                            </label>
                            <input
                              type="text"
                              required
                              value={expForm.company}
                              onChange={e => setExpForm({ ...expForm, company: e.target.value })}
                              className="w-full px-3.5 py-2 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Period
                            </label>
                            <input
                              type="text"
                              value={expForm.period}
                              onChange={e => setExpForm({ ...expForm, period: e.target.value })}
                              className="w-full px-3.5 py-2 rounded-xl text-sm font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Type
                            </label>
                            <input
                              type="text"
                              value={expForm.type}
                              onChange={e => setExpForm({ ...expForm, type: e.target.value })}
                              className="w-full px-3.5 py-2 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                            Summary Description
                          </label>
                          <textarea
                            rows={2}
                            value={expForm.description}
                            onChange={e =>
                              setExpForm({ ...expForm, description: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl text-sm font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Key Achievements (one per line)
                            </label>
                            <textarea
                              rows={4}
                              value={expForm.highlightsText}
                              onChange={e =>
                                setExpForm({ ...expForm, highlightsText: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-mono font-extrabold uppercase text-[--text] mb-1">
                              Tech Stack (comma-separated)
                            </label>
                            <textarea
                              rows={4}
                              value={expForm.stackText}
                              onChange={e =>
                                setExpForm({ ...expForm, stackText: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowExpModal(false)}
                            className="btn btn-ghost text-xs py-2 px-4 font-bold"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary text-xs py-2 px-5 font-extrabold"
                          >
                            Save Experience
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="space-y-3">
                    {db.experiences.map(exp => (
                      <div
                        key={exp.id}
                        className="glass-card p-5 rounded-2xl border border-[--border] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-xs font-mono text-[--accent] font-extrabold">
                            {exp.period} • {exp.type}
                          </div>
                          <h3 className="text-base font-extrabold text-[--text]">
                            {exp.role} — <span className="text-[--text-muted]">{exp.company}</span>
                          </h3>
                          <p className="text-xs font-semibold text-[--text-muted] mt-1 line-clamp-2">
                            {exp.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditExpModal(exp)}
                            className="btn btn-ghost text-xs py-1.5 px-3 font-mono font-bold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExperience(exp.id, exp.role)}
                            className="px-3 py-1.5 rounded-lg text-xs font-mono font-extrabold"
                            style={{
                              background: 'rgb(239 68 68 / 0.12)',
                              color: '#dc2626',
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 7: EDUCATION & CERTIFICATIONS
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'education' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass-card p-6 rounded-3xl border border-[--border] space-y-5">
                    <h3 className="text-lg font-extrabold text-[--text]">
                      🎓 Academic Degrees ({db.education.length})
                    </h3>
                    <form onSubmit={handleAddEducation} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Degree (e.g. M.Sc. in CS)"
                          value={eduForm.degree}
                          onChange={e => setEduForm({ ...eduForm, degree: e.target.value })}
                          className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                        <input
                          type="text"
                          placeholder="Period (e.g. 2022 - 2024)"
                          value={eduForm.period}
                          onChange={e => setEduForm({ ...eduForm, period: e.target.value })}
                          className="px-3 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Institution Name"
                        value={eduForm.institution}
                        onChange={e => setEduForm({ ...eduForm, institution: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <input
                        type="text"
                        placeholder="Field of Study"
                        value={eduForm.field}
                        onChange={e => setEduForm({ ...eduForm, field: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <textarea
                        rows={2}
                        placeholder="Description / Honors"
                        value={eduForm.desc}
                        onChange={e => setEduForm({ ...eduForm, desc: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <button
                        type="submit"
                        className="btn btn-primary text-xs py-2 px-4 font-extrabold"
                      >
                        + Add Degree
                      </button>
                    </form>

                    <div className="space-y-2.5 pt-3 border-t border-[--border]">
                      {db.education.map((ed, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-[--bg-2] border border-[--border] flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-extrabold text-[--text]">{ed.degree}</div>
                            <div className="text-xs font-mono font-semibold text-[--text-muted]">
                              {ed.institution} • {ed.period}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEducation(ed)}
                            className="text-xs font-mono font-extrabold text-red-500 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl border border-[--border] space-y-5">
                    <h3 className="text-lg font-extrabold text-[--text]">
                      🏅 Certifications ({db.certifications.length})
                    </h3>
                    <form onSubmit={handleAddCert} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Certification Name"
                        value={certForm.name}
                        onChange={e => setCertForm({ ...certForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Issuer (e.g. DeepLearning.AI)"
                          value={certForm.issuer}
                          onChange={e => setCertForm({ ...certForm, issuer: e.target.value })}
                          className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                        <input
                          type="text"
                          placeholder="Year (e.g. 2026)"
                          value={certForm.year}
                          onChange={e => setCertForm({ ...certForm, year: e.target.value })}
                          className="px-3 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="btn btn-primary text-xs py-2 px-4 font-extrabold"
                      >
                        + Add Certification
                      </button>
                    </form>

                    <div className="space-y-2.5 pt-3 border-t border-[--border]">
                      {db.certifications.map((c, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-[--bg-2] border border-[--border] flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-extrabold text-[--text]">{c.name}</div>
                            <div className="text-xs font-mono font-semibold text-[--text-muted]">
                              {c.issuer} • {c.year}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteCert(c)}
                            className="text-xs font-mono font-extrabold text-red-500 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 8: SKILLS & PROFICIENCIES
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'skills' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="glass-card p-6 rounded-3xl border border-[--border] space-y-5">
                    <h3 className="text-lg font-extrabold text-[--text]">
                      ⚡ Core Skills ({db.proficiencies.length})
                    </h3>
                    <p className="text-xs text-[--text-muted]">
                      Percentages are kept here but not shown on the site. The Toolbox section lists the categories.
                    </p>
                    <form onSubmit={handleAddProficiency} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Skill Name (e.g. LangGraph & Multi-Agent)"
                        value={newSkillName}
                        onChange={e => setNewSkillName(e.target.value)}
                        className="flex-1 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <input
                        type="number"
                        min={10}
                        max={100}
                        value={newSkillLevel}
                        onChange={e => setNewSkillLevel(Number(e.target.value))}
                        className="w-20 px-3 py-2.5 rounded-xl text-xs font-mono font-bold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <button
                        type="submit"
                        className="btn btn-primary text-xs py-2 px-4 font-extrabold"
                      >
                        + Add
                      </button>
                    </form>

                    <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                      {db.proficiencies.map(p => (
                        <div
                          key={p.name}
                          className="p-3 rounded-xl bg-[--bg-2] border border-[--border] flex items-center justify-between"
                        >
                          <span className="text-xs font-extrabold text-[--text]">
                            {p.name} ({p.level}%)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteProficiency(p.name)}
                            className="text-xs font-mono font-extrabold text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card p-6 rounded-3xl border border-[--border] space-y-5">
                    <h3 className="text-lg font-extrabold text-[--text]">
                      🗂️ Skill Category Cards ({db.skillCategories.length})
                    </h3>
                    <form onSubmit={handleAddSkillCategory} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Category Title (e.g. LLM & Agentic AI)"
                        value={newCatTitle}
                        onChange={e => setNewCatTitle(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <input
                        type="text"
                        placeholder="Comma-separated skills (LangGraph, CrewAI, AutoGen...)"
                        value={newCatSkills}
                        onChange={e => setNewCatSkills(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl text-xs font-mono font-semibold bg-[--bg-2] border border-[--border] text-[--text]"
                      />
                      <button
                        type="submit"
                        className="btn btn-primary text-xs py-2 px-4 font-extrabold"
                      >
                        + Add Category Card
                      </button>
                    </form>

                    <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                      {db.skillCategories.map(cat => (
                        <div
                          key={cat.title}
                          className="p-3.5 rounded-xl bg-[--bg-2] border border-[--border] flex items-start justify-between gap-3"
                        >
                          <div>
                            <div className="text-xs font-extrabold text-[--text]">{cat.title}</div>
                            <div className="text-xs font-mono font-semibold text-[--text-muted] mt-1">
                              {cat.skills.join(' • ')}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSkillCategory(cat.title)}
                            className="text-xs font-mono font-extrabold text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════
                  TAB 9: STORAGE & BACKUP
                 ═══════════════════════════════════════════════════════════ */}
              {activeTab === 'database' && (
                <div className="glass-card p-6 sm:p-8 rounded-3xl border border-[--border] space-y-6">
                  {storage && <StorageHelp storage={storage} />}

                  <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[--border]">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="btn btn-primary text-xs py-3 px-5 font-extrabold"
                    >
                      ⬇ Download local-db.json
                    </button>

                    <label className="btn btn-ghost text-xs py-3 px-5 font-mono font-bold cursor-pointer">
                      📂 Import local-db.json
                      <input
                        type="file"
                        accept="application/json"
                        onChange={handleImportJson}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          !window.confirm(
                            'Replace all content with the version built into the code? Every edit made in this admin goes away.'
                          )
                        )
                          return
                        const res = await resetToDefaults()
                        if (res.ok) {
                          notify('info', 'All content is back to the version built into the code.')
                        } else {
                          notify('error', res.error || 'Failed to reset database.')
                          if (res.status === 401) setIsAuthenticated(false)
                        }
                      }}
                      className="px-4 py-3 rounded-xl text-xs font-mono font-extrabold ml-auto"
                      style={{
                        background: 'rgb(239 68 68 / 0.14)',
                        border: '1.5px solid rgb(239 68 68 / 0.4)',
                        color: '#dc2626',
                      }}
                    >
                      ⚠️ Reset to Factory Defaults
                    </button>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  )
}
