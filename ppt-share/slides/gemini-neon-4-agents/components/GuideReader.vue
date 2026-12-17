<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { chapters, sections, checks, sourceUrl } from '../lib/guide.js'

const props = defineProps({ mode: { type: String, default: 'read' }, chapter: { type: Number, default: 0 } })
const emit = defineEmits(['close'])
const dialog = ref(null)
const article = ref(null)
const search = ref(null)
const active = ref(props.chapter)
const checking = ref(props.mode === 'check')
const titles = ['导言', ...chapters]
const originalTitle = 'Building Reliable AI Agents with Gemini Neon 4'
const query = ref('')
const texts = ref([])
const keyword = computed(() => query.value.trim().toLowerCase())
const matches = computed(() => titles.flatMap((title, id) => {
  const text = texts.value[id] || ''
  const at = text.toLowerCase().indexOf(keyword.value)
  if (at < 0) return []
  const snippet = keyword.value ? text.slice(Math.max(at - 16, 0), at + keyword.value.length + 28) : ''
  return [{ id, title, snippet }]
}))
const number = i => String(i).padStart(2, '0')

function read(id) {
  if (id == null) return
  checking.value = false
  active.value = id
  nextTick(() => {
    const section = article.value?.children[id]
    if (!section) return
    const hit = section.querySelector('mark')
    const dest = hit || section
    article.value.scrollTop += dest.getBoundingClientRect().top - article.value.getBoundingClientRect().top - (hit ? 84 : 0)
    article.value.focus({ preventScroll: true })
  })
}

function find(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    checking.value = false
    nextTick(() => { search.value.focus(); search.value.select() })
  }
}

// Only the pre-rendered article is HTML. Search terms always become text nodes.
function highlight(term) {
  const root = article.value
  if (!root) return
  for (const mark of root.querySelectorAll('mark')) mark.replaceWith(mark.textContent)
  root.normalize()
  if (!term) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest('button')) nodes.push(walker.currentNode)
  }
  for (const node of nodes) {
    const s = node.data, lower = s.toLowerCase()
    const fragment = document.createDocumentFragment()
    let start = 0, at = lower.indexOf(term)
    if (at < 0) continue
    while (at >= 0) {
      const mark = document.createElement('mark')
      mark.textContent = s.slice(at, at + term.length)
      fragment.append(s.slice(start, at), mark)
      start = at + term.length
      at = lower.indexOf(term, start)
    }
    fragment.append(s.slice(start))
    node.replaceWith(fragment)
  }
}
watch(keyword, highlight)

function onScroll() {
  const root = article.value
  const limit = root.getBoundingClientRect().top + 60
  const id = [...root.children].findLastIndex(el => el.getBoundingClientRect().top <= limit)
  if (id >= 0 && id !== active.value) {
    active.value = id
    if (!keyword.value) dialog.value.querySelector('[data-section="' + id + '"]')?.scrollIntoView({ block: 'nearest' })
  }
}

async function copyCode(btn, code) {
  try {
    await navigator.clipboard.writeText(code.textContent)
    btn.textContent = '已复制'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(code)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    btn.textContent = '已选中，请按 Ctrl+C'
  }
  setTimeout(() => { btn.textContent = '复制代码' }, 2000)
}

// A modal is a fixed viewport. Print a clean copy to paginate the entire translation.
function printArticle() {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;border:0'
  frame.setAttribute('aria-hidden', 'true')
  document.body.append(frame)
  const doc = frame.contentDocument
  doc.title = '使用 Gemini Neon 4 构建可靠的 AI 智能体'
  const css = doc.createElement('style')
  css.textContent = 'body{font:11pt/1.65 "Microsoft YaHei",sans-serif;color:#17243b}h1,h2,h3,h4{break-after:avoid}table{border-collapse:collapse;font-size:10pt}td,th{border:1px solid #bbb;padding:4pt}tr{break-inside:avoid}pre{white-space:pre-wrap;font-size:9pt}a,code{overflow-wrap:anywhere}'
  doc.head.append(css)
  doc.body.innerHTML = sections.join('\n')
  const source = doc.createElement('p')
  source.textContent = '英文原文　' + originalTitle + '　' + sourceUrl
  doc.body.querySelector('h1')?.after(source)
  frame.contentWindow.onafterprint = () => frame.remove()
  frame.contentWindow.print()
  setTimeout(() => frame.remove(), 120000)
}

