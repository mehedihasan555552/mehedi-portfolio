import assert from 'node:assert/strict'
import { test } from 'node:test'
import { techIn } from '@/admin/github'
import { draw } from './diagram'
import { fetchReadme, repoIn } from './github'
import { contentsOf, picturesOf, readReadme, wordsIn, type Part } from './readme'

const repo = { owner: 'someone', name: 'project' }
const RAW = 'https://raw.githubusercontent.com/someone/project/HEAD/'
const read = (text: string, folder = '') => readReadme({ repo, folder, text })
const kinds = (parts: Part[]) => parts.map(p => p.type)

test('only a link to a repository has a README', () => {
  assert.deepEqual(repoIn('https://github.com/someone/project'), repo)
  assert.deepEqual(repoIn(' github.com/someone/project.git '), repo)
  assert.deepEqual(repoIn('https://www.github.com/someone/project/tree/main/src?x=1#top'), repo)
  for (const link of ['', '#', 'https://github.com/someone', 'https://github.com/orgs/someone', 'https://github.com/settings/profile', 'https://gitlab.com/someone/project', 'https://github.com.evil.example/someone/project', 'https://evil.example/github.com/someone/project']) {
    assert.equal(repoIn(link), null, link)
  }
})

test('a README reads as on GitHub', () => {
  const { title, parts } = read(`<h1 align="center">The Project</h1>
<p align="center"><img src="docs/banner.png" alt="Banner" width="100%"></p>

![Python 3.12](https://img.shields.io/badge/Python-3.12-blue) ![Stars](https://img.shields.io/github/stars/someone/project)

[Demo](#demo) · [Set up](#set-up) · [Set up again](#set-up-1)

First paragraph with **bold** and a [file](src/app.py).

## Demo
<picture><source media="(prefers-color-scheme: dark)" srcset="docs/dark.png"><img src="./docs/light.png" alt="How it works"></picture>

## Set up
Open <http://localhost:8000> and see [the demo](#demo) or [nothing](#nowhere).
## Set up
> [!WARNING]
> Careful.

<details><summary>More</summary>

- [x] done
- [ ] open

</details>`)
  assert.equal(title, 'The Project')
  assert.deepEqual(kinds(parts), ['pictures', 'text', 'heading', 'pictures', 'heading', 'text', 'heading', 'quote', 'more'])
  assert.deepEqual(contentsOf(parts).map(c => c.id), ['readme-demo', 'readme-set-up', 'readme-set-up-1'])
  assert.equal(picturesOf(parts)[0].src, `${RAW}docs/banner.png`)
  assert.deepEqual(picturesOf(parts)[1], { src: `${RAW}docs/light.png`, dark: `${RAW}docs/dark.png`, alt: 'How it works', href: `${RAW}docs/light.png` })
  const text = JSON.stringify(parts)
  assert.match(text, /https:\/\/github\.com\/someone\/project\/blob\/HEAD\/src\/app\.py/)
  assert.match(text, /"type":"code","children":\["http:\/\/localhost:8000"\]/) // Leads nowhere from here.
  assert.match(text, /"href":"#readme-demo"/)
  assert.doesNotMatch(text, /nowhere|shields/)
  assert.match(text, /☑ .*done.*☐ .*open/)
  assert.deepEqual(parts[7].type === 'quote' && parts[7].tone, 'warning')
})

test('addresses in a README start from its folder', () => {
  const pictures = picturesOf(read('![a](img/a.png)\n\n![b](/img/b.png)\n\n![c](../c.png)\n\n![d](https://github.com/x/y/blob/main/d%20d.png?raw=true)', 'docs/').parts)
  assert.deepEqual(pictures.map(p => p.src), [`${RAW}docs/img/a.png`, `${RAW}img/b.png`, `${RAW}c.png`, 'https://raw.githubusercontent.com/x/y/main/d%20d.png'])
})

