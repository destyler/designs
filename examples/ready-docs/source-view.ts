export type SourceToken = { text: string; kind?: 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'property' }

/** Lightweight lexical coloring, bounded even for the full minified CSS bundle. */
export function tokenizeSource(code: string): SourceToken[] {
  const limit = 60_000
  const input = code.slice(0, limit)
  const pattern = /\/\*[\s\S]*?\*\/|<!--[^]*?-->|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|export|function|return|const|let|if|else|type|as|true|false|null|undefined|new|async|await)\b|<\/?[A-Za-z][\w.:-]*|--[\w-]+|\b\d+(?:\.\d+)?(?:px|rem|em|ms|s|%)?\b/g
  const tokens: SourceToken[] = []
  let offset = 0
  for (const match of input.matchAll(pattern)) {
    if (tokens.length >= 12_000) break
    const index = match.index!
    if (index > offset) tokens.push({ text: input.slice(offset, index) })
    const text = match[0]
    const kind = text.startsWith('/*') || text.startsWith('//') || text.startsWith('<!--') ? 'comment'
      : /^["'`]/.test(text) ? 'string'
      : text.startsWith('<') ? 'tag'
      : text.startsWith('--') ? 'property'
      : /^\d/.test(text) ? 'number' : 'keyword'
    tokens.push({ text, kind })
    offset = index + text.length
  }
  if (offset < code.length) tokens.push({ text: code.slice(offset) })
  return tokens
}
