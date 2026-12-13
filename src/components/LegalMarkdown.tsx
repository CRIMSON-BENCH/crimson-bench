import React from 'react'

// Minimal, dependency-free renderer for the operative legal markdown emitted by
// @crimson-bench/core/legal (getLegalPages). That output uses only a small, fixed subset —
// # / ## / ### headings, paragraphs, `- ` bullet lists, and inline **bold** / _italic_ — so this
// handles exactly that. It builds JSX (never dangerouslySetInnerHTML), so nothing is injected as
// raw HTML. Links are supported too for forward-compatibility though the current output has none.

const INLINE = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|_[^_]+_)/g

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let last = 0
  let i = 0
  let m: RegExpExecArray | null
  INLINE.lastIndex = 0
  while ((m = INLINE.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('[')) {
      const mm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok)
      if (mm) nodes.push(<a key={`${keyPrefix}-${i}`} href={mm[2]} className="text-brand-600 hover:underline">{mm[1]}</a>)
    } else if (tok.startsWith('**')) {
      nodes.push(<strong key={`${keyPrefix}-${i}`} className="font-semibold text-slate-900 dark:text-white">{tok.slice(2, -2)}</strong>)
    } else {
      nodes.push(<em key={`${keyPrefix}-${i}`}>{tok.slice(1, -1)}</em>)
    }
    last = m.index + tok.length
    i++
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

export default function LegalMarkdown({ markdown }: { markdown: string }) {
  const lines = markdown.split('\n')
  const blocks: React.ReactNode[] = []
  let para: string[] = []
  let list: string[] = []
  let k = 0

  const flushPara = () => {
    if (!para.length) return
    const key = `p${k++}`
    blocks.push(
      <p key={key} className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        {renderInline(para.join(' '), key)}
      </p>
    )
    para = []
  }
  const flushList = () => {
    if (!list.length) return
    const key = `u${k++}`
    const items = list
    blocks.push(
      <ul key={key} className="list-disc list-inside space-y-1 ml-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        {items.map((li, idx) => (
          <li key={idx}>{renderInline(li, `${key}-${idx}`)}</li>
        ))}
      </ul>
    )
    list = []
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      flushPara()
      flushList()
      continue
    }
    if (line.startsWith('### ')) {
      flushPara()
      flushList()
      blocks.push(
        <h3 key={k++} className="font-serif text-lg font-normal text-slate-900 dark:text-white mt-6 mb-1">
          {renderInline(line.slice(4), `h3${k}`)}
        </h3>
      )
    } else if (line.startsWith('## ')) {
      flushPara()
      flushList()
      blocks.push(
        <h2 key={k++} className="font-serif text-xl font-normal text-slate-900 dark:text-white mt-8 mb-2">
          {renderInline(line.slice(3), `h2${k}`)}
        </h2>
      )
    } else if (line.startsWith('# ')) {
      flushPara()
      flushList()
      blocks.push(
        <h1 key={k++} className="font-serif text-3xl font-normal text-slate-900 dark:text-white mb-6">
          {renderInline(line.slice(2), `h1${k}`)}
        </h1>
      )
    } else if (line.startsWith('- ')) {
      flushPara()
      list.push(line.slice(2))
    } else {
      para.push(line)
    }
  }
  flushPara()
  flushList()

  return <div className="space-y-4">{blocks}</div>
}
