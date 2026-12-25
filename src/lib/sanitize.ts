const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g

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

/** Set by next.config.js from SUPABASE_URL. Only images from this address can be shown and optimised. */
export const MEDIA_ROOT = process.env.NEXT_PUBLIC_MEDIA_ROOT || null

/**
 * True for images uploaded in the admin. Stock photo links and the default portrait are not
 * evidence of a project or article, so public pages leave them out.
 */
export const isOwnImage = (src: string): boolean =>
  (/^\/(images|media)\//.test(src) || (MEDIA_ROOT !== null && src.startsWith(MEDIA_ROOT))) &&
  !src.endsWith('professional-mehedi.png')
