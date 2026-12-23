import 'server-only'
import { constants } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { DEFAULT_DB, type PortfolioDatabase } from '@/data/defaultDb'
import { CONTENT_FILE, LOCAL_DB_PATH, parseDb, readPortfolioDb, TMP_DB_PATH } from '@/lib/content'
import { ConflictError, contentRepo, GitHubError, readRepoFile, versionOf, writeRepoFile } from '@/lib/github'

/**
 * Where the admin's saves go:
 * - `github`: committed to the repository. Permanent.
 * - `project`: written to the project folder, on a computer or a normal server. Permanent there.
 * - `temporary`: written to /tmp, because the project folder is read-only and no token is set.
 */
export type StorageKind = 'github' | 'project' | 'temporary'

export interface StorageStatus {
  kind: StorageKind
  repo?: string
  branch?: string
  tokenExpires?: string | null
  /** Something the site owner has to fix or know, ready to show. */
  problem?: string
}

const projectIsWritable = () =>
  fs.access(/*turbopackIgnore: true*/ path.dirname(LOCAL_DB_PATH), constants.W_OK).then(
    () => true,
    () => false
  )

const projectVersion = () =>
  fs.readFile(/*turbopackIgnore: true*/ LOCAL_DB_PATH).then(versionOf, () => null)

export interface AdminContent {
  data: PortfolioDatabase
  /** False while only the built-in content exists. */
  saved: boolean
  /** Names the copy the admin is editing, so a save can tell if it changed since. Null: no copy yet. */
  version?: string | null
  storage: StorageStatus
}

/** The newest content, straight from where it is stored. The live pages may still show the last build. */
export async function loadForAdmin(): Promise<AdminContent> {
  let storage: StorageStatus = { kind: 'github' }
  try {
    const repo = contentRepo()
    if (!repo) {
      const kind = (await projectIsWritable()) ? 'project' : 'temporary'
      const data = await readPortfolioDb()
      return {
        data,
        saved: data !== DEFAULT_DB,
        ...(kind === 'project' && { version: await projectVersion() }),
        storage: { kind },
      }
    }

    storage = { kind: 'github', repo: repo.name, branch: repo.branch }
    const { file, tokenExpires } = await readRepoFile(repo, CONTENT_FILE)
    storage.tokenExpires = tokenExpires
    const data = file && parseDb(file.data.toString('utf8'))
    if (file && !data) {
      storage.problem = `${CONTENT_FILE} on GitHub is damaged, so this is the last published version. Saving will repair it.`
    }
    const shown = data ?? (await readPortfolioDb())
    return { data: shown, saved: shown !== DEFAULT_DB, version: file?.version ?? null, storage }
  } catch (error) {
    if (!(error instanceof GitHubError)) throw error
    const data = await readPortfolioDb()
    return { data, saved: data !== DEFAULT_DB, storage: { ...storage, problem: error.message } }
  }
}

const SECTIONS: Record<keyof PortfolioDatabase, string> = {
  profile: 'profile',
  projects: 'projects',
  blogs: 'articles',
  experiences: 'experience',
  education: 'education',
  certifications: 'certificates',
  educationStats: 'education',
  proficiencies: 'skills',
  skillCategories: 'skills',
  specializations: 'skills',
}

/** "Update articles and profile from the admin", so the history on GitHub reads well. */
function commitMessage(before: PortfolioDatabase, after: PortfolioDatabase) {
  const keys = Object.keys(SECTIONS) as (keyof PortfolioDatabase)[]
  const changed = keys.filter(k => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map(k => SECTIONS[k])
  return `Update ${new Intl.ListFormat('en').format(new Set(changed)) || 'content'} from the admin`
}

/**
 * Saves everything as one file. `base` is the version the edit started from. If the stored copy is
 * no longer that version, nothing is written and a ConflictError is thrown. Pass 'any' to overwrite.
 */
export async function saveContent(
  db: PortfolioDatabase,
  base: string | null | undefined
): Promise<{ kind: StorageKind; version?: string | null }> {
  const json = Buffer.from(`${JSON.stringify(db, null, 2)}\n`)

  const repo = contentRepo()
  if (repo) {
    const { file } = await readRepoFile(repo, CONTENT_FILE)
    const version = file?.version ?? null
    if (base !== 'any' && base !== version) throw new ConflictError('This content changed somewhere else in the meantime.')
    if (version === versionOf(json)) return { kind: 'github', version }
    // Parsing also cleans the built-in content the way `db` was cleaned, so only real changes differ.
    const before = parseDb(file?.data.toString('utf8') ?? JSON.stringify(DEFAULT_DB)) ?? DEFAULT_DB
    return { kind: 'github', version: await writeRepoFile(repo, CONTENT_FILE, json, commitMessage(before, db), version) }
  }

  if (await projectIsWritable()) {
    if (base !== undefined && base !== 'any' && base !== (await projectVersion())) {
      throw new ConflictError('This content changed somewhere else in the meantime.')
    }
    await fs.writeFile(/*turbopackIgnore: true*/ LOCAL_DB_PATH, json)
    return { kind: 'project', version: versionOf(json) }
  }

  await fs.writeFile(/*turbopackIgnore: true*/ TMP_DB_PATH, json)
  return { kind: 'temporary' }
}
