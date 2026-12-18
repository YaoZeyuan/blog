// Run from the ppt-share project with Node 22+ and the project dependencies installed.
import { execFile } from 'node:child_process'
import { cp, lstat, mkdtemp, readFile, readdir, realpath, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const root = await realpath(dirname(fileURLToPath(import.meta.url)))
const prebuilt = process.env.LLM_SERIES_PREBUILT
const cli = prebuilt ? null : createRequire(import.meta.url).resolve('@slidev/cli/bin/slidev.mjs')
const run = promisify(execFile)
const decks = ['llm-01-prediction', 'llm-02-gradients', 'llm-03-moe-lora',
  'llm-04-preferences', 'llm-05-release', 'llm-06-scheduling']
const files = new Map()
const rows = []
const types = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wasm': 'application/wasm',
}))

async function addFiles(dir, url) {
  if (await realpath(dir) !== dir) throw new Error('Unexpected output path: ' + dir)
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue
    const path = join(dir, entry.name)
    const key = url + entry.name
    if (entry.isDirectory()) await addFiles(path, key + '/')
    else if (entry.isFile() && types.has(extname(key).toLowerCase())) files.set(key, await readFile(path))
  }
}

function titleOf(markdown) {
  const front = markdown.match(/^\uFEFF?---\s*\r?\n([\s\S]*?)\r?\n---/)
  const title = front?.[1].match(/^title:[ \t]*(.+)$/m)?.[1].trim()
  if (!title) throw new Error('Missing title in slides.md')
  return title.replace(/^(['"])(.*)\1$/, '$2').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

async function loadSeries(stage) {
  for (const [i, slug] of decks.entries()) {
    const url = '/ppt-share/' + slug + '/'
    const source = join(root, 'slides', slug)
    const dir = join(stage, 'slides', slug)
    const out = join(dir, '.output')
    const title = titleOf(await readFile(join(source, 'slides.md'), 'utf8'))
    console.log(`[${i + 1}/6] ${title}`)
    if (!prebuilt) {
      // Slidev writes index.html next to its input. Only build from the staged copy.
      await cp(source, dir, { recursive: true, filter: async p =>
        !['.output', 'node_modules', '.git'].includes(basename(p)) && !(await lstat(p)).isSymbolicLink() })
      await run(process.execPath, [cli, 'build', join(dir, 'slides.md'), '--base', url, '--out', out],
        { cwd: root, windowsHide: true, maxBuffer: 8 * 1024 * 1024 })
    }
    await addFiles(out, url)
    if (!files.has(url + 'index.html')) throw new Error('Missing index.html for ' + slug)
    rows.push(`<li><h2>${title}</h2><nav aria-label="第 ${i + 1} 讲"><a href="${url}#/1" target="_blank" rel="noopener">观众页</a>
      <a href="${url}#/presenter/1" target="_blank" rel="noopener">讲者视图</a></nav></li>`)
  }
}

if (prebuilt) {
  // This branch only reads the caller's existing outputs, even on failure.
  await loadSeries(await realpath(resolve(prebuilt)))
} else {
  const stage = await mkdtemp(join(root, '.build-series-'))
  const original = await lstat(stage, { bigint: true })
  try {
    await loadSeries(stage)
  } finally {
    const current = await lstat(stage, { bigint: true })
    if (dirname(stage) !== root || !/^\.build-series-[a-zA-Z0-9]{6}$/.test(basename(stage)) ||
        !current.isDirectory() || current.ino !== original.ino || current.dev !== original.dev ||
        await realpath(stage) !== stage) throw new Error('Staging folder changed, cleanup stopped: ' + stage)
    // fs.rm unlinks symlinks without following them. The path above is always our own mkdtemp result.
    await rm(stage, { recursive: true })
  }
}

files.set('/index.html', Buffer.from(`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>大模型从训练到上线　六讲目录</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0d141c;color:#f3f6fa;font:17px/1.55 "Microsoft YaHei","PingFang SC",sans-serif}
main{max-width:1170px;margin:5vh auto;padding:0 4vw}h1{margin:0;font-size:clamp(26px,4vw,40px)}
p{color:#abbccc;margin:8px 0 30px}ol{list-style:none;padding:0}li{display:flex;gap:20px;align-items:center;
justify-content:space-between;border-top:1px solid #334252;padding:20px 0}h2{font-size:18px;font-weight:500;margin:0}
nav{display:flex;white-space:nowrap;gap:20px}a{color:#81c9ff;text-underline-offset:5px}a+a{color:#ffe278}
a:focus-visible,a:hover{color:#fff} @media(max-width:860px){li{display:block}nav{margin-top:10px}}
</style><main><h1>大模型从训练到上线</h1><p>六讲，每讲 50 分钟分享，10 分钟答疑。请在同一浏览器打开两个窗口，用左右方向键翻页。</p>
<ol>${rows.join('')}</ol></main></html>`))

// No filesystem access from HTTP handlers. Only serve in-memory, explicitly indexed paths.
const server = createServer((req, res) => {
  if (!['127.0.0.1:3060', 'localhost:3060'].includes(req.headers.host)) return res.writeHead(403).end()
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end()
  let key
  try { key = decodeURIComponent(req.url.split('?')[0]) } catch { return res.writeHead(400).end() }
  if (key.endsWith('/')) key += 'index.html'
  const data = files.get(key)
  if (!data) return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': types.get(extname(key).toLowerCase()), 'Content-Length': data.length,
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(req.method === 'HEAD' ? undefined : data)
})
server.listen(3060, '127.0.0.1', () => console.log('放映目录 http://127.0.0.1:3060/    按 Ctrl+C 停止'))
