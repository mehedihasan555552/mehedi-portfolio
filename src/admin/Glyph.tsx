/** Each part of the admin has its own opening in the wall. The one you are in is lit. */
const SHAPES = {
  overview: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z',
  articles: 'M2 3h16v3.2H2zM2 8.4h16v3.2H2zM2 13.8h9.5V17H2z',
  projects: 'M2 2h4.4v16H2zM7.8 2h4.4v16H7.8zM13.6 2H18v16h-4.4z',
  experience: 'M2 3h8v3.2H2zM5 8.4h11v3.2H5zM10.5 13.8H18V17h-7.5z',
  education: 'M3.5 18V8.5a6.5 6.5 0 0 1 13 0V18Z',
  skills:
    'M4 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM16 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM16 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM16 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  profile: 'M10 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2.5 18a7.5 7.5 0 0 1 15 0Z',
  media: 'M14.5 2.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6ZM1.5 17.5 7.5 6l6 11.5ZM11.8 11.2l1.9-3L18.5 17.5h-3.4Z',
  visitors: 'M2 11h4.4v7H2zM7.8 6.5h4.4V18H7.8zM13.6 2H18v16h-4.4z',
  notifications: 'M10 1.5a6.2 6.2 0 0 0-6.2 6.2v4L2 14.5h16l-1.800-2.800v-4A6.200 6.200 0 0 0 10 1.500ZM7.300 16h5.400a2.700 2.700 0 0 1-5.400 0Z',
  messages: 'M1.5 3.5h17L10 10.7ZM1.5 6v10.5h17V6L10 13.3Z',
  storage: 'M2 18v-4.8h5.3V8.4h5.4V3.6H18V18Z',
  account: 'M6.2 5a5 5 0 1 0 4.7 6.7h2v3h2.9v-3H18.5V8.3h-7.6A5 5 0 0 0 6.2 5Zm0 3.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z',
}

export type GlyphName = keyof typeof SHAPES

export default function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg className="glyph" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d={SHAPES[name]} fillRule="evenodd" />
    </svg>
  )
}
