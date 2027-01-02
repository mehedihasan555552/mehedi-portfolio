---
name: Mehedi Hasan
description: A concrete wall with openings cut through it, standing in water
colors:
  wall: "#d9e1e2"
  panel: "#eaf0f0"
  shade: "#c9d4d6"
  recess: "#c5d2d4"
  band: "#f8fbfb"
  line: "#aebec1"
  ink: "#012733"
  ink-2: "#31515c"
  link: "#00576c"
  lake: "#033844"
  lake-2: "#002b36"
  light: "#f5c667"
  bad: "#9e2d26"
  wall-night: "#072933"
  panel-night: "#0c303b"
  shade-night: "#04222b"
  recess-night: "#021d26"
  band-night: "#1b424d"
  line-night: "#2e4d56"
  ink-night: "#e6f3f4"
  ink-2-night: "#a5c4c8"
  light-night: "#f7ca70"
  opening: "#0c3a47"
  opening-dim: "#5f93a0"
  edge: "#5d7f89"
  edge-night: "#5d8893"
  clay: "#d97b5c"
  sky: "#7fcdf2"
  rose: "#f6aebd"
  leaf: "#7dbf73"
  iris: "#a78cdb"
  lime: "#cfe58c"
  clay-night: "#9a5340"
  sky-night: "#2d6a96"
  rose-night: "#84375f"
  leaf-night: "#17553a"
  iris-night: "#4a2c7c"
  lime-night: "#62601a"
typography:
  name:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "clamp(4.25rem, 2.1rem + 8.6vw, 9rem)"
    fontWeight: 500
    lineHeight: 0.86
    letterSpacing: "-0.04em"
  heading-1:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.7rem + 3.4vw, 4.5rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  heading-2:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.6rem + 2.7vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  heading-3:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.24rem + 0.6vw, 1.75rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  article:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.66
  small:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  code:
    fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  admin-number:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 500
    letterSpacing: "-0.03em"
  admin-title:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  admin-heading:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.25
  admin-subheading:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.25
  admin-body:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  admin-note:
    fontFamily: "Jost, Futura, 'Century Gothic', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: "0"
  full: "50%"
spacing:
  gutter: "clamp(1.25rem, 5vw, 4.5rem)"
  section: "clamp(4.5rem, 3rem + 6vw, 8.5rem)"
  header: "4.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.band}"
    rounded: "{rounded.none}"
    padding: "0.7rem 1.5rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.light}"
    textColor: "{colors.ink}"
  button-quiet:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.7rem 1.5rem"
    height: "3.25rem"
  input:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
---

# Design System: Mehedi Hasan

## Overview

**Creative North Star: "Light through a wall"**

The site is a concrete building with simple shapes cut through its walls, standing in water. The reference is Louis
Kahn's National Assembly Building in Dhaka, where Mehedi is based. It suits a systems architect: the wall is structure,
and the openings are the places where something is allowed through.

By day the openings are dark against pale concrete. At night the building is lit from inside and the same openings glow.
The two themes are one building at two times of day, not one design with its colours swapped.

**Key characteristics:**

- Three colour roles, one typeface, square corners. Only the walls in Experience are painted.
- Every drawing is SVG or CSS written into the page. There is no canvas, no 3D library and no animation library.
- Drawings carry information. Wall thickness is time spent, bar position is dates, and a lit opening is something current.

## Colors

Cool concrete and deep water, with one warm light.

- **Wall** (`wall`, `panel`, `shade`, `recess`): structure and page backgrounds. `panel` is a lit face, `shade` a face in
  shadow, `recess` a surface set back.
- **Lake** (`lake`, `lake-2`): depth. Used for the architecture section, the contact section and the footer.
- **Light** (`light`): whatever is active, current or chosen.
- **Band** (`band`): the 3 px marble line between sections, after the bands cast into the original building.

- **Paints** (`clay`, `sky`, `rose`, `leaf`, `iris`, `lime`): the walls of the roles in Experience. A role
  keeps its paint, which is chosen in the admin.

**The One Light Rule.** Amber marks active, current or chosen things and nothing else. If two unrelated things on a
screen are amber, one of them is wrong.

**The One Room Rule.** Paint stays in Experience. It says which role something belongs to, and nothing else. On the time line
a current role shines in the colour of its wall, and a past one is dimmed. The opening in the wall follows the One Light Rule.

Body text is at least 5.5:1 against its background in both themes. Text on a painted wall is at least 5.2:1, small notes on a
bar of the time line 4.7:1. Neighbouring paints stay apart for people who see colours differently, and every paint has an
opening of its own shape, so colour is never the only sign.

## Typography

**Font:** Jost, a geometric sans in the Futura tradition, so the letters are built from the same circles, triangles and
bars as the openings. It is one variable file of 26 KB. Code uses the reader's own system monospace.

Weight 500 for headings and labels, 400 for reading, 600 only for bold text inside a paragraph. Hierarchy comes from size
and space. Running text is at most `--measure` wide (32em, about 72 characters). Code, tables, pictures and
diagrams in articles may use the full 44rem column.

The admin is a tool, so its sizes are fixed and do not grow with the screen: 2.125rem for a title, 1.5, 1.25 and 1.125rem
below it, 1.0625rem for reading and typing, 0.9375rem for notes.

## Layout

