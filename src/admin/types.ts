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

/** What is known about one browser. The address is cut off before it is stored. */
interface Known {
  id: number
  kind: 'person' | 'robot' | 'owner'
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
  source: string
  firstSeen: string
  lastActive: string
}

export interface Visitor extends Known {
  pages: string[]
  views: number
  visits: number
  seconds: number
}

/** Somebody who has the site open at this moment. */
export interface Present extends Known {
  page: string
  pageSince: string
  since: string
  views: number
}

export interface Action {
  kind: 'link' | 'email' | 'phone' | 'file' | 'copy' | 'message'
  label: string
  target: string
}

export interface Visit {
  id: number
  at: string
  until: string
  city: string
  countryCode: string
  network: string
  source: string
  campaign: string
  pages: { path: string; at: string; seconds: number; depth: number; actions: Action[] }[]
}

/** One person with everything they did, the latest visit first. */
export interface Journey extends Known {
  visits: Visit[]
}

export type Who = 'people' | 'robots' | 'mine'
export type Period = 'today' | '7d' | '30d' | '90d' | '12m'

export interface Counts {
  visitors: number
  views: number
}

export interface Totals extends Counts {
  visits: number
  /** Visits that ended on their first page. */
  single: number
  /** How long a visit takes on average. */
  seconds: number
  /** Visitors who came for the first time. */
  fresh: number
}

export interface Ranked {
  name: string
  count: number
}

export interface Statistics {
  period: Period
  unit: 'hour' | 'day' | 'month'
  points: (Counts & { at: string })[]
  now: Totals
  before: Totals | null
  allTime: Counts
  /** Who is not counted in any of these numbers. */
  hidden: { robots: number; owner: number }
  pages: (Ranked & { people: number; seconds: number; finished: number | null })[]
  entries: Ranked[]
  sources: Ranked[]
  campaigns: Ranked[]
  countries: Ranked[]
  /** As in "Dhaka|BD". */
  cities: Ranked[]
  devices: Ranked[]
  systems: Ranked[]
  browsers: Ranked[]
  languages: Ranked[]
  clicks: (Action & { count: number })[]
  /** Visits by weekday, from Monday, and hour. */
  hours: number[][]
  places: { lat: number; lon: number; city: string; countryCode: string; count: number }[]
}

interface From {
  network: string
  city: string
  countryCode: string
  os: string
  browser: string
  at: string
}

export interface Security {
  sessions: (From & { key: string; until: string; here: boolean })[]
  signIns: (From & { id: number; ok: boolean; locked: boolean; door: 'website' | 'django' })[]
}

export type Topic = 'visits' | 'sign_ins' | 'messages' | 'changes' | 'summary'

export interface Notifications {
  connected: boolean
  channel: string
  topics: Record<Topic, boolean>
  /** Why Discord did not take the latest message. */
  problem: string
  sentAt: string | null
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
  /** The last thirty days. */
  statistics: Statistics
  visitors: Visitor[]
  present: Present[]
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
