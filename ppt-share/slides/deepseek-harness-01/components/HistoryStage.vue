<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ mode: string; step: number; lines: Record<string, string> }>()
const emit = defineEmits<{ seek: [step: number] }>()

const initialEvents = [
  { seq: 7, type: 'system/message', title: '系统提示词' },
  { seq: 8, type: 'user/message', title: '用户问题' },
  { seq: 9, type: 'user/message', title: '运行环境信息' },
  { seq: 10, type: 'user/message', title: 'Skill 列表' },
  { seq: 11, type: 'user/message', title: '时间信息' },
]
const injectionIndex = computed(() => Math.min(4, Math.max(0, props.step)))
const selectedEvent = computed(() => initialEvents[injectionIndex.value])
const initialSurface = computed(() => initialEvents.slice(0, injectionIndex.value + 1))
const selectedText = computed(() => {
  if (injectionIndex.value === 0) return props.lines[194]
  if (injectionIndex.value === 1) return props.lines[200]
  return selectedEvent.value.title
})

const eventLabels = ['系统提示词', '用户 A', '回答 A', '用户 B', '回答 B', '用户 C', '回答 C', '历史摘要']
const initialLog = [1, 2, 3, 4, 5, 6, 7]
const compactedLog = [...initialLog, 8]
const replacementStep = computed(() => Math.min(3, Math.max(0, props.step)))
const replacementLog = computed(() => replacementStep.value === 0 ? initialLog : compactedLog)
const replacementSurface = computed(() => replacementStep.value === 0 ? initialLog
  : replacementStep.value === 1 ? compactedLog : [1, 8, 6, 7])
const replacementNotes = [
  '原始事件顺序，也是当前 Surface 的顺序。',
  '事件 8 刚刚写入日志。仅过滤消息类型，会把它放到事件 6、7 之后。',
  'replace：用事件 8 替换 Surface 当前的事件 2–5。',
  'Surface 顺序是 [1, 8, 6, 7]，原始 Event Log 仍保留 1–8。',
]
const replacementNote = computed(() => replacementNotes[replacementStep.value])

const opStep = computed(() => Math.min(2, Math.max(0, props.step)))
const opNodes = computed(() => opStep.value === 0 ? [1, 2, 3] : opStep.value === 1 ? [1, 2, 3, 4] : [1, 5, 4])
const opBefore = computed(() => opStep.value === 2 ? [1, 2, 3, 4] : [1, 2, 3])
const appendCode = `if (plan?.kind === 'append') {
  state.nodes.push(plan.seq)
}`
const replaceCode = `else if (plan?.kind === 'replace') {
  state.nodes.splice(
    plan.startIdx,
    plan.endIdx - plan.startIdx + 1,
    plan.seq
  )
  state.replaceGeneration += 1
  state.contentGeneration += 1
}`

const toolSource = { seq: 21, type: 'tool/result', surfaceOp: 'append', sourceEventSeqs: [20] }
const compactSource = { seq: 8, type: 'user/message', surfaceOp: { op: 'replace', startSeq: 2, endSeq: 5 }, sourceEventSeqs: [2, 3, 4, 5] }
const sourceExample = computed(() => props.step > 0 ? compactSource : toolSource)
const sourceJson = computed(() => {
  const text = props.lines[props.step > 0 ? 252 : 249]
  if (text) {
    try { return JSON.stringify(JSON.parse(text), null, 2) } catch { return JSON.stringify(sourceExample.value, null, 2) }
  }
  return JSON.stringify(sourceExample.value, null, 2)
})

const replayStep = computed(() => Math.min(4, Math.max(0, props.step)))
const replayCount = computed(() => [0, 3, 5, 7, 8][replayStep.value])
const replayNodes = computed(() => replayCount.value === 8 ? [1, 8, 6, 7] : initialLog.slice(0, replayCount.value))
const replayCode = [
  'const surface = []',
  'for (const event of eventLog) {',
  '  const operation = event.surfaceOp',
  '  if (!operation) { continue }',
  "  if (operation === 'append') {",
  '    surface.push(event.seq)',
  '  }',
  "  if (operation.op === 'replace') {",
  '    const start = surface.indexOf(operation.startSeq)',
  '    const end = surface.indexOf(operation.endSeq)',
  '    surface.splice(start, end - start + 1, event.seq)',
  '  }',
  '}',
]
function replayLineActive(index: number): boolean {
  if (replayStep.value === 0) return index === 0
  if (replayStep.value === 4) return index >= 7 && index <= 11
  return index >= 1 && index <= 6
}
</script>

