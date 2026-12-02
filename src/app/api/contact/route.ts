import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { getClientIp, verifySameOrigin } from '@/lib/auth'

const MAX_CONTACT_BODY_BYTES = 16 * 1024 // 16 KB
const CONTACT_RATE_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const MAX_CONTACT_PER_WINDOW = 5

const globalForContact = globalThis as unknown as {
  __mehediContactRateMap?: Map<string, { count: number; windowStart: number }>
}
const contactRateMap =
  globalForContact.__mehediContactRateMap ??
  new Map<string, { count: number; windowStart: number }>()
globalForContact.__mehediContactRateMap = contactRateMap

function allowContactSubmission(ip: string): {
  allowed: boolean
  retryAfterSeconds?: number
} {
  const now = Date.now()
  if (contactRateMap.size > 5000) {
    for (const [key, bucket] of contactRateMap.entries()) {
      if (now - bucket.windowStart > CONTACT_RATE_WINDOW_MS) {
        contactRateMap.delete(key)
      }
    }
  }

  const bucket = contactRateMap.get(ip)
  if (!bucket || now - bucket.windowStart > CONTACT_RATE_WINDOW_MS) {
    contactRateMap.set(ip, { count: 1, windowStart: now })
    return { allowed: true }
  }

  if (bucket.count >= MAX_CONTACT_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(
        (CONTACT_RATE_WINDOW_MS - (now - bucket.windowStart)) / 1000
      ),
    }
  }

  bucket.count += 1
  return { allowed: true }
}

function stripHeaderControls(val: string, maxLen: number): string {
  return val.replace(/[\u0000-\u001F\u007F\r\n]/g, ' ').trim().slice(0, maxLen)
}

function stripUnsafeControls(val: string, maxLen: number): string {
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen)
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]{2,}$/

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { ok: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    )
  }

  const clientIp = getClientIp(request)
  const rate = allowContactSubmission(clientIp)
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many messages sent. Please try again in ${rate.retryAfterSeconds ?? 900} seconds.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds ?? 900) },
      }
    )
  }

  let parsedBody: Record<string, unknown> | null = null
  try {
    const rawText = await request.text()
    if (Buffer.byteLength(rawText, 'utf8') > MAX_CONTACT_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Message payload exceeds 16 KB limit.' },
        { status: 413 }
      )
    }
    const json = JSON.parse(rawText)
    if (!json || typeof json !== 'object' || Array.isArray(json)) {
      return NextResponse.json(
        { ok: false, error: 'Invalid request payload.' },
        { status: 400 }
      )
    }
    parsedBody = json as Record<string, unknown>
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON request body.' },
      { status: 400 }
    )
  }

  // Honeypot field: silently succeed for bots without sending email
  if (typeof parsedBody.hp === 'string' && parsedBody.hp.trim().length > 0) {
    return NextResponse.json({ ok: true })
  }

  const rawName = typeof parsedBody.name === 'string' ? parsedBody.name : ''
  const rawEmail = typeof parsedBody.email === 'string' ? parsedBody.email : ''
  const rawSubject = typeof parsedBody.subject === 'string' ? parsedBody.subject : ''
  const rawMessage = typeof parsedBody.message === 'string' ? parsedBody.message : ''

  const name = stripHeaderControls(rawName, 100)
  const email = stripHeaderControls(rawEmail, 254).toLowerCase()
  const subject =
    stripHeaderControls(rawSubject, 150) || 'New Portfolio Contact Inquiry'
  const message = stripUnsafeControls(rawMessage, 5000)

  if (name.length < 2) {
    return NextResponse.json(
      { ok: false, error: 'Please enter your name (at least 2 characters).' },
      { status: 400 }
    )
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid email address.' },
      { status: 400 }
    )
  }
  if (message.length < 10) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a message (at least 10 characters).' },
      { status: 400 }
    )
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  const fromAddress = process.env.RESEND_FROM_EMAIL?.trim()
  const toAddress =
    process.env.CONTACT_TO_EMAIL?.trim() || 'mehedihasan555552@gmail.com'

  if (!apiKey || !fromAddress) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Email service is not configured yet. Please set RESEND_API_KEY and a verified RESEND_FROM_EMAIL.',
      },
      { status: 503 }
    )
  }

  const resend = new Resend(apiKey)

  const escapedName = escapeHtml(name)
  const escapedEmail = escapeHtml(email)
  const escapedSubject = escapeHtml(subject)
  const escapedMessage = escapeHtml(message).replace(/\n/g, '<br />')

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; background: #0a1410; color: #e6f4ee; border-radius: 12px; border: 1px solid #1e3a2f;">
      <h2 style="margin: 0 0 16px; color: #3ddc84; font-size: 20px;">New Portfolio Message</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #94b3a6; width: 90px;"><strong>Name:</strong></td>
          <td style="padding: 8px 0; color: #ffffff;">${escapedName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #94b3a6;"><strong>Email:</strong></td>
          <td style="padding: 8px 0; color: #3ddc84;">${escapedEmail}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #94b3a6;"><strong>Subject:</strong></td>
          <td style="padding: 8px 0; color: #ffffff;">${escapedSubject}</td>
        </tr>
      </table>
      <div style="padding: 16px; background: #060d0a; border-radius: 8px; border: 1px solid #1a3128; font-size: 14px; line-height: 1.6; color: #d8ebe3;">
        ${escapedMessage}
      </div>
    </div>
  `.trim()

  const text = [
    'New Portfolio Message',
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    '',
    message,
  ].join('\n')

  const idempotencyKey = `contact-form/${crypto.randomUUID()}`

  const { data, error } = await resend.emails.send(
    {
      from: fromAddress,
      to: [toAddress],
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      html,
      text,
      tags: [{ name: 'source', value: 'portfolio_contact_form' }],
    },
    { idempotencyKey }
  )

  if (error) {
    console.error('Resend send error:', error)
    return NextResponse.json(
      { ok: false, error: 'Unable to send message right now. Please try again later.' },
      { status: 502 }
    )
  }

  return NextResponse.json({
    ok: true,
    id: data?.id ?? null,
  })
}
