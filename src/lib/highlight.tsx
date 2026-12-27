import type { ReactNode } from 'react'

/**
 * A very small tokenizer for the languages used in the articles. Runs on the server only.
 * Each grammar lists its token kinds in the same order as the capture groups in its pattern.
 */
interface Grammar {
  kinds: string[]
  pattern: RegExp
}

const KEYWORDS =
  'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield|None|True|False|self'

const PYTHON: Grammar = {
  kinds: ['comment', 'string', 'decorator', 'keyword', 'number', 'call'],
  pattern: new RegExp(
    [
      '(#.*)',
      '([rfbu]{0,2}(?:"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'))',
      '(@[\\w.]+)',
      `(\\b(?:${KEYWORDS})\\b)`,
      '(\\b\\d[\\d_.]*\\b)',
      '(\\b[A-Za-z_]\\w*(?=\\())',
    ].join('|'),
    'g'
  ),
}
const SHELL: Grammar = {
  kinds: ['comment', 'string', 'keyword', 'number'],
  pattern: /(#.*)|("[^"\n]*"|'[^'\n]*')|(^\s*[\w./-]+)|(\s--?[\w-]+)/gm,
}
const JSON_LIKE: Grammar = {
  kinds: ['string', 'keyword', 'number'],
  pattern: /("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b)|(-?\b\d[\d.]*\b)/g,
}

const GRAMMARS: Record<string, Grammar> = {
  python: PYTHON,
  py: PYTHON,
  bash: SHELL,
  sh: SHELL,
  shell: SHELL,
  zsh: SHELL,
  console: SHELL,
  powershell: SHELL,
  json: JSON_LIKE,
  jsonc: JSON_LIKE,
}

export function highlight(code: string, lang: string): ReactNode {
  const grammar = GRAMMARS[lang.toLowerCase()]
  if (!grammar) return code
  const out: ReactNode[] = []
  let last = 0
  for (const match of code.matchAll(grammar.pattern)) {
    const kind = grammar.kinds[match.slice(1).findIndex(group => group !== undefined)]
    if (match.index > last) out.push(code.slice(last, match.index))
    out.push(
      <span key={match.index} className={`t-${kind}`}>
        {match[0]}
      </span>
    )
    last = match.index + match[0].length
  }
  out.push(code.slice(last))
  return out
}
