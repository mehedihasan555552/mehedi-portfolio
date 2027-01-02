import { Line, PATHS as SHARED } from '@/components/Icon'

/** The icons that only the admin needs, on the same grid as the site's. */
const PATHS = {
  ...SHARED,
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  undo: 'M4 9h10a5.5 5.5 0 0 1 0 11H8M8 5 4 9l4 4',
  redo: 'M20 9H10a5.5 5.5 0 0 0 0 11h6M16 5l4 4-4 4',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  phone: 'M7 3h10v18H7zM11 18h2',
  laptop: 'M5 5h14v10H5zM2.5 19h19',
  mail: 'M3.5 6h17v12h-17zM3.5 7l8.5 6 8.5-6',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  leave: 'M14 5V4H5v16h9v-1M10 12h11M17 8l4 4-4 4',
  heading: 'M6 5v14M18 5v14M6 12h12',
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z',
  italic: 'M10 5h7M7 19h7M14 5l-4 14',
  strike: 'M4 12h16M16 8c-.3-2-1.9-3.2-4.1-3.2-2.3 0-4 1.2-4 3.1 0 1.700 1.100 2.500 2.600 3.100M8 15.800c.300 2.100 1.900 3.400 4.200 3.400s4-1.200 4-3.200c0-.8-.2-1.500-.6-2',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  numbers: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 15.2c.2-.8 2.3-1.1 2.3.3 0 1.2-2.3 1.7-2.3 3h2.4',
  quote: 'M9.5 7C6.5 8 5 10 5 13v4h4.5v-4.5H7.3M18.5 7c-3 1-4.5 3-4.5 6v4h4.5v-4.5h-2.2',
  code: 'M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5',
  image: 'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 3-3 5 5M15.5 8.5h.01',
  table: 'M4 5h16v14H4zM4 10h16M10 10v9',
  diagram: 'M9 4h6v5H9zM3 15h6v5H3zM15 15h6v5h-6zM12 9v3M6 15v-3h12v3',
} as const

export type IconName = keyof typeof PATHS

export default function Icon({ name, size }: { name: IconName; size?: number }) {
  return <Line d={PATHS[name]} size={size} />
}
