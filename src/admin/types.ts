import type { BlogPost } from '@/data/blogs'
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillCategory,
} from '@/data/defaultDb'

/**
 * What the backend sends has every field, if only an empty one. `updatedAt` goes back with each save, so the
 * backend notices when somebody else saved first.
 */
type Stored<T> = Required<T> & { updatedAt: string }

/** The content lists, under the names that the API's addresses use. */
export interface Lists {
  blogs: Stored<BlogPost>
  projects: Stored<ProjectItem>
  experiences: Stored<ExperienceItem>
  education: Stored<EducationItem & { id: number }>
  certifications: Stored<CertificationItem & { id: number }>
  skillCategories: Stored<SkillCategory & { id: number }>
}

export type Kind = keyof Lists
export type Profile = Stored<ProfileData>
export type Content = { [K in Kind]: Lists[K][] } & { profile: Profile }

export interface Media {
  id: number
  kind: 'image' | 'file'
  name: string
  alt: string
  url: string
  contentType: string
  size: number
  width: number | null
  height: number | null
  createdAt: string
}

export interface Message {
  id: number
  name: string
  email: string
  subject: string
  body: string
  createdAt: string
  read: boolean
  emailed: boolean
  /** Why the email was refused. Empty when it was sent, or when email is not set up. */
  emailProblem: string
}

export interface Visitor {
  id: number
  network: string
  city: string
  region: string
  countryCode: string
  timezone: string
  deviceType: string
  os: string
  browser: string
  screen: string
  language: string
  referrer: string
  pages: string[]
  views: number
  visits: number
  firstSeen: string
  lastActive: string
}

export interface Counts {
  visitors: number
  views: number
}

export interface Ranked {
  name: string
  count: number
}

export interface Statistics {
  days: (Counts & { date: string })[]
  recent: Counts
  before: Counts
  allTime: Counts
  pages: Ranked[]
  countries: Ranked[]
  referrers: Ranked[]
  devices: Ranked[]
}

export interface Revision {
  id: number
  summary: string
  createdAt: string
}

export interface State {
  email: string
  content: Content
  /** Newest first. The first one is what the site shows. */
  revisions: Revision[]
  media: Media[]
  messages: Message[]
  statistics: Statistics
  visitors: Visitor[]
  /** The number of readers of each article, by its address. */
  readers: Record<string, number>
  services: {
    database: { supabase: boolean; where: string }
    files: { supabase: boolean; where: string }
    email: boolean
    /** Settings of the backend that are still empty, so something is only kept on its own computer. */
    missing: string[]
  }
}

/** The answer to every change of the content. */
export interface Saved<T = null> {
  item: T
  revision: Revision
  /** The revision that an undo goes back to. */
  before: number
  /** False when the site could not be told. It then notices within minutes. */
  live: boolean
}