- Content is at most 82rem wide, with a fluid gutter from 1.25rem to 4.5rem.
- Sections are separated by a band or by a change of wall, never by a floating box.
- Work has four parts. Live projects come first, two to a row, seen through large openings, with their text and a link. Then the
  first three projects without a link are bays of one façade that runs the full width of the screen. Projects on GitHub are
  seen through smaller openings. The rest are plain rows.
- A picture keeps its own shape, so openings differ in height. They stand on one line, like the openings of a wall.
- Main breakpoints: 46rem (hero in two columns), 48rem (façade and wide diagram), 64rem (desktop grids), 70rem (article
  contents beside the text). A phone on its side has its own hero.

## Elevation & Depth

There are no shadows under boxes. Depth is the thickness of a wall seen through an opening: a dark upper edge
(`--soffit`), a bright side edge (`--side`), and the space beyond, offset down and to the left. The thickness always
shows along the top and the right.

## Shapes

Openings are circles, triangles, arches, slots and stairs. Each project has its own plan in
`src/components/Elevation.tsx`, drawn to suggest what the system does. Projects added in the admin get one automatically.
Interface corners are square. Only icon buttons and portraits are round.

## Components

- **Buttons:** solid ink by day, amber at night, or outlined. At least 3.25rem tall. On hover, colour slides in from the
  left like a shutter opening.
- **Links in text:** underlined. The underline turns amber on hover.
- **Tabs:** a radio group, so they work from the keyboard and without JavaScript.
- **Menu and search:** native `<dialog>`. Search is downloaded the first time it is opened.
- **Time line** (Experience): one long opening in the wall. Each role is a pane, as long as the role was, with its name in or
  beside it, and leads to its wall below.
- **Roles:** a painted wall with the dates and an opening, and a room in a light tint of the same paint. Above 64rem the wall
  reaches the left edge of the screen and everything a role has to say is visible. Below, the points are a native `<details>`.
- **View** (Work): the picture of a project through a rectangular opening. The light goes on for the one in hand. An amber
  square and the word "Live" mark a project that visitors can open. The project's own page begins with the same opening, as
  wide as the text and the facts together.
- **README** (project page): a sheet of `--panel` under a white band, with the file's name and a link. It is drawn from data
  with the site's own type, code blocks and tables, never as foreign HTML. Badges are left out. Pictures made for
  GitHub's own background get a margin in that colour.
- **Diagram** (article, project, README): drawn on the server from its description, in the site's type and colours, on a sheet
  of `--panel`, with its title below. It becomes a little smaller to fit, and it scrolls when its words would be too small to
  read. Keep it narrow: from top to bottom, short labels, and a flat `{{question}}` instead of a tall `{question}`.
- **Article cover:** 1600 × 2000 px, a wall of the lake with a headline, one drawing in the language of the openings that makes
  the point, two notes, and the monogram. **Chart** in a text: 1600 px wide, on the same wall. In both, amber marks only the
  part that matters. Both are lossless WebP, which is smaller here than a lossy one and keeps small words sharp.
- **Moving pictures:** a GIF in a README has a button that stops it. It is still from the start for people who ask for
  reduced motion.
- **Focus:** a 3 px outline, always visible for keyboard users.

**The admin** (`src/admin/`, `src/app/admin/admin.css`) is the same building seen from the inside:

- **Rail:** stands in the lake. Every part of the admin has an opening of its own shape, and the one you are in is lit.
- **Sign-in:** a wall with one dark opening. The light goes on while the password is checked.
- **Time:** each hour, day or month is an opening in a wall, as tall as its number of visitors, and the present one is lit. The
  marble bands are the scale and the water carries the dates.
- **Here now:** the people on the site at this moment stand in the lake, where lights are seen best. An amber square and "Here
  now" mark them wherever they appear.
- **World:** the land is a wall of small stones. Each place that somebody came from is an opening in it, larger for more people,
  and lit while somebody from there is on the site.
- **A visit:** the pages in their order, each with a bar for its time. What was pressed hangs below its page on an amber line.
- **Choice:** a few views of the same thing stand in one line, and the one in view is underlined in amber.
- **Rows:** separated by lines, never by boxes. The whole row opens its entry.
- **Media:** one wall, where each picture is an opening with the width it needs.
- **Editor:** a form next to the real page. The preview uses the site's own components, never an imitation. Long texts are
  written in the site's own type, under a toolbar that stays in reach. The styles that are on at the cursor are lit.
- **Deleting** happens at once and offers an undo. Only what cannot be undone asks first.
- Borders of fields use `--edge` (3:1), because the thinner `--line` is too faint to find a field by.

**Motion** is light arriving: the hero opening widens, rays pass through the walls one at a time, and changing theme
brings night down or day up. Nothing of our own loops. All of it stops for people who ask for reduced motion.

## Do's and Don'ts

### Do:

- **Do** use the tokens at the top of `src/app/globals.css`. Both themes and the lake sections redefine the same names.
- **Do** make every drawing mean something. If it can be removed without losing information, remove it.
- **Do** render on the server. Add client JavaScript only for something a visitor operates.
- **Do** keep first-load JavaScript near 143 KB compressed, of which about 122 KB is Next.js and React.
- **Do** check new work at 320 px wide, on a phone on its side, and in both themes.

### Don't:

- **Don't** add gradients as decoration, frosted glass, glows, floating cards or rounded corners.
- **Don't** use a paint outside Experience, or amber as a paint.
- **Don't** use stock photographs. A project or article shows a photo only if it is really of that work.
- **Don't** add small capital labels above headings, or number the sections.
- **Don't** state a figure, client or quote that is not already in the content.
