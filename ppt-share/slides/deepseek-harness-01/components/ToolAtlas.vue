<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ mode: string; step: number; lines: Record<string, string> }>()
const emit = defineEmits<{ seek: [step: number] }>()

function parseTable(raw?: string): string[][] {
  if (!raw) return []
  return raw.trim().replace(/^\|/, '').replace(/\|$/, '')
    .split(/\|\s*\|/)
    .map(row => row.split('|').map(cell => cell.trim()))
    .filter(row => row.length > 1 && !row.every(cell => /^:?-+:?$/.test(cell)))
}

const sourceTools = computed(() => parseTable(props.lines[322]))
const toolHeaders = computed(() => sourceTools.value[0] ?? ['工具包', '模型可见名称', '依赖', '写入／影响', '随产品发布的别名', '部署说明'])
const tools = computed(() => sourceTools.value.slice(1))
const sourcePlugins = computed(() => parseTable(props.lines[371]))
const plugins = computed(() => sourcePlugins.value.slice(1))
const pageSize = 4
const pageCount = computed(() => Math.max(1, Math.ceil(tools.value.length / pageSize)))
const page = computed(() => Math.min(Math.max(0, props.step), pageCount.value - 1))
const pageRows = computed(() => tools.value.slice(page.value * pageSize, (page.value + 1) * pageSize))
const selectedTool = ref<string[] | null>(null)
const pluginIndex = computed(() => Math.min(Math.max(0, props.step), Math.max(0, plugins.value.length - 1)))
watch(() => [props.step, props.mode], () => { selectedTool.value = null })

const methods = ['文字匹配', '正则匹配', 'BM25']
const examples = ['读取', 'im_read|read_mcp|stagehand', 'PowerShell 执行 命令']
const queries = ref([...examples])
const searchMode = computed(() => Math.min(Math.max(0, props.step), methods.length - 1))
const query = computed({
  get: () => queries.value[searchMode.value],
  set: (value: string) => { queries.value[searchMode.value] = value },
})

// The full text of each original row is the corpus for these illustrative search methods.
const corpus = computed(() => tools.value.map(row => ({ row, text: row.join(' ') })))
const queryError = computed(() => {
  if (searchMode.value !== 1 || !query.value.trim()) return ''
  try { new RegExp(query.value, 'iu'); return '' } catch { return '正则表达式语法无效' }
})

function tokens(text: string): string[] {
  return text.toLowerCase().match(/\p{Script=Han}|[a-z0-9]+/gu) ?? []
}

function bm25(text: string, documents: string[], termQuery: string): number {
  const terms = [...new Set(tokens(termQuery))]
  const documentTokens = documents.map(tokens)
  const docTokens = tokens(text)
  const averageLength = documentTokens.reduce((sum, doc) => sum + doc.length, 0) / Math.max(1, documents.length)
  const k1 = 1.2
  const b = 0.75
  return terms.reduce((score, term) => {
    const tf = docTokens.filter(token => token === term).length
    if (tf === 0) return score
    const df = documentTokens.filter(doc => doc.includes(term)).length
    const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5))
    return score + idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * docTokens.length / Math.max(1, averageLength)))
  }, 0)
}

const results = computed(() => {
  const value = query.value.trim()
  if (!value || queryError.value) return []
  if (searchMode.value === 1) {
    const regex = new RegExp(value, 'iu')
    return corpus.value.flatMap(({ row, text }) => regex.test(text) ? [{ row, score: null }] : [])
  }
  if (searchMode.value === 2) {
    const documents = corpus.value.map(item => item.text)
    return corpus.value.map(({ row, text }) => ({ row, score: bm25(text, documents, value) }))
      .filter(item => item.score > 0)
      .sort((left, right) => right.score - left.score)
  }
  const terms = value.toLowerCase().split(/\s+/)
  return corpus.value.flatMap(({ row, text }) => terms.every(term => text.toLowerCase().includes(term)) ? [{ row, score: null }] : [])
})
</script>

