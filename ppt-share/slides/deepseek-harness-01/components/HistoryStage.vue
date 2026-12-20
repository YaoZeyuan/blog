<script setup lang="ts">
import { SlideText } from '../lib/paragraphMarkdown.js'
import { computed } from 'vue'

interface InjectionContent {
  events: { seq: number; type: string; title: string; text: string }[]
  logTitle: string
  logSubtitle: string
  requestHeader: { seq: number; type: string; description: string; label: string }
  autoInjectLabel: string
  requestTitle: string
  historyField: { name: string; description: string }
  toolsField: { name: string; description: string }
  requestNote: string
  surfaceTitle: string
}

interface ReplacementContent {
  eventLabels: string[]
  notes: string[]
  logTitle: string
  logSubtitle: string
  surfaceTitle: string
  surfaceSubtitle: string
  filterStatus: string
  replaceStatus: string
  appendStatus: string
  wrongPlacement: string
  correctPlacement: string
}

interface OperationContent {
  codeHeading: string
  appendCode: string
  replaceCode: string
  operationTitle: string
  operationSubtitle: string
  appendLabel: string
  replaceLabel: string
  beforeLabel: string
  afterLabel: string
  steps: { action: string; note: string }[]
}

interface SourceExample {
  heading: string
  currentLabel: string
  event: {
    seq: number
    type: string
    surfaceOp: string | { op: string; startSeq: number; endSeq: number }
    sourceEventSeqs: number[]
  }
  sourceLabels: string[]
  explanation: string
}

interface ReplayContent {
  codeHeading: string
  code: string[]
  logTitle: string
  surfaceTitle: string
  actions: string[]
  completeStatus: string
  inProgressStatus: string
  completeNote: string
  note: string
}

const props = defineProps<{
  mode: string
  step: number
  info: {
    injection?: InjectionContent
    replacement?: ReplacementContent
    operation?: OperationContent
    sourceExamples?: SourceExample[]
    replay?: ReplayContent
  }
}>()
const emit = defineEmits<{ seek: [step: number] }>()

const injection = computed(() => props.info.injection)
const replacement = computed(() => props.info.replacement)
const operation = computed(() => props.info.operation)
const replay = computed(() => props.info.replay)

const initialEvents = computed(() => injection.value?.events ?? [])
const injectionIndex = computed(() => Math.min(4, Math.max(0, props.step)))
const selectedEvent = computed(() => initialEvents.value[injectionIndex.value])
const initialSurface = computed(() => initialEvents.value.slice(0, injectionIndex.value + 1))

const initialLog = [1, 2, 3, 4, 5, 6, 7]
const compactedLog = [...initialLog, 8]
const replacementStep = computed(() => Math.min(3, Math.max(0, props.step)))
const replacementLog = computed(() => replacementStep.value === 0 ? initialLog : compactedLog)
const replacementSurface = computed(() => replacementStep.value === 0 ? initialLog
  : replacementStep.value === 1 ? compactedLog : [1, 8, 6, 7])
const opStep = computed(() => Math.min(2, Math.max(0, props.step)))
const opNodes = computed(() => opStep.value === 0 ? [1, 2, 3] : opStep.value === 1 ? [1, 2, 3, 4] : [1, 5, 4])
const opBefore = computed(() => opStep.value === 2 ? [1, 2, 3, 4] : [1, 2, 3])
const sourceExample = computed(() => props.info.sourceExamples?.[props.step > 0 ? 1 : 0])
const sourceJson = computed(() => JSON.stringify(sourceExample.value?.event, null, 2))
const replayStep = computed(() => Math.min(4, Math.max(0, props.step)))
const replayCount = computed(() => [0, 3, 5, 7, 8][replayStep.value])
const replayNodes = computed(() => replayCount.value === 8 ? [1, 8, 6, 7] : initialLog.slice(0, replayCount.value))
function replayLineActive(index: number): boolean {
  if (replayStep.value === 0) return index === 0
  if (replayStep.value === 4) return index >= 7 && index <= 11
  return index >= 1 && index <= 6
}
</script>

