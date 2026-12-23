import type { PortfolioDatabase } from '@/data/defaultDb'

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g
const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i
const SAFE_CSS_VAR_RE = /^var\(--[a-zA-Z0-9-]+\)$/
const SAFE_HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/

export function safeHref(
  raw: unknown,
  options: { allowMailto?: boolean; allowTel?: boolean; allowHash?: boolean } = {}
): string {
  if (typeof raw !== 'string') return '#'
  const cleaned = raw.replace(CONTROL_CHARS_RE, '').trim()
  if (!cleaned) return '#'

  if (options.allowHash && cleaned.startsWith('#')) {
    return /^#[A-Za-z0-9_-]+$/.test(cleaned) ? cleaned : '#'
  }

  // Allow safe single-slash relative paths, rejecting protocol-relative //
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned
  }

  try {
    const parsed = new URL(cleaned)
    const protocol = parsed.protocol.toLowerCase()
    if (protocol === 'https:' || protocol === 'http:') {
      return parsed.href
    }
    if (options.allowMailto && protocol === 'mailto:') {
      return cleaned
    }
    if (options.allowTel && protocol === 'tel:') {
      return cleaned
    }
    return '#'
  } catch {
    return '#'
  }
}

export function safeImageSrc(
  raw: unknown,
  fallback = '/images/professional-mehedi.png'
): string {
  if (typeof raw !== 'string') return fallback
  const cleaned = raw.replace(CONTROL_CHARS_RE, '').trim()
  if (!cleaned) return fallback

  if (cleaned.startsWith('/') && !cleaned.startsWith('//') && !cleaned.includes('..')) {
    return cleaned
  }

  if (SAFE_DATA_IMAGE_RE.test(cleaned)) {
    return cleaned
  }

  try {
    const parsed = new URL(cleaned)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href
    }
    return fallback
  } catch {
    return fallback
  }
}

/**
 * True for images uploaded in the admin. Stock photo links and the default portrait are not
 * evidence of a project or article, so public pages leave them out.
 */
export const isOwnImage = (src: string): boolean =>
  /^(\/images\/|data:image\/)/.test(src) && !src.endsWith('professional-mehedi.png')

export function safeCssColor(raw: unknown, fallback = 'var(--accent)'): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (SAFE_CSS_VAR_RE.test(trimmed) || SAFE_HEX_COLOR_RE.test(trimmed)) {
    return trimmed
  }
  return fallback
}

/**
 * Prevents CSV formula injection (CWE-1236) by neutralizing leading trigger
 * characters (=, +, -, @, tab, carriage return) and quoting every cell.
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/\u0000/g, '')
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  return `"${str.replace(/"/g, '""')}"`
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

export function hasPrototypePollutionKey(value: unknown, depth = 0): boolean {
  if (depth > 15 || value === null || typeof value !== 'object') {
    return false
  }
  if (Array.isArray(value)) {
    return value.some(item => hasPrototypePollutionKey(item, depth + 1))
  }
  for (const key of Object.keys(value as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) return true
    if (hasPrototypePollutionKey((value as Record<string, unknown>)[key], depth + 1)) {
      return true
    }
  }
  return false
}

export function validatePortfolioDb(
  input: unknown
): { ok: true; data: PortfolioDatabase } | { ok: false; error: string } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Database payload must be a JSON object.' }
  }
  if (hasPrototypePollutionKey(input)) {
    return { ok: false, error: 'Invalid keys detected in database payload.' }
  }

  const db = input as PortfolioDatabase
  if (
    !db.profile ||
    typeof db.profile !== 'object' ||
    !Array.isArray(db.projects) ||
    !Array.isArray(db.blogs) ||
    !Array.isArray(db.experiences) ||
    !Array.isArray(db.education) ||
    !Array.isArray(db.certifications) ||
    !Array.isArray(db.proficiencies) ||
    !Array.isArray(db.skillCategories)
  ) {
    return { ok: false, error: 'Invalid database schema.' }
  }

  if (db.projects.length > 200 || db.blogs.length > 200 || db.experiences.length > 100) {
    return { ok: false, error: 'Database collection exceeds maximum allowed entries.' }
  }

  const sanitized: PortfolioDatabase = {
    ...db,
    profile: {
      ...db.profile,
      avatarImage: db.profile.avatarImage
        ? safeImageSrc(db.profile.avatarImage, '/images/professional-mehedi.png')
        : '/images/professional-mehedi.png',
      aboutImage: safeImageSrc(
        db.profile.aboutImage,
        'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=85&auto=format'
      ),
      currentCompanyUrl: safeHref(db.profile.currentCompanyUrl),
      linkedin: safeHref(db.profile.linkedin),
      github: safeHref(db.profile.github),
      twitter: safeHref(db.profile.twitter),
      facebook: safeHref(db.profile.facebook),
    },
    projects: db.projects.map(p => ({
      ...p,
      image: safeImageSrc(p.image),
      gallery: Array.isArray(p.gallery) ? p.gallery.map(g => safeImageSrc(g)) : [],
      github: safeHref(p.github),
      live: safeHref(p.live),
    })),
    blogs: db.blogs.map(b => ({
      ...b,
      image: safeImageSrc(b.image),
    })),
    experiences: db.experiences.map(e => ({
      ...e,
      tone: safeCssColor(e.tone, 'var(--accent)'),
      companyUrl: e.companyUrl ? safeHref(e.companyUrl) : undefined,
    })),
    education: db.education.map(ed => ({
      ...ed,
      tone: safeCssColor(ed.tone, 'var(--c-1)'),
    })),
    skillCategories: db.skillCategories.map(sc => ({
      ...sc,
      tone: safeCssColor(sc.tone, 'var(--accent)'),
    })),
  }

  return { ok: true, data: sanitized }
}