<template>
  <div class="history-stage">
    <div v-if="mode === 'inject'" class="injection">
      <div class="inject-main">
        <div class="events-pane">
          <header class="section-label">Event Log <span>首次请求 · 节选</span></header>
          <button v-for="(event, index) in initialEvents" :key="event.seq" class="event-line" :class="{ 'row-selected': index === injectionIndex, 'row-done': index < injectionIndex }" @click="emit('seek', index)">
            <span class="seq">#{{ event.seq }}</span><span class="event-type">{{ event.type }}</span><span>{{ event.title }}</span><span class="event-check">{{ index <= injectionIndex ? '✓' : '·' }}</span>
          </button>
          <div class="other-request"><span class="seq">#12</span><div><strong>request/header</strong><p>工具定义、模型配置等</p></div><span>Tools</span></div>
        </div>
        <div class="inject-preview">
          <header class="section-label"><span class="event-badge">#{{ selectedEvent.seq }}</span>{{ selectedEvent.title }}</header>
          <div class="original-text" :class="{ quotation: injectionIndex < 2 }">{{ selectedText }}</div>
          <div v-if="injectionIndex >= 2" class="inject-note">{{ selectedEvent.type }} · 自动注入</div>
          <div class="surface-label">下一次模型请求</div>
          <div class="request-fields"><span class="request-field"><b>Message[]</b> 历史消息</span><span class="request-plus">+</span><span class="request-field separate"><b>Tools</b> 工具定义</span></div>
          <p class="small-note">#12 的工具定义通过请求字段提供。</p>
        </div>
      </div>
      <div class="surface-strip"><span class="section-label">Surface</span><TransitionGroup name="history-list" tag="div" class="inline-nodes"><span v-for="event in initialSurface" :key="event.seq" class="small-node" :class="{ current: event.seq === selectedEvent.seq }">{{ event.seq }}</span></TransitionGroup><span class="array-display">[{{ initialSurface.map(event => event.seq).join(', ') }}]</span></div>
    </div>

    <div v-else-if="mode === 'replace'" class="replace-mode">
      <div class="replace-strip">
        <header class="section-label">Event Log <span>按记录顺序，只追加</span></header>
        <TransitionGroup name="history-list" tag="div" class="node-track">
          <div v-for="seq in replacementLog" :key="seq" class="sequence-node" :class="{ archived: replacementStep >= 2 && seq >= 2 && seq <= 5, addition: seq === 8, oldrange: replacementStep === 1 && seq >= 2 && seq <= 5 }"><b>{{ seq }}</b><span>{{ eventLabels[seq - 1] }}</span></div>
        </TransitionGroup>
      </div>
      <div class="replace-divider"><div><span v-if="replacementStep === 1" class="filter-status">filter → [1, 2, 3, 4, 5, 6, 7, 8]</span><span v-else-if="replacementStep >= 2" class="replace-status">replace(2…5, 8)</span><span v-else class="muted">SurfaceOp: append</span></div><p>{{ replacementNote }}</p></div>
      <div class="replace-strip">
        <header class="section-label">Surface <span>下一次模型可见历史</span></header>
        <TransitionGroup name="history-list" tag="div" class="node-track">
          <div v-for="seq in replacementSurface" :key="seq" class="sequence-node" :class="{ oldrange: replacementStep === 1 && seq >= 2 && seq <= 5, addition: seq === 8, wrongplace: seq === 8 && replacementStep === 1 }"><b>{{ seq }}</b><span>{{ eventLabels[seq - 1] }}</span></div>
        </TransitionGroup>
      </div>
      <div class="sequence-footer"><span>Surface = <b>[{{ replacementSurface.join(', ') }}]</b></span><span v-if="replacementStep === 1" class="coral">摘要没有出现在 C 对话之前</span><span v-if="replacementStep >= 2" class="green">摘要位于 6、7 之前</span></div>
    </div>

    <div v-else-if="mode === 'op'" class="op-mode">
      <div class="code-panel">
        <header class="section-label">源码中的两种操作</header>
        <div class="code-segment" :class="{ 'code-active': opStep === 1 }"><pre>{{ appendCode }}</pre></div>
        <div class="code-segment" :class="{ 'code-active': opStep === 2 }"><pre>{{ replaceCode }}</pre></div>
      </div>
      <div class="op-example">
        <header class="section-label">surfaceOp <span>将事件放进 Surface</span></header>
        <div class="op-values"><span :class="{ 'value-active': opStep === 1 }">'append'</span><span :class="{ 'value-active': opStep === 2 }">{ op: 'replace', startSeq, endSeq }</span></div>
        <div class="op-caption">操作前</div><div class="inline-nodes before-op"><span v-for="seq in opBefore" :key="seq" class="small-node" :class="{ oldrange: opStep === 2 && (seq === 2 || seq === 3) }">{{ seq }}</span></div>
        <div class="action-statement" :class="{ green: opStep === 2 }"><span class="down">↓</span>{{ opStep === 0 ? '已存在 3 个节点' : opStep === 1 ? 'push(4)' : 'splice(1, 2, 5)' }}</div>
        <div class="op-caption">操作后</div><TransitionGroup name="history-list" tag="div" class="inline-nodes after-op"><span v-for="seq in opNodes" :key="seq" class="small-node" :class="{ current: (opStep === 1 && seq === 4) || (opStep === 2 && seq === 5) }">{{ seq }}</span></TransitionGroup>
        <p class="small-note">{{ opStep === 2 ? 'startSeq=2、endSeq=3 对应当前 Surface 的位置索引 1 和 2。' : opStep === 1 ? '事件 4 进入队尾。' : 'append 与 replace 都产生确定的节点顺序。' }}</p>
      </div>
    </div>

    <div v-else-if="mode === 'sources'" class="sources-mode">
      <div class="code-panel"><header class="section-label">{{ step > 0 ? '压缩摘要' : '工具执行结果' }} · 原稿 JSON</header><pre class="source-code">{{ sourceJson }}</pre></div>
      <div class="source-diagram">
        <header class="section-label">sourceEventSeqs <span>来源事件</span></header>
        <div class="source-head">当前事件</div>
        <div class="source-result"><b>#{{ sourceExample.seq }}</b><div><span>{{ sourceExample.type }}</span><strong>{{ step > 0 ? '历史摘要' : '工具执行结果' }}</strong></div></div>
        <div class="source-arrow"><span>sourceEventSeqs:</span> [{{ sourceExample.sourceEventSeqs.join(', ') }}]</div>
        <div class="source-head">引用的原始日志事件</div>
        <div class="source-nodes"><div v-for="seq in sourceExample.sourceEventSeqs" :key="seq" class="source-node"><b>#{{ seq }}</b><span>{{ step > 0 ? eventLabels[seq - 1] : 'tool/call' }}</span></div></div>
        <p class="source-explain">{{ step > 0 ? (lines[253] || '表示这条摘要引用了哪些历史事件') : (lines[250] || '表示事件 21 是执行事件 20 对应的工具调用产生的结果') }}</p>
      </div>
    </div>

    <div v-else-if="mode === 'rebuild'" class="rebuild-mode">
      <div class="code-panel replay-code"><header class="section-label">重建 Surface · 简化代码</header><pre><span v-for="(line, index) in replayCode" :key="index" :class="{ 'replay-code-current': replayLineActive(index) }">{{ line }}</span></pre></div>
      <div class="replay-diagram">
        <header class="section-label">持久化 Event Log <span>已回放 {{ replayCount }} / 8</span></header>
        <div class="replay-log"><button v-for="seq in compactedLog" :key="seq" class="replay-node" :class="{ 'replayed': seq <= replayCount, addition: seq === 8 && replayCount === 8 }" :title="`回放至事件 ${seq}`" @click="emit('seek', seq <= 3 ? 1 : seq <= 5 ? 2 : seq <= 7 ? 3 : 4)"><b>{{ seq }}</b><span>{{ seq === 8 ? 'replace' : 'append' }}</span></button></div>
        <div class="replay-action"><span class="down">↓</span>{{ replayStep === 0 ? '程序重启，内存 Surface 清空' : replayStep === 4 ? '执行原始日志中最后一条 replace 操作' : `按日志次序回放 append 事件 1–${replayCount}` }}</div>
        <header class="section-label">内存中的 Surface <span>{{ replayStep === 4 ? '恢复完成' : '正在重建' }}</span></header>
        <div class="replay-memory"><div v-if="!replayNodes.length" class="empty-surface">[ ]</div><TransitionGroup name="history-list" tag="div" class="inline-nodes"><span v-for="seq in replayNodes" :key="seq" class="small-node" :class="{ current: seq === 8 }">{{ seq }}</span></TransitionGroup></div>
        <p class="surface-result">Surface = <b>[{{ replayNodes.join(', ') }}]</b></p>
        <p v-if="replayStep === 4" class="replay-done">✓ 恢复了与压缩后完全相同的顺序</p>
        <p v-else class="small-note">只要事件日志相同，重放相同的操作即可重建相同的 Surface 顺序。</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.history-stage { width: 1160px; height: 474px; overflow: hidden; box-sizing: border-box; padding: 13px 22px 8px; color: #f3f6fa; font: 16px/1.45 'Microsoft YaHei','微软雅黑', sans-serif; }
.history-stage * { box-sizing: border-box; }
.history-stage button { font: inherit; color: inherit; border: 0; background: transparent; cursor: pointer; }
.history-stage button:focus-visible { outline: 2px solid #81c9ff; outline-offset: -2px; }
.history-stage h3, .history-stage p { margin: 0; }
.history-stage pre { color: #f3f6fa; font: 17px/1.55 Consolas, 'Cascadia Code', monospace; margin: 0; white-space: pre-wrap; }
.history-stage b, .history-stage strong { font-weight: 650; }
.section-label { min-height: 37px; border-bottom: 1px solid #334252; display: flex; align-items: center; justify-content: space-between; color: #81c9ff; font-weight: 650; font-size: 18px; }
.section-label span { color: #abbccc; font-weight: 400; font-size: 13px; }
.small-note, .muted { color: #abbccc; font-size: 14px; }
.green { color: #a4e5ae !important; }
.coral { color: #ff957e !important; }
.injection { height: 100%; display: flex; flex-direction: column; }
.inject-main { flex: 1; min-height: 0; display: grid; grid-template-columns: 530px minmax(0,1fr); gap: 40px; }
.event-line { width: 100%; display: grid; grid-template-columns: 56px 194px minmax(0,1fr) 18px; gap: 10px; align-items: center; border-bottom: 1px solid #334252 !important; text-align: left; padding: 8px 12px; min-height: 48px; color: #abbccc; }
.event-line.row-done { color: #f3f6fa; }
.event-line.row-selected { background: #81c9ff14; color: #f3f6fa; box-shadow: inset 3px 0 #81c9ff; }
.event-line:hover { background: #81c9ff12; }
.seq { color: #81c9ff; font: 17px Consolas, monospace; }
.event-type { color: #abbccc; font: 16px Consolas, monospace; }
.row-selected .event-type { color: #81c9ff; }
.event-check { color: #a4e5ae; text-align: right; }
.other-request { display: grid; grid-template-columns: 56px 1fr 60px; align-items: center; gap: 10px; min-height: 73px; margin: 14px 0 0; border: 1px solid #334252; padding: 8px 12px; }
.other-request strong, .other-request span:last-child { font: 16px Consolas, monospace; color: #ffe278; }
.other-request p { font-size: 14px; color: #abbccc; margin-top: 4px; }
.inject-preview .section-label { justify-content: flex-start; gap: 16px; }
.event-badge { display: inline-block; color: #81c9ff !important; font: 17px Consolas, monospace !important; }
.original-text { margin: 18px 0 10px; min-height: 156px; padding: 8px 19px; line-height: 1.65; font-size: 22px; overflow-wrap: anywhere; color: #f3f6fa; }
.original-text.quotation { border-left: 2px solid #81c9ff; font-size: 17px; }
.inject-note { color: #abbccc; font: 15px Consolas, monospace; }
.surface-label { color: #abbccc; font-size: 14px; margin: 17px 0 8px; }
.request-fields { display: flex; gap: 12px; align-items: center; font-size: 15px; margin-bottom: 7px; }
.request-field { border-bottom: 2px solid #81c9ff; padding: 6px 3px; color: #abbccc; }
.request-field b { margin-right: 6px; color: #81c9ff; font-family: Consolas, monospace; }
.request-field.separate { border-color: #ffe278; }
.request-field.separate b { color: #ffe278; }
.request-plus { color: #abbccc; }
.surface-strip { height: 65px; display: flex; align-items: center; border-top: 1px solid #334252; gap: 24px; }
.surface-strip .section-label { border-bottom: 0; }
.inline-nodes { position: relative; display: flex; align-items: center; gap: 10px; min-width: 0; }
.small-node { display: grid; place-items: center; width: 51px; height: 45px; border: 1px solid #52677c; color: #f3f6fa; border-radius: 3px; font: 19px Consolas, monospace; background: #0d141c; }
.small-node.current { color: #a4e5ae; border-color: #a4e5ae; box-shadow: inset 0 0 16px #a4e5ae14; }
.array-display { color: #a4e5ae; margin-left: auto; font: 19px Consolas, monospace; }
.replace-mode { display: flex; flex-direction: column; gap: 13px; height: 100%; }
.replace-strip .section-label { border: 0; min-height: 34px; }
.node-track { display: flex; position: relative; min-height: 74px; gap: 11px; align-items: center; }
.sequence-node { width: 125px; height: 67px; border: 1px solid #52677c; background: #111b25; border-radius: 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; text-align: center; white-space: nowrap; }
.sequence-node b { font: 23px Consolas, monospace; color: #81c9ff; }
.sequence-node span { font-size: 13px; color: #abbccc; }
.sequence-node.archived { opacity: .47; border-style: dashed; }
.oldrange { border-color: #ff957e !important; background: #ff957e10 !important; }
.oldrange b, .oldrange span, .small-node.oldrange { color: #ff957e; }
.sequence-node.addition { background: #a4e5ae13; border-color: #a4e5ae; }
.sequence-node.addition b, .sequence-node.addition span { color: #a4e5ae; }
.sequence-node.wrongplace { border-color: #ff957e; border-style: dashed; }
.replace-divider { min-height: 119px; display: flex; flex-direction: column; justify-content: center; padding: 8px 0 8px 14px; border-left: 2px solid #334252; }
.replace-divider p { color: #abbccc; font-size: 16px; margin-top: 8px; }
.filter-status, .replace-status { font: 21px Consolas, monospace; }
.filter-status { color: #ff957e; }
.replace-status { color: #a4e5ae; }
.sequence-footer { display: flex; font-size: 15px; color: #abbccc; justify-content: space-between; align-items: center; margin-top: auto; border-top: 1px solid #334252; padding-top: 10px; }
.sequence-footer b { color: #81c9ff; font: 18px Consolas, monospace; }
.op-mode, .sources-mode, .rebuild-mode { height: 100%; display: grid; grid-template-columns: 524px minmax(0,1fr); gap: 36px; }
.code-panel { border-right: 1px solid #334252; padding-right: 24px; min-width: 0; }
.code-segment { margin-top: 13px; padding: 9px 13px; color: #abbccc; border-left: 2px solid #334252; }
.code-segment pre { color: #abbccc; font-size: 16px; line-height: 1.43; }
.code-segment.code-active { border-color: #81c9ff; background: #81c9ff0a; }
.code-segment.code-active pre { color: #a4e5ae; }
.op-values { margin: 17px 0 18px; display: flex; flex-wrap: wrap; gap: 8px; }
.op-values span { font: 15px Consolas, monospace; color: #abbccc; border: 1px solid #334252; padding: 7px 9px; }
.op-values span.value-active { color: #81c9ff; border-color: #81c9ff; }
.op-caption { color: #abbccc; margin: 10px 0 5px; font-size: 14px; }
.before-op, .after-op { height: 58px; }
.action-statement { height: 49px; display: flex; gap: 14px; align-items: center; font: 20px Consolas, monospace; color: #81c9ff; }
.down { font-size: 26px; color: #81c9ff; }
.op-example .small-note { margin-top: 16px; }
.source-code { color: #a4e5ae !important; font-size: 17px !important; line-height: 1.4 !important; padding: 16px 12px; overflow-wrap: anywhere; }
.source-head { color: #abbccc; font-size: 13px; padding: 14px 0 9px; }
.source-result { min-height: 68px; width: max-content; padding: 10px 23px; border: 1px solid #81c9ff; display: flex; align-items: center; gap: 20px; }
.source-result > b { color: #81c9ff; font: 26px Consolas, monospace; }
.source-result div { display: flex; gap: 4px; flex-direction: column; }
.source-result div span { font: 15px Consolas, monospace; color: #abbccc; }
.source-result div strong { color: #f3f6fa; }
.source-arrow { margin-left: 46px; min-height: 53px; display: flex; gap: 12px; align-items: center; font: 16px Consolas, monospace; color: #a4e5ae; border-left: 2px solid #a4e5ae; padding: 0 14px; }
.source-arrow span { color: #abbccc; }
.source-nodes { display: flex; gap: 10px; min-height: 61px; }
.source-node { width: 110px; height: 61px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid #52677c; gap: 4px; }
.source-node b { color: #a4e5ae; font: 21px Consolas, monospace; }
.source-node span { color: #abbccc; font-size: 14px; }
.source-explain { margin-top: 22px !important; padding-left: 12px; border-left: 2px solid #a4e5ae; font-size: 16px; color: #f3f6fa; }
.rebuild-mode { grid-template-columns: 560px minmax(0,1fr); gap: 30px; }
.replay-code pre { margin-top: 15px; font-size: 14px; line-height: 1.85; white-space: pre; color: #abbccc; }
.replay-code pre span { display: block; padding: 0 3px; width: 100%; min-height: 1.85em; }
.replay-code-current { color: #a4e5ae; background: #a4e5ae0c; }
.replay-log { display: flex; gap: 7px; flex-wrap: wrap; min-height: 58px; margin-top: 14px; }
.replay-node { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 48px; height: 55px; border: 1px solid #334252 !important; border-radius: 3px; }
.replay-node b { color: #abbccc; font: 19px Consolas, monospace; }
.replay-node span { font: 10px Consolas, monospace; color: #abbccc; }
.replay-node.replayed { background: #81c9ff0c; border-color: #81c9ff !important; }
.replay-node.replayed b, .replay-node.replayed span { color: #81c9ff; }
.replay-node.addition { background: #a4e5ae14; border-color: #a4e5ae !important; }
.replay-node.addition b, .replay-node.addition span { color: #a4e5ae; }
.replay-action { min-height: 76px; display: flex; align-items: center; gap: 14px; color: #abbccc; font-size: 14px; }
.replay-memory { min-height: 83px; display: flex; align-items: center; justify-content: flex-start; padding: 7px 0; }
.replay-memory .inline-nodes { gap: 6px; }
.replay-memory .small-node { width: 47px; height: 43px; }
.empty-surface { color: #abbccc; font: 30px Consolas, monospace; }
.surface-result { border-bottom: 1px solid #334252; padding: 9px 0 16px; color: #abbccc; font: 18px Consolas, monospace; }
.surface-result b { color: #a4e5ae; }
.replay-done { color: #a4e5ae; margin-top: 18px !important; }
.replay-diagram .small-note { margin-top: 16px; }
.history-list-move, .history-list-enter-active, .history-list-leave-active { transition: transform .45s ease, opacity .35s ease; }
.history-list-enter-from { transform: translateY(12px); opacity: 0; }
.history-list-leave-to { transform: translateY(-12px); opacity: 0; }
.history-list-leave-active { position: absolute; }
</style>
