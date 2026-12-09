const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g

// Colorea JSON ya formateado sin usar innerHTML.
export function JsonView({ text }: { text: string }) {
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const color = m[1] ? (m[2] ? 'var(--j-key)' : 'var(--j-str)') : m[3] ? 'var(--j-lit)' : 'var(--j-num)'
    out.push(<span key={m.index} style={{ color }}>{m[1] ?? m[0]}</span>)
    if (m[2]) out.push(m[2])
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return <pre className="overflow-auto p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">{out}</pre>
}
