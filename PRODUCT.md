# Product

<!-- impeccable:product-schema 1 -->

> Every fact below is inferred from the site's own content (`src/data/`) and the request
> "beautiful and premium design, lightweight, fast loading, responsive on all devices".
> Nothing here was confirmed in an interview. Correct anything that is wrong.

## Platform

web

## Users

Engineering leaders, founders and recruiters deciding whether to hire or commission Mehedi Hasan.
They usually arrive from LinkedIn, GitHub or a CV link, on a laptop or a phone, with a minute or two to spend.
A second group arrives on a blog article from search and is there to read.
Mehedi alone uses the admin, mostly on a laptop, to write articles, keep the content current and read messages.

## Product Purpose

Personal site of Md Mehedi Hasan, Senior LLM Engineer. A visitor should learn who Mehedi is, at what level
Mehedi works, what Mehedi has built and how to get in touch, within one or two minutes.
Success is a message, a call or a LinkedIn connection.

## Positioning

Mehedi builds the structure around language models (routing, retrieval, guardrails, evaluation, tracing) that
makes an unpredictable component dependable in production. In the site's own words: "Turning probabilistic language models into
deterministic, observable, and high-throughput production systems."

## Operating Context

Next.js on Vercel. Content is edited in a password-protected admin at `/admin`. A Django backend in a second repository
(`mehedi-portfolio-backend`) keeps it in Supabase: PostgreSQL for the content, Storage for images and files.
Articles are written in a visual editor, with headings, lists, tables, pictures, diagrams and code. They are stored as
Markdown.

## Capabilities and Constraints

- Public pages: home, project case studies, blog index, blog articles. Private: `/admin`.
- Live projects come first in Work, because a visitor can try them at once.
- The owner follows visits, sign-ins and messages live in Discord. Their own visits do not count.
- On the home page and in the menu, Experience comes before Work, because the owner finds it more important.
- The page of a project with a public repository shows the README from GitHub and follows its changes by itself.
- Content must keep coming from the backend so admin edits still appear.
- Public pages are prerendered, so they stay fast and online even while the backend is down.
- An article shows its date, its time in Dhaka and how many people have read it.
- The site shows no phone number, because the owner does not want one there. Email and the contact form are the ways to write.
- Performance is a requirement, not a preference: small JavaScript, small images, no animation loops.
- Light and dark themes both exist and must both stay first class.

## Brand Commitments

- Name: Md Mehedi Hasan, shown as "Mehedi Hasan". Monogram: MH.
- Portrait: `public/images/professional-mehedi.png`.

## Evidence on Hand

- Six roles, fifteen projects, twelve articles, two degrees and four certificates in `src/data/`.
- Two projects are live: Insafe AI (insafe.cloud) and MH SHOP (eco.insafe.cloud). Their texts follow what the sites themselves say
  and show, and their pictures are screenshots of them, taken in January 2027.
- Five projects have a public repository. Everything on their pages comes from its README, and nothing else may be claimed.
- The eight projects without a link were described anew in January 2027, from the owner's earlier texts. Figures that nobody can
  check, such as "99.99% availability", were left out. New figures need a source: a README, the live product or the owner.
- The articles in the database were rewritten in January 2027. Each figure in them comes from a linked source, from a
  calculation that the text shows, or from a measurement that it describes. The code was run, except for a few examples
  that need a key, a large model or a service. Keep it that way. The twelve in `src/data/` are the older ones.
- Real pictures exist for the two live projects and, in their READMEs, for the five with a repository. The images of the others
  were stock photography and are never shown.
- No client testimonials exist. Do not write any.

## Product Principles

1. Say who Mehedi is and what Mehedi builds before anything decorative.
2. Show how a system works instead of describing it with adjectives.
3. Never add a claim, number or quote the owner has not made.
4. Every page must be fast on a mid-range phone.

## Accessibility & Inclusion

WCAG 2.2 AA contrast, full keyboard use, and reduced-motion support.