<template>
  <div class="atlas">
    <div v-if="mode === 'tools'" class="tools-mode">
      <div class="atlas-bar">
        <span>工具目录节选 · <b>{{ tools.length }}</b> 条记录</span>
        <span class="muted">点击一行查看工具详情</span>
        <nav class="pages" aria-label="工具表分页">
          <button v-for="index in pageCount" :key="index" :class="{ active: page === index - 1 }" @click="emit('seek', index - 1)">{{ index }}</button>
        </nav>
      </div>
      <div class="table-wrap">
        <table class="tool-table">
          <colgroup><col style="width: 20%"><col style="width: 18%"><col style="width: 18%"><col style="width: 15%"><col style="width: 10%"><col style="width: 19%"></colgroup>
          <thead><tr><th v-for="header in toolHeaders" :key="header">{{ header }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in pageRows" :key="row[0]" @click="selectedTool = row">
              <td v-for="(cell, column) in row" :key="column" :class="{ toolname: column === 1, packagename: column === 0 }">
                <button v-if="column === 0" type="button" class="package-button" :aria-label="`展开 ${row[0]}`" @click.stop="selectedTool = row"><span class="cell-text">{{ cell }}</span></button>
                <span v-else class="cell-text">{{ cell }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-foot"><span>{{ page * pageSize + 1 }}–{{ Math.min((page + 1) * pageSize, tools.length) }} / {{ tools.length }}</span><a :href="lines[320]" target="_blank" rel="noreferrer">DeepSeek Harness 工具目录 ↗</a></div>
    </div>

    <div v-else-if="mode === 'search'" class="search-mode">
      <div class="search-controls">
        <div class="method-nav" aria-label="检索示意方法">
          <button v-for="(method, index) in methods" :key="method" :class="{ active: searchMode === index }" @click="emit('seek', index)">{{ method }}</button>
        </div>
        <p class="search-note">用 {{ tools.length }} 条工具包记录演示三种检索方法。</p>
        <label for="atlas-query">输入查询</label>
        <div class="query-field"><span>⌕</span><input id="atlas-query" v-model="query" type="text" maxlength="100" placeholder="输入工具名、描述或表达式" spellcheck="false" autocomplete="off"></div>
        <p v-if="queryError" class="query-error">{{ queryError }}</p>
        <button class="reset-query" @click="query = examples[searchMode]">恢复示例</button>
        <div class="search-explain">
          <strong>{{ methods[searchMode] }}</strong>
          <p v-if="searchMode === 0">在包名、工具名、依赖与部署说明等表格内容中做不区分大小写的文本包含匹配；空格分隔多项条件，全部命中才返回。</p>
          <p v-else-if="searchMode === 1">用正则表达式任意组合多个模式，例如 <code>im_read|read_mcp</code>。</p>
          <p v-else>词频与逆文档频率结合文档长度评分，得分高的记录优先。此处以拉丁字母单词和汉字为简化切词单位。</p>
          <p class="dim">点击右侧结果查看工具详情。</p>
        </div>
      </div>
      <div class="search-results">
        <div class="results-head"><span>检索结果</span><span><b>{{ results.length }}</b> / {{ tools.length }} 条工具包记录</span></div>
        <div v-if="!results.length" class="empty"><span v-if="queryError">请调整表达式。</span><span v-else-if="!query.trim()">输入查询以查看结果。</span><span v-else>未发现匹配记录，试着更换查询词。</span></div>
        <div v-else class="matches">
          <button v-for="(result, index) in results" :key="result.row[0]" class="match" @click="selectedTool = result.row">
            <span class="rank">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="match-info"><strong>{{ result.row[1] }}</strong><span>{{ result.row[0] }}</span></span>
            <span v-if="result.score !== null" class="score">{{ result.score.toFixed(2) }}</span>
            <span v-else class="hit">匹配</span>
            <span class="chevron">›</span>
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="mode === 'plugins'" class="plugins-mode">
      <div class="plugin-header"><span>{{ sourcePlugins[0]?.[0] ?? '我们观察到的现象' }}</span><span>{{ sourcePlugins[0]?.[1] ?? '背后的插件或模块' }}</span></div>
      <button v-for="(row, index) in plugins" :key="row[1]" type="button" class="plugin-row" :class="{ selected: pluginIndex === index, previous: pluginIndex > index }" @click="emit('seek', index)">
        <span class="plugin-phenomenon">{{ row[0] }}</span><span class="connector" aria-hidden="true"></span><span class="plugin-name">{{ row[1] }}</span>
      </button>
    </div>

    <div v-if="selectedTool" class="detail-scrim" @click.self="selectedTool = null">
      <section class="detail" role="dialog" aria-label="工具详情" @keydown.esc="selectedTool = null">
        <div class="detail-head"><div><strong>{{ selectedTool[0] }}</strong><p>工具详情</p></div><button type="button" @click="selectedTool = null" aria-label="关闭工具详情">×</button></div>
        <dl><template v-for="(cell, index) in selectedTool" :key="index"><dt>{{ toolHeaders[index] }}</dt><dd>{{ cell }}</dd></template></dl>
      </section>
    </div>
  </div>
</template>

<style scoped>
.atlas { position: relative; box-sizing: border-box; width: 1160px; height: 474px; padding: 10px 22px 8px; overflow: hidden; color: #f3f6fa; font: 16px/1.38 'Microsoft YaHei', '微软雅黑', sans-serif; }
.atlas * { box-sizing: border-box; }
.atlas button, .atlas input { font: inherit; }
.atlas button { cursor: pointer; color: inherit; border: 0; background: transparent; }
.atlas button:focus-visible, .atlas input:focus-visible { outline: 2px solid #81c9ff; outline-offset: 2px; }
.atlas b { color: #a4e5ae; font-weight: 700; }
.muted, .dim { color: #abbccc; }
.atlas-bar { display: flex; align-items: center; gap: 24px; height: 39px; border-bottom: 1px solid #334252; padding-bottom: 8px; }
.atlas-bar > .muted { margin-left: auto; font-size: 13px; }
.pages { display: flex; gap: 6px; }
.pages button { width: 33px; height: 28px; border: 1px solid #334252; border-radius: 3px; color: #abbccc; }
.pages button:hover, .pages button.active { color: #81c9ff; border-color: #81c9ff; background: #81c9ff12; }
.tools-mode { height: 100%; display: flex; flex-direction: column; gap: 7px; }
.table-wrap { flex: 1; min-height: 0; }
.tool-table { width: 100%; table-layout: fixed; border-collapse: collapse; text-align: left; font-size: 13px; line-height: 1.43; }
.tool-table th { height: 36px; color: #abbccc; font-weight: 600; border-bottom: 1px solid #334252; padding: 7px 9px; text-align: left; }
.tool-table td { vertical-align: top; height: 82px; padding: 10px 9px; border-bottom: 1px solid #334252; cursor: pointer; }
.tool-table tr:hover td { background: #81c9ff0d; }
.tool-table .toolname { color: #a4e5ae; }
.tool-table .packagename { color: #81c9ff; }
.tool-table .cell-text { overflow: hidden; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
.package-button { margin: 0; padding: 0; text-align: left; width: 100%; }
.table-foot { color: #abbccc; font-size: 12px; height: 25px; display: flex; justify-content: space-between; align-items: center; }
.search-mode { display: grid; height: 100%; grid-template-columns: 344px minmax(0,1fr); gap: 32px; }
.search-controls { display: flex; flex-direction: column; min-width: 0; }
.method-nav { display: flex; border-bottom: 1px solid #334252; }
.method-nav button { flex: 1; color: #abbccc; padding: 11px 3px 9px; font-size: 15px; border-bottom: 2px solid transparent; }
.method-nav button.active { color: #81c9ff; border-color: #81c9ff; font-weight: 700; }
.search-note { color: #abbccc; font-size: 13px; line-height: 1.6; margin: 13px 0 20px; }
.search-controls label { font-weight: 600; font-size: 15px; margin-bottom: 8px; }
.query-field { border: 1px solid #52677c; border-radius: 4px; display: flex; height: 46px; align-items: center; overflow: hidden; padding: 0 11px; gap: 9px; background: #0d141c; }
.query-field > span { color: #81c9ff; font-size: 26px; }
.query-field > input { flex: 1; min-width: 0; background: transparent; color: #f3f6fa; border: 0; outline: 0; padding: 0; font-size: 15px; }
.query-field:focus-within { border-color: #81c9ff; }
.query-field > input:focus-visible { outline: none; }
.query-error { color: #ff957e; font-size: 12px; margin: 5px 0 0; }
.reset-query { color: #81c9ff !important; align-self: flex-end; padding: 6px 0; font-size: 12px !important; }
.search-explain { margin-top: 23px; padding-top: 15px; border-top: 1px solid #334252; font-size: 15px; line-height: 1.6; }
.search-explain strong { color: #ffe278; font-size: 18px; }
.search-explain p { margin: 12px 0; }
.search-explain code { color: #81c9ff; font-family: Consolas, monospace; }
.search-explain .dim { font-size: 13px; }
.search-results { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.results-head { height: 44px; border-bottom: 1px solid #334252; display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 600; }
.results-head > span:last-child { color: #abbccc; font-size: 14px; font-weight: 400; }
.matches { min-height: 0; flex: 1; overflow: auto; scrollbar-color: #334252 transparent; }
.match { text-align: left; display: grid; width: 100%; grid-template-columns: 33px minmax(0,1fr) 73px 20px; align-items: center; min-height: 55px; border-bottom: 1px solid #334252 !important; gap: 8px; }
.match:hover { background: #81c9ff12 !important; }
.rank, .chevron { color: #abbccc; }
.rank { font: 13px Consolas, monospace; }
.match-info { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.match-info > strong, .match-info > span { text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
.match-info > strong { font-size: 14px; color: #a4e5ae; font-weight: 600; }
.match-info > span { font-size: 12px; color: #81c9ff; }
.match .score { color: #ffe278; text-align: right; font: 14px Consolas, monospace; }
.match .hit { font-size: 12px; color: #a4e5ae; text-align: right; }
.match .chevron { text-align: right; font-size: 20px; }
.empty { color: #abbccc; display: grid; flex: 1; place-items: center; font-size: 17px; }
.plugins-mode { height: 100%; display: flex; flex-direction: column; }
.plugin-header { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #334252; color: #abbccc; font-size: 14px; padding: 5px 24px 8px; text-align: left; }
.plugin-header span:last-child { padding-left: 94px; }
.plugin-row { position: relative; display: grid; flex: 1; min-height: 0; grid-template-columns: minmax(0, 1fr) 148px minmax(0, 1fr); gap: 20px; align-items: center; text-align: left; padding: 2px 24px; height: 40px; border-bottom: 1px solid #334252 !important; }
.plugin-row:hover, .plugin-row.selected { background: #81c9ff12 !important; }
.plugin-row.selected:before { position: absolute; content: ''; left: 0; top: 0; bottom: 0; width: 3px; background: #81c9ff; }
.plugin-phenomenon { color: #abbccc; font-size: 18px; white-space: nowrap; }
.plugin-name { color: #abbccc; font: 18px Consolas, monospace; }
.plugin-row.previous .plugin-name { color: #a4e5ae; }
.plugin-row.previous .plugin-phenomenon { color: #f3f6fa; }
.plugin-row.selected .plugin-phenomenon { color: #f3f6fa; font-weight: 700; }
.plugin-row.selected .plugin-name { color: #ffe278; font-weight: 700; }
.connector { height: 1px; background: #334252; position: relative; width: 100%; }
.connector:after { content: ''; position: absolute; right: 0; top: -3px; width: 7px; height: 7px; border-right: 1px solid #52677c; border-top: 1px solid #52677c; transform: rotate(45deg); }
.plugin-row.selected .connector, .plugin-row.previous .connector { background: #81c9ff; }
.plugin-row.selected .connector:after, .plugin-row.previous .connector:after { border-color: #81c9ff; }
.detail-scrim { position: absolute; z-index: 4; inset: 0; padding: 14px 24px; background: #0d141ceb; display: grid; place-items: center; }
.detail { width: 100%; height: 100%; overflow: hidden; display: flex; flex-direction: column; border: 1px solid #52677c; background: #111b25; padding: 16px 24px; }
.detail-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #334252; padding-bottom: 10px; gap: 18px; }
.detail-head strong { display: block; color: #81c9ff; font-size: 21px; overflow-wrap: anywhere; }
.detail-head p { margin: 4px 0 0; font-size: 12px; color: #abbccc; }
.detail-head button { font-size: 28px; line-height: 1; color: #abbccc; padding: 0 6px; }
.detail dl { flex: 1; min-height: 0; overflow: auto; display: grid; grid-template-columns: 165px minmax(0, 1fr); align-content: start; margin: 12px 0 0; font-size: 15px; gap: 0 18px; scrollbar-color: #334252 transparent; }
.detail dt, .detail dd { padding: 9px 0; border-bottom: 1px solid #334252; margin: 0; }
.detail dt { color: #abbccc; }
.detail dd { line-height: 1.55; overflow-wrap: anywhere; white-space: pre-wrap; }
</style>
