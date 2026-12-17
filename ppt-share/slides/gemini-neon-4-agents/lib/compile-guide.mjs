import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: false })

// Read heading tokens rather than splitting on #. The two prompt templates
// contain their own Markdown headings inside fenced code blocks.
export function compileGuide(markdown) {
  const raw = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const lines = raw.split('\n')
  const starts = md.parse(raw, {}).filter(t => t.type === 'heading_open' && t.tag === 'h2')
    .map(t => t.map[0])
  const chapters = starts.map(n => lines[n].replace(/^## \d+\.\s*/, ''))
  const sections = [0, ...starts].map((start, i) => {
    const section = lines.slice(start, starts[i]).join('\n').trim().replace(/\n---$/, '')
    return md.render(section)
  })
  const item = chapters.indexOf('生产环境检查清单')
  if (item === -1) throw new Error('Missing checklist chapter')
  const checks = []
  for (const line of lines.slice(starts[item], starts[item+1])) {
    if (line.startsWith('### ')) checks.push({ name: line.slice(4), tasks: [] })
    else if (line.startsWith('- ')) checks.at(-1).tasks.push(line.slice(2))
  }
  return { chapters, sections, checks }
}
