/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development'

/** Uploads are served by Supabase. Only this project's own public files are allowed, not all of supabase.co. */
const supabase = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null
const mediaRoot = supabase && new URL('/storage/v1/object/public/', supabase)
const mediaOrigin = supabase ? ` ${supabase.origin}` : ''
/** The host name that Supabase has for sending files. The backend uses the same one. */
const uploadOrigin = mediaOrigin.replace(/^( https:\/\/\w+)\.supabase\.co$/, '$1.storage.supabase.co')

const csp = ({ script = '', connect = '' }) =>
  [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}${script}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src 'self' data: blob: https://images.unsplash.com${mediaOrigin}`,
    `connect-src 'self'${connect}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ')

const reb2b = ' https://ddwl4m2hdecbv.cloudfront.net'
const publicCsp = csp({ script: reb2b, connect: reb2b })
/** Large files go from the admin straight to Supabase, so it is the one other place it may talk to. */
const adminCsp = csp({ connect: uploadOrigin })

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  env: {
    NEXT_PUBLIC_MEDIA_ROOT: mediaRoot?.href ?? '',
  },

  // AVIF files are already sized and compressed (npm run images), so only their URL is needed.
  turbopack: {
    rules: { '*.avif': { type: 'asset' } },
  },

  outputFileTracingIncludes: {
    '/**': ['./src/assets/portrait-760.webp'],
  },

  experimental: {
    // The largest upload that passes through src/proxy.ts is an image of 20 MB.
    proxyClientMaxBodySize: '21mb',
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      ...(mediaRoot ? [new URL('**', mediaRoot)] : []),
    ],
    // For Supabase running on this computer (supabase start).
    dangerouslyAllowLocalIP: ['localhost', '127.0.0.1'].includes(supabase?.hostname),
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 604800,
  },

  async redirects() {
    return [{ source: '/visitors', destination: '/admin/visitors', permanent: false }]
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: publicCsp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: adminCsp },
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, max-age=0' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/fonts/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
