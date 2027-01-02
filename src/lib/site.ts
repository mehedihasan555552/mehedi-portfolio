import type { StaticImageData } from 'next/image'

/** The bundler returns a plain URL for AVIF files and an object for other formats. */
export const assetUrl = (asset: StaticImageData | string) => (typeof asset === 'string' ? asset : asset.src)

export const SITE_URL = 'https://mehediswpu.vercel.app'

/** Dates and times on the site are the ones of its owner. */
export const TIME_ZONE = 'Asia/Dhaka'

/** Set by the backend when someone signs in to the admin. */
export const SESSION_COOKIE = 'portfolio_session'
/** Left in a browser that has signed in to the admin before. It opens nothing, but strangers cannot lock that browser out. */
export const DEVICE_COOKIE = 'portfolio_device'

/** Sections of the home page, in the order they appear. `nav` marks the ones in the header. */
export const SECTIONS = [
  { id: 'experience', label: 'Experience', nav: true },
  { id: 'projects', label: 'Work', nav: true },
  { id: 'architecture', label: 'Architecture', nav: true },
  { id: 'skills', label: 'Toolbox', nav: false },
  { id: 'blog', label: 'Writing', nav: true },
  { id: 'education', label: 'Education', nav: false },
  { id: 'contact', label: 'Contact', nav: true },
]
