# Mehedi Hasan: portfolio and admin

Personal site built with Next.js 16 and React 19. Public pages are prerendered as plain HTML and use very little
JavaScript. Content is edited at `/admin`. The [backend](https://github.com/mehedihasan555552/mehedi-portfolio-backend), a Django API in a repository of
its own, keeps it in Supabase.

```
Visitor ──> This site (Vercel) ──> prerendered pages
Admin ────> This site ──────────> Backend (Django) ──> Supabase PostgreSQL
                                                   └─> Supabase Storage
```

The browser only talks to this site. `src/proxy.ts` passes API requests on to the backend, so the backend's keys never
reach a browser. The one exception is a large file: it goes from the admin straight to Supabase, to an address that is
only valid for that one file.

## Start

Start the backend first. Its README has the steps. Then:

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without `API_URL`, the site shows the content that is built in and
the admin stays closed.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, then `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm test` | Checks that a text in the editor and its Markdown always say the same, and that READMEs from GitHub are read well and safely |
| `npm run images` | Rebuilds the small copies of the portrait and campus photo. Run it after replacing either file in `public/images/` |
| `npm run icons` | Redraws every favicon and app icon from the monogram |

## Settings

Set these in `.env.local` on your computer and as environment variables in Vercel.

| Variable | What it is |
| --- | --- |
| `API_URL` | The address of the backend, for example `https://api.example.com` |
| `API_KEY` | The same value as `API_KEY` in the backend. It proves that a request comes from this site |
| `SUPABASE_URL` | The same value as in the backend. The site only shows uploaded images from this address |

After changing one of them in Vercel, publish the site again: they are read during the build.

## Editing content

Open `/admin`, or press ⌘K (Ctrl+K on Windows) on any page and choose "Open the admin".

- **A save is on the site at once.** The backend tells the site which pages changed, and the site builds those again.
- **Work is never lost.** What you type is kept in the browser until you save it, also when the tab closes. If the
  session ends, you can sign in again without leaving the page.
- **Texts look in the editor as they will on the site.** A post from LinkedIn, Google Docs or Word can be pasted as it is, and
  its lists stay lists, also when their lines only begin with "•". There is no limit that a real text would reach. An article
  only needs a title and a text.
- **Every save makes a version.** The last hundred are kept under "Versions and backup". A deleted entry can be brought
  back with one click.
- **Previews are real.** The page next to the form is made with the site's own components.
- **Diagrams** are written as text, in [Mermaid](https://mermaid.js.org/syntax/flowchart.html). The button in the editor puts
  in a small one to change, and the preview draws it in the colors of the site. What stands behind `title:` at its top
  becomes the line below it. A description that cannot be drawn is shown as text.
- **Images** can be up to 20 MB. They are resized to at most 2000 px, stored as WebP, and stripped of the place and
  camera details that phones add. Links to stock photos are not shown on the site.
- **Files** such as PDF, Office documents, ZIP, video and audio can be up to 50 MB.

⌘S saves, ⌘K finds anything. In a text, ⌘B, ⌘I and ⌘K make bold text, italics and links. An image can be pasted or dropped
into it. `## `, `- `, `1. `, `> ` and ` ``` ` at the start of a line make a heading, a list, a numbered list, a quote and code.
Texts are stored as Markdown.

**Projects from GitHub.** "Add from GitHub" lists your public repositories and fills in a new project from the one you
choose. As long as the field "GitHub" has a link to a repository, the project's page shows its README, with pictures, tables
and diagrams. A change of the README on GitHub is on the site within the hour, without any work here. The home page shows
the project through the first picture of the README, or through its screenshot if it has one.

**Live projects.** With an address in the field "Live site", a project comes first on the home page, with a large picture, its
summary and a link. It needs a screenshot, best 2000 px wide and a little more than half as tall. The same picture opens the
project's own page, and "More pictures" stand at its end.

**Dates** have a time. The field shows it on your own clock, and the site shows it in the time of Dhaka to everyone.

**Readers** are the people who opened an article. Each one counts once, however often they come back, and search engines do
not count. The number stands beside the article on the site and in the admin.

**Visitors** shows who is on the site now, and for any time up to a year: how many came, from where and through which link, what
they read and to which point, what they pressed, and when they come. Every visitor has a page with each visit step by step. Your
own visits and probable robots are not counted. To tell your posts apart, add `?utm_source=linkedin&utm_campaign=my-post` to a
link before you share it.

**Notifications** sends the same news to a channel in Discord while it happens, and also every sign-in to the admin, every
message and every change. It needs the address of a webhook, which the page explains.

**The four system diagrams** on the home page live in `src/data/architecture.ts` and are not part of the admin.

## What happens when the backend is down

Visitors notice nothing: pages are prerendered and stay online. The contact form and the admin say that they cannot reach
the backend. A build stops with an error, so old content is never published over new content.

When GitHub is down, the READMEs that are on the site stay. Only a project that is saved in that moment shows its summary
instead, until GitHub answers again.

## Where things are

```
src/app/(site)/       Public pages and their share images
src/app/admin/        The admin's one route and its stylesheet
src/app/api/          The address that the backend calls after a save
src/proxy.ts          Passes API requests on to the backend
src/app/globals.css   Every style on the public site, and the tokens that the admin shares
src/admin/            Everything the admin is made of. `RichText.tsx` is the text editor
src/components/       Page sections and drawings, also used by the admin's preview
src/data/             Built-in content, for running without a backend
src/lib/              Content, dates, Markdown, READMEs (`readme.ts`), diagrams (`diagram.ts`), visits (`visit.ts`), input checks
```

[DESIGN.md](DESIGN.md) records the design rules. [PRODUCT.md](PRODUCT.md) records who the site is for.