const storageKey = 'gemini-zh-checks-v1'
let count = 0
const groups = checks.map(group => ({
  name: group.name, items: group.tasks.map(text => ({ id: count++, text })),
}))
const done = ref(new Set())
const remaining = ref(false)
const unavailable = ref(false)
const visibleGroups = computed(() => groups.map(group => ({
  ...group,
  checked: group.items.filter(item => done.value.has(item.id)).length,
  visible: group.items.filter(item => !remaining.value || !done.value.has(item.id)),
})).filter(group => group.visible.length))

function toggle(id) {
  if (id == null) {
    if (!window.confirm('清空已核对的 ' + done.value.size + ' 项记录？')) return
    done.value.clear()
  } else if (done.value.has(id)) done.value.delete(id)
  else done.value.add(id)
  try { localStorage.setItem(storageKey, JSON.stringify([...done.value])) }
  catch { unavailable.value = true }
}

function exportChecks() {
  const lines = ['# 生产环境检查清单', '', '已核对 ' + done.value.size + ' / ' + count + ' 项', '', '原文　' + sourceUrl]
  for (const group of groups) {
    lines.push('', '## ' + group.name, '')
    for (const item of group.items) lines.push('- [' + (done.value.has(item.id) ? 'x' : ' ') + '] ' + item.text)
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }))
  a.download = '智能体上线核对记录.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