test('nothing in a README can run, load or lead to something harmful', () => {
  const { parts } = read(`# T
<script>alert(1)</script><style>body{display:none}</style><iframe src="https://evil.example"></iframe>
<img src="x.png" onerror="alert(1)"><img src="javascript:alert(1)"><img src="https://tracker.example/pixel.gif"><img src="data:image/svg+xml,<svg onload=alert(1)>">
<a href="javascript:alert(1)">one</a> <a href=" java&#115;cript:alert(1)">two</a> <a href="data:text/html,x">three</a> [four](javascript:alert(1)) <a href="//evil.example/x">five</a>
<svg onload="alert(1)"><circle/></svg><form action="https://evil.example"><input name="password"><button>Go</button></form>
<p style="position:fixed" onclick="alert(1)" id="contact">styled</p><object data="x"></object><video src="x"></video>
<a href="https://ok.example" onclick="alert(1)" target="_self">fine</a>`)
  const text = JSON.stringify(parts)
  assert.doesNotMatch(text, /alert|script|onerror|onclick|onload|tracker|data:|iframe|password|position|"contact"/i)
  assert.deepEqual([...text.matchAll(/"href":"([^"]+)"/g)].map(m => m[1]).filter(h => !h.startsWith(RAW)), ['https://evil.example/x', 'https://ok.example/'])
  assert.match(text, /one.*two.*three.*four.*styled/)
})

test('a README in a strange shape is no problem', () => {
  for (const text of ['', '#', '\n\n', '<', '<table>', '<table><tr></tr></table>', '| a |', '<details>', '```', '> [!NOTE]', '[](#)', '![]()', '<a href="%zz">x</a>', '[x](#%zz)', '<h1></h1>', '\u0000', '<picture></picture>']) read(text)
  const started = performance.now()
  read(`${'<div>'.repeat(3000)}deep${'</div>'.repeat(3000)}`)
  read(`${'> '.repeat(400)}deep`)
  read('| a | b |\n| - | - |\n' + '| x | y |\n'.repeat(5000))
  assert.ok(performance.now() - started < 4000)
})

test('the copy of a README is only asked when GitHub has a problem', async () => {
  const real = globalThis.fetch
  const asked: string[] = []
  const answer = (reply: (url: string) => Response) => {
    asked.length = 0
    globalThis.fetch = async input => (asked.push(String(input)), reply(String(input)))
  }
  const gone = () => new Response('', { status: 404 })
  try {
    answer(url => (url === `${RAW}README.md` ? new Response('# Hi') : gone()))
    assert.equal((await fetchReadme(repo))?.text, '# Hi')
    answer(url => (url.endsWith('/docs/README.md') ? new Response('# Docs') : gone()))
    assert.equal((await fetchReadme(repo))?.folder, 'docs/')
    answer(gone)
    assert.equal(await fetchReadme(repo), null)
    assert.ok(asked.every(url => url.startsWith(RAW)))
    answer(url => (url.startsWith(RAW) ? new Response('', { status: 503 }) : new Response('# Copy')))
    assert.equal((await fetchReadme(repo))?.text, '# Copy')
    answer(() => { throw new TypeError('no network') })
    assert.equal(await fetchReadme(repo), null)
    assert.equal(asked.length, 2)
  } finally {
    globalThis.fetch = real
  }
})

test('the badges of a README tell what the project is built with', () => {
  const badge = (alt: string) => `![${alt}](https://img.shields.io/badge/x-blue)`
  assert.deepEqual(techIn(['Python 3.12+', 'django-bolt 0.14', 'TensorFlow and Keras', 'License: MIT', 'Tests passing', 'Python'].map(badge).join(' ')), ['Python', 'django-bolt', 'TensorFlow', 'Keras'])
  assert.deepEqual(techIn('<img src="https://img.shields.io/badge/F-x" alt="Front end: HTML, CSS and JavaScript">'), ['HTML', 'CSS', 'JavaScript'])
  assert.deepEqual(techIn('![Screenshot](docs/a.png)'), [])
})

test('a drawing is large enough for everything in it', () => {
  const sequence = (...steps: string[]) => draw(['sequenceDiagram', 'participant A as Application', 'participant G as Graph', ...steps].join('\n'))!.frame
  const [, top, , height] = sequence('A->>G: one', 'G-->>A: two', 'A->>G: three')
  assert.ok(top + height > 170, `the messages below the names are missing: ${height}`)
  const [left, , width] = sequence('G->>G: a step for itself with many words')
  assert.ok(left + width > 400, `the last words are cut off: ${width}`)
})

test('a diagram is drawn with all of its lines, or not at all', () => {
  const lines = (code: string) => JSON.stringify(draw(code)?.children, (key, value) => (key === 'parentNode' ? undefined : value))
  // The library alone drops this one.
  assert.match(lines('erDiagram\n  A }o--o{ B : "takes part in"') ?? '', /takes part in/)
  // It would put "Templates" first, although the author begins with the browser.
  const flow = draw('flowchart LR\n  browser([Browser]) -->|asks| views[Views]\n  views --> templates[Templates]\n  templates -->|HTML| browser')
  const text = lines('flowchart LR\n  browser([Browser]) -->|asks| views[Views]\n  views --> templates[Templates]\n  templates -->|HTML| browser') ?? ''
  const left = (id: string) => Number(text.match(new RegExp(`"data-id","value":"${id}".*?"name":"x","value":"([\\d.]+)"`))?.[1])
  assert.ok(flow && left('browser') < left('views') && left('views') < left('templates'))
  for (const code of ['', 'pie\n  "a": 1', 'gantt\n  title x', 'nonsense']) assert.equal(draw(code), null)
})

test('the words of a README are complete', () => {
  const { parts } = read('a **b _c_ `d`** <kbd>e</kbd><br>f&nbsp;g H<sub>2</sub>O')
  assert.equal(parts[0].type === 'text' && wordsIn(parts[0].children), 'a b c d e f g H2O')
})
