# Mehedi Hasan: portfolio and admin

Personal site built with Next.js 16 and React 19. Public pages are prerendered as plain HTML and use very little
JavaScript. Content is edited at `/admin` and stored as one JSON file.

## Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run images` | Rebuilds the small copies of the portrait and campus photo. Run it after replacing either file in `public/images/` |
| `npm run icons` | Redraws every favicon and app icon from the monogram |

## Settings

Copy `.env.example` to `.env.local` and fill it in. Set the same values in Vercel.

| Variable | Needed for |
| --- | --- |
| `ADMIN_EMAIL` | Signing in to `/admin` and `/visitors` |
| `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH` | Signing in |
| `ADMIN_SESSION_SECRET` | Signing in. At least 32 random characters, for example from `openssl rand -hex 32` |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Email from the contact form |
| `CONTENT_GITHUB_TOKEN` | Permanent saves on the live site. Set it in Vercel only: see "Editing content" |

## Editing content

Open `/admin`, or press ⌘K (Ctrl+K on Windows) on any page and choose "Open the admin". Articles, projects,
profile and contact details, experience, education, skills and images are all edited there.

**On your computer**, a save is written to `src/data/local-db.json`. Commit that file and push to publish it.
Until it exists, the site shows the built-in content in `src/data/defaultDb.ts`, `projects.ts` and `blogs.ts`.

**On the live site**, a save becomes a commit in this repository, and Vercel rebuilds the site from it. This needs a
GitHub access token, set up once:

1. [Create the token](https://github.com/settings/personal-access-tokens/new?name=Portfolio+admin&description=Saves+edits+made+in+the+portfolio+admin&expires_in=366&contents=write).
   The form is already filled in. Under "Repository access", choose "Only select repositories" and pick this one.
2. In Vercel, open the project's environment variables. Add `CONTENT_GITHUB_TOKEN` with the token as its value, for
   Production, and tick "Enable access to System Environment Variables".
3. Redeploy. The Vercel project has to be connected to this repository.

Saves go to the branch the live site is built from. Run `git pull` before working on your computer, so you have them.
The token lasts a year, and the admin warns you two weeks before it expires. Without a token, the admin still works on
the live site, but warns that edits do not last.

**Images** can be up to 5 MB, or 4.5 MB on Vercel. They are resized to at most 1600 px, stored as WebP, and stripped of
camera data.
Project screenshots and article covers appear on their pages once you upload them. Links to stock photos are not shown.

**The four system diagrams** on the home page live in `src/data/architecture.ts` and are not part of the admin.

## Visitor log

`/visitors` lists who opened the site. Addresses are shortened before they are stored (203.0.113.7 becomes 203.0.113.x),
so nobody's full address is ever kept. The log is `src/data/visitors-db.json`, which Git ignores. On Vercel it is kept in
temporary storage and empties itself regularly.

## Where things are

```
src/app/(site)/       Public pages and their share images
src/app/admin/        Admin, with its own Tailwind stylesheet
src/app/visitors/     Visitor log
src/app/api/          Sign-in, saving, uploads, contact form, visitor log
src/app/globals.css   Every style on the public site
src/components/       Page sections and drawings
src/data/             Built-in content
src/lib/              Content, saving, visitor log, Markdown, share images, input checks
```

[DESIGN.md](DESIGN.md) records the design rules. [PRODUCT.md](PRODUCT.md) records who the site is for.