onMounted(() => {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey) || '[]')
    if (Array.isArray(ids)) done.value = new Set(ids.filter(id => Number.isInteger(id) && id >= 0 && id < count))
  } catch { unavailable.value = true }
  texts.value = [...article.value.children].map(el => el.textContent.replace(/\s+/g, ' ').trim())
  for (const code of article.value.querySelectorAll('pre > code')) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.textContent = '复制代码'
    btn.className = 'copy-code'
    btn.onclick = () => copyCode(btn, code)
    code.parentElement.before(btn)
  }
  dialog.value.showModal()
  if (!checking.value) read(props.chapter)
  if (props.mode === 'search') nextTick(() => search.value.focus())
})
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="guide-reader" aria-label="译文与上线检查清单"
      @keydown.stop="find" @keyup.stop @wheel.stop @touchstart.stop @touchmove.stop @touchend.stop
      @click.stop @cancel.prevent="emit('close')">
      <header>
        <button :aria-pressed="!checking" @click="checking = false">中文译文</button>
        <button :aria-pressed="checking" @click="checking = true">上线自查</button>
        <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">英文原文 ↗</a>
        <button v-if="!checking" class="print" @click="printArticle">打印译文</button>
        <button class="quit" aria-label="关闭，返回图解" title="返回图解（Esc）" @click="emit('close')">×</button>
      </header>

      <div v-show="!checking" class="reader-body">
        <aside>
          <input type="search" v-model="query" ref="search" placeholder="搜索全文　Ctrl K" aria-label="搜索全文"
            @keydown.enter.prevent="!$event.isComposing && read(matches[0]?.id)">
          <small v-if="keyword" role="status">{{ matches.length }} 个章节匹配</small>
          <nav aria-label="译文目录">
            <button v-for="hit in matches" :key="hit.id" :data-section="hit.id"
              :aria-current="hit.id === active ? 'location' : undefined" @click="read(hit.id)">
              <span>{{ number(hit.id) }}</span><span>{{ hit.title }}<small v-if="hit.snippet">{{ hit.snippet }}</small></span>
            </button>
          </nav>
          <select :value="active" aria-label="选择章节" @change="read(Number($event.target.value))">
            <option v-for="hit in matches" :key="hit.id" :value="hit.id">{{ number(hit.id) }}　{{ hit.title }}</option>
          </select>
        </aside>
        <article ref="article" tabindex="0" aria-label="译文全文" @scroll.passive="onScroll">
          <section v-for="(html, id) in sections" :key="id">
            <div v-html="html" />
            <p class="credit" v-if="id === 0">英文原文　<a :href="sourceUrl" target="_blank" rel="noopener noreferrer">{{ originalTitle }} ↗</a></p>
          </section>
        </article>
      </div>

      <div v-if="checking" class="reader-body">
        <aside class="check-controls">
          <h2>生产环境检查清单</h2>
          <strong aria-live="polite">{{ done.size }} / {{ count }} 项已核对</strong>
          <progress :value="done.size" :max="count" aria-label="核对进度" />
          <label><input type="checkbox" v-model="remaining">只看未完成项</label>
          <button class="export" @click="exportChecks">导出 Markdown</button>
          <button :disabled="!done.size" @click="toggle(null)">清空勾选</button>
          <small>{{ unavailable ? '浏览器限制本地存储，请在关闭前导出。' : '记录保存在当前浏览器。导出文件包含所有检查项。' }}</small>
        </aside>
        <div class="tasks" tabindex="0">
          <section v-for="group in visibleGroups" :key="group.name">
            <h2>{{ group.name }} <small>{{ group.checked }} / {{ group.items.length }}</small></h2>
            <label v-for="item in group.visible" :key="item.id">
              <input type="checkbox" :checked="done.has(item.id)" @change="toggle(item.id)">
              {{ item.text }}
            </label>
          </section>
          <p v-if="!visibleGroups.length">已核对全部项目。</p>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.guide-reader {
  --ink:#17243b; --blue:#4c46d6; --muted:#576783; --line:#dde2ed; --bg:#f8f9fd;
  width:min(1220px,96vw); height:min(92dvh,1100px); max-width:none; max-height:none;
  box-sizing:border-box; border:0; border-radius:18px; padding:0; margin:auto;
  background:white; color:var(--ink); text-align:left; overflow:hidden;
  font:16px/1.65 "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  box-shadow:0 30px 90px #111a3330; overscroll-behavior:contain;
}
.guide-reader[open] {display:flex; flex-direction:column}
.guide-reader::backdrop {background:#101d38aa; backdrop-filter:blur(4px)}
.guide-reader * {box-sizing:border-box}
button,select,input {color:inherit; font:inherit}
button,select,input[type=checkbox],label {cursor:pointer}
button {padding:7px 10px; border:0; border-radius:7px; background:none; color:var(--muted)}
button:disabled {opacity:.42; cursor:default}
button:hover:not(:disabled),button[aria-pressed=true],button[aria-current] {background:#eeedfc; color:var(--blue)}
button:focus-visible,input:focus-visible,a:focus-visible,select:focus-visible {outline:2px solid var(--blue); outline-offset:1px}
a {color:var(--blue); text-decoration:none}
a:hover {text-decoration:underline}
header {display:flex; gap:9px; align-items:center; padding:12px 22px; border-bottom:1px solid var(--line); font-size:15px}
header a {margin-left:auto}
header button {font-weight:600}
.quit {font-size:28px; line-height:1; padding:4px 10px}
.reader-body {display:grid; grid-template-columns:minmax(245px,26%) minmax(0,1fr); flex:1; min-height:0}
aside {display:flex; flex-direction:column; gap:13px; min-height:0; min-width:0; padding:20px 15px; background:var(--bg); border-right:1px solid var(--line)}
aside input[type=search],aside select {width:100%; min-width:0; padding:9px 12px; border:1px solid #cbd4e4; border-radius:8px; background:white}
aside select {display:none}
nav,article,.tasks,.check-controls {overflow-y:auto; overscroll-behavior:contain; scrollbar-width:thin; scrollbar-color:#c7cfe0 transparent}
nav button {display:flex; width:100%; gap:10px; align-items:baseline; font-size:15px; text-align:left; overflow-wrap:anywhere}
nav button span:first-child {font:14px Consolas,monospace}
small {font-size:14px; color:var(--muted); font-weight:400}
nav small {display:block; margin-top:4px; font-size:13px}
article,.tasks {padding:0 clamp(24px,5vw,65px) 70px; font-size:17px; line-height:1.95; outline:none; overflow-wrap:anywhere}
section {padding:32px 0 16px; border-bottom:1px solid var(--line)}
section:last-child {border-bottom:0}
.credit {font-size:15px; color:var(--muted)}
article :deep(h1),article :deep(h2),article :deep(h3),article :deep(h4),.tasks h2,.check-controls h2 {font-weight:650; line-height:1.45; margin:0 0 15px}
article :deep(h1) {font-size:clamp(26px,3vw,35px)}
article :deep(h2),.tasks h2 {font-size:25px}
article :deep(h3) {font-size:21px; margin-top:28px}
article :deep(h4) {font-size:18px; margin-top:20px}
article :deep(p),article :deep(ul),article :deep(ol) {margin:14px 0}
article :deep(ul),article :deep(ol) {padding-left:26px; list-style:disc}
article :deep(ol) {list-style:decimal}
article :deep(li::marker) {color:var(--blue)}
article :deep(mark) {background:#ffe497; color:var(--ink)}
article :deep(code) {font:15px/1.65 Consolas,"Microsoft YaHei",monospace; color:#423bc0; background:#f1f0ff; padding:2px 5px; border-radius:4px}
article :deep(pre) {margin:0 0 20px; padding:19px; background:var(--ink); border-radius:10px 0 10px 10px; overflow:auto; white-space:pre; line-height:1.55}
article :deep(pre code) {padding:0; color:#e2ebfa; background:none}
article :deep(.copy-code) {display:block; margin:15px 0 0 auto; color:#e2ebfa; background:var(--ink); border:0; border-radius:7px 7px 0 0; padding:6px 12px 0; cursor:pointer; font-family:inherit; font-size:14px; line-height:1.5}
article :deep(table) {display:block; overflow:auto; border-collapse:collapse; font-size:15px; line-height:1.7}
article :deep(th),article :deep(td) {padding:10px 13px; border-bottom:1px solid var(--line); min-width:105px; vertical-align:top}
article :deep(th) {background:#f3f3fd}
.check-controls {padding:26px 21px}
.check-controls h2 {font-size:21px}
.check-controls strong {color:#087862}
.check-controls .export {background:var(--blue); color:#fff}
progress {width:100%; height:11px; accent-color:#087862}
label {display:flex; align-items:flex-start; gap:12px; padding:10px 0}
input[type=checkbox] {width:18px; height:18px; flex-shrink:0; margin:6px 0 0; accent-color:#087862}
.tasks h2 {display:flex; align-items:center; justify-content:space-between}
.tasks label:hover {color:var(--blue)}
@media (max-width:740px) {
  .guide-reader {height:100dvh; width:100vw; border-radius:0; font-size:15px}
  header {padding:9px; gap:3px; font-size:14px}
  header button {padding:7px}
  .print {display:none}
  .reader-body {display:flex; flex-direction:column}
  aside {display:grid; grid-template-columns:1fr 1fr; align-items:center; padding:10px; gap:7px; border:0; border-bottom:1px solid var(--line); flex-shrink:0}
  aside small {grid-row:2; grid-column:1/-1}
  aside select {display:block}
  nav {display:none}
  article,.tasks {padding:0 18px 45px; font-size:16px}
  article :deep(h2),.tasks h2 {font-size:22px}
  article :deep(pre code) {font-size:13px}
  .check-controls {padding:13px; font-size:14px; max-height:40dvh}
  .check-controls h2,.check-controls progress {display:none}
  .check-controls label {padding:0; align-items:center}
  .check-controls small {grid-row:3}
  input[type=checkbox] {margin-top:3px}
}
</style>