<template>
  <div class="history-stage">
    <div v-if="mode === 'inject' && injection && selectedEvent" class="injection">
      <div class="inject-main">
        <div class="events-pane">
          <header class="section-label"><SlideText :text="injection.logTitle" /> <span><SlideText :text="injection.logSubtitle" /></span></header>
          <button v-for="(event, index) in initialEvents" :key="event.seq" class="event-line" :class="{ 'row-selected': index === injectionIndex, 'row-done': index < injectionIndex }" @click="emit('seek', index)">
            <span class="seq">#{{ event.seq }}</span><span class="event-type">{{ event.type }}</span><span><SlideText :text="event.title" label-only /></span><span class="event-check">{{ index <= injectionIndex ? '✓' : '·' }}</span>
          </button>
          <div class="other-request"><span class="seq">#{{ injection.requestHeader.seq }}</span><div><strong>{{ injection.requestHeader.type }}</strong><p><SlideText :text="injection.requestHeader.description" /></p></div><span><SlideText :text="injection.requestHeader.label" /></span></div>
        </div>
        <div class="inject-preview">
          <header class="section-label"><span class="event-badge">#{{ selectedEvent.seq }}</span><SlideText :text="selectedEvent.title" /></header>
          <div class="original-text" :class="{ quotation: injectionIndex < 2 }">{{ selectedEvent.text }}</div>
          <div v-if="injectionIndex >= 2" class="inject-note">{{ selectedEvent.type }} · <SlideText :text="injection.autoInjectLabel" /></div>
          <div class="surface-label"><SlideText :text="injection.requestTitle" /></div>
          <div class="request-fields"><span class="request-field"><b><SlideText :text="injection.historyField.name" /></b> <SlideText :text="injection.historyField.description" /></span><span class="request-plus">+</span><span class="request-field separate"><b><SlideText :text="injection.toolsField.name" /></b> <SlideText :text="injection.toolsField.description" /></span></div>
          <p class="small-note"><SlideText :text="injection.requestNote" /></p>
        </div>
      </div>
      <div class="surface-strip"><span class="section-label"><SlideText :text="injection.surfaceTitle" /></span><TransitionGroup name="history-list" tag="div" class="inline-nodes"><span v-for="event in initialSurface" :key="event.seq" class="small-node" :class="{ current: event.seq === selectedEvent.seq }">{{ event.seq }}</span></TransitionGroup><span class="array-display">[{{ initialSurface.map(event => event.seq).join(', ') }}]</span></div>
    </div>

    <div v-else-if="mode === 'replace' && replacement" class="replace-mode">
      <div class="replace-strip">
        <header class="section-label"><SlideText :text="replacement.logTitle" /> <span><SlideText :text="replacement.logSubtitle" /></span></header>
        <TransitionGroup name="history-list" tag="div" class="node-track">
          <div v-for="seq in replacementLog" :key="seq" class="sequence-node" :class="{ archived: replacementStep >= 2 && seq >= 2 && seq <= 5, addition: seq === 8, oldrange: replacementStep === 1 && seq >= 2 && seq <= 5 }"><b>{{ seq }}</b><span><SlideText :text="replacement.eventLabels[seq - 1]" /></span></div>
        </TransitionGroup>
      </div>
      <div class="replace-divider"><div><span v-if="replacementStep === 1" class="filter-status"><SlideText :text="replacement.filterStatus" /></span><span v-else-if="replacementStep >= 2" class="replace-status"><SlideText :text="replacement.replaceStatus" /></span><span v-else class="muted"><SlideText :text="replacement.appendStatus" /></span></div><p><SlideText :text="replacement.notes[replacementStep]" /></p></div>
      <div class="replace-strip">
        <header class="section-label"><SlideText :text="replacement.surfaceTitle" /> <span><SlideText :text="replacement.surfaceSubtitle" /></span></header>
        <TransitionGroup name="history-list" tag="div" class="node-track">
          <div v-for="seq in replacementSurface" :key="seq" class="sequence-node" :class="{ oldrange: replacementStep === 1 && seq >= 2 && seq <= 5, addition: seq === 8, wrongplace: seq === 8 && replacementStep === 1 }"><b>{{ seq }}</b><span><SlideText :text="replacement.eventLabels[seq - 1]" /></span></div>
        </TransitionGroup>
      </div>
      <div class="sequence-footer"><span>Surface = <b>[{{ replacementSurface.join(', ') }}]</b></span><span v-if="replacementStep === 1" class="coral"><SlideText :text="replacement.wrongPlacement" /></span><span v-if="replacementStep >= 2" class="green"><SlideText :text="replacement.correctPlacement" /></span></div>
    </div>

    <div v-else-if="mode === 'op' && operation" class="op-mode">
      <div class="code-panel">
        <header class="section-label"><SlideText :text="operation.codeHeading" /></header>
        <div class="code-segment" :class="{ 'code-active': opStep === 1 }"><pre>{{ operation.appendCode }}</pre></div>
        <div class="code-segment" :class="{ 'code-active': opStep === 2 }"><pre>{{ operation.replaceCode }}</pre></div>
      </div>
      <div class="op-example">
        <header class="section-label"><SlideText :text="operation.operationTitle" /> <span><SlideText :text="operation.operationSubtitle" /></span></header>
        <div class="op-values"><span :class="{ 'value-active': opStep === 1 }"><SlideText :text="operation.appendLabel" /></span><span :class="{ 'value-active': opStep === 2 }"><SlideText :text="operation.replaceLabel" /></span></div>
        <div class="op-caption"><SlideText :text="operation.beforeLabel" /></div><div class="inline-nodes before-op"><span v-for="seq in opBefore" :key="seq" class="small-node" :class="{ oldrange: opStep === 2 && (seq === 2 || seq === 3) }">{{ seq }}</span></div>
        <div class="action-statement" :class="{ green: opStep === 2 }"><span class="down">↓</span><SlideText :text="operation.steps[opStep].action" /></div>
        <div class="op-caption"><SlideText :text="operation.afterLabel" /></div><TransitionGroup name="history-list" tag="div" class="inline-nodes after-op"><span v-for="seq in opNodes" :key="seq" class="small-node" :class="{ current: (opStep === 1 && seq === 4) || (opStep === 2 && seq === 5) }">{{ seq }}</span></TransitionGroup>
        <p class="small-note"><SlideText :text="operation.steps[opStep].note" /></p>
      </div>
    </div>

    <div v-else-if="mode === 'sources' && sourceExample" class="sources-mode">
      <div class="code-panel"><header class="section-label"><SlideText :text="sourceExample.heading" /> · 事件 JSON</header><pre class="source-code">{{ sourceJson }}</pre></div>
      <div class="source-diagram">
        <header class="section-label">sourceEventSeqs <span>来源事件</span></header>
        <div class="source-head">当前事件</div>
        <div class="source-result"><b>#{{ sourceExample.event.seq }}</b><div><span>{{ sourceExample.event.type }}</span><strong><SlideText :text="sourceExample.currentLabel" /></strong></div></div>
        <div class="source-arrow"><span>sourceEventSeqs:</span> [{{ sourceExample.event.sourceEventSeqs.join(', ') }}]</div>
        <div class="source-head">引用的原始日志事件</div>
        <div class="source-nodes"><div v-for="(seq, index) in sourceExample.event.sourceEventSeqs" :key="seq" class="source-node"><b>#{{ seq }}</b><span><SlideText :text="sourceExample.sourceLabels[index]" /></span></div></div>
        <p class="source-explain"><SlideText :text="sourceExample.explanation" /></p>
      </div>
    </div>

    <div v-else-if="mode === 'rebuild' && replay" class="rebuild-mode">
      <div class="code-panel replay-code"><header class="section-label"><SlideText :text="replay.codeHeading" /></header><pre><span v-for="(line, index) in replay.code" :key="index" :class="{ 'replay-code-current': replayLineActive(index) }">{{ line }}</span></pre></div>
      <div class="replay-diagram">
        <header class="section-label"><SlideText :text="replay.logTitle" /> <span>已回放 {{ replayCount }} / 8</span></header>
        <div class="replay-log"><button v-for="seq in compactedLog" :key="seq" class="replay-node" :class="{ 'replayed': seq <= replayCount, addition: seq === 8 && replayCount === 8 }" :title="`回放至事件 ${seq}`" @click="emit('seek', seq <= 3 ? 1 : seq <= 5 ? 2 : seq <= 7 ? 3 : 4)"><b>{{ seq }}</b><span>{{ seq === 8 ? 'replace' : 'append' }}</span></button></div>
        <div class="replay-action"><span class="down">↓</span><SlideText :text="replay.actions[replayStep]" /></div>
        <header class="section-label"><SlideText :text="replay.surfaceTitle" /> <span><SlideText :text="replayStep === 4 ? replay.completeStatus : replay.inProgressStatus" /></span></header>
        <div class="replay-memory"><div v-if="!replayNodes.length" class="empty-surface">[ ]</div><TransitionGroup name="history-list" tag="div" class="inline-nodes"><span v-for="seq in replayNodes" :key="seq" class="small-node" :class="{ current: seq === 8 }">{{ seq }}</span></TransitionGroup></div>
        <p class="surface-result">Surface = <b>[{{ replayNodes.join(', ') }}]</b></p>
        <p v-if="replayStep === 4" class="replay-done"><SlideText :text="replay.completeNote" /></p>
        <p v-else class="small-note"><SlideText :text="replay.note" /></p>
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
