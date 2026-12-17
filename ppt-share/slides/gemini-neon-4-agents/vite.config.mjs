import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { compileGuide } from './lib/compile-guide.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const entry = fileURLToPath(new URL('main.js', import.meta.url))
const scriptTag = '<script type="module" src="./main.js"></script>'

// Use the same self-contained file for local reading and for the Hexo route.
// The dev server uses the source template, never the previous compiled snapshot.
export default defineConfig({
  root, base: './',
  publicDir: false,
  plugins: [
    vue(),
    {
      name: 'guide-markdown',
      transform(text, id) {
        if (!id.endsWith('/GEMINI-zh-cn.md')) return
        return { code: 'export default ' + JSON.stringify(compileGuide(text)), map: null }
      },
    },
    {
      name: 'portable-guide',
      enforce: 'post',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          req.url = req.url.replace(/^\/(?:index\.html)?(?=\?|$)/, '/dev.html')
          next()
        })
      },
      generateBundle(_, bundle) {
        const files = Object.values(bundle)
        const js = files.find(item => item.type === 'chunk' && item.isEntry)
        const css = files.find(item => item.fileName.endsWith('.css'))
        const template = readFileSync(new URL('dev.html', import.meta.url), 'utf8')
        if (files.length !== 2 || !js || !css || !template.includes(scriptTag)) {
          this.error('Expected one script and one stylesheet for the portable guide')
        }
        const source = template
          .replace('</head>', () => '<style>' + css.source + '</style></head>')
          .replace(scriptTag, () => '<script>' + js.code.replace(/<\/script/gi, '<\\/script') + '</script>')
        delete bundle[js.fileName]
        delete bundle[css.fileName]
        this.emitFile({ type: 'asset', fileName: 'index.html', source })
      },
    },
  ],
  build: {
    outDir: '.output',
    cssCodeSplit: false,
    rollupOptions: { input: entry, output: { format: 'iife', inlineDynamicImports: true } },
  },
})
