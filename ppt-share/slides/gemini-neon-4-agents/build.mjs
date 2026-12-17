import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

// Keep the source folder out of Vite's output cleanup. Only replace index.html.
const result = await build({
  root: fileURLToPath(new URL('.', import.meta.url)),
  build: { write: false },
})
const html = result.output.find(file => file.fileName === 'index.html')
if (html?.type !== 'asset') throw new Error('Missing portable guide')
await writeFile(new URL('index.html', import.meta.url), html.source)
console.log('Generated gemini-neon-4-agents/index.html')
