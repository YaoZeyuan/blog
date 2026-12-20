<script setup lang="ts">
import { SlideText, plainText } from '../lib/paragraphMarkdown.js'
import { computed } from 'vue'

type LogRow = {
  seq: number
  type: string
  detail: string
  operation?: 'append' | 'replace'
}
type SurfaceEntry = {
  seq: number
  label: string
}
type CompactionContent = {
  startSeq: number
  summaryRecord: { seq: number; note: string }
  replacementSeq: number
  replaceStartIndex: number
  retainedSeqs: number[]
  resultSurface: SurfaceEntry[]
  retainedLabel: string
  historyRange: string
  summaryNote: string
  historyRetentionNote: string
}

const props = withDefaults(defineProps<{
  mode: string
  step: number
  nodes?: number[]
  info: {
    surfaceRows: LogRow[]
    initialSurface: SurfaceEntry[]
    compaction?: CompactionContent
  }
}>(), { nodes: () => [] })

const emit = defineEmits<{ (event: 'seek', step: number): void }>()

const isCompact = computed(() => props.mode === 'compact')
const rows = computed(() => props.info.surfaceRows)
const compaction = computed(() => props.info.compaction)
const initialSurface = computed(() => props.info.initialSurface)
const labels = computed(() => {
  const entries = new Map<number, string>(
    initialSurface.value.map(entry => [entry.seq, entry.label]),
  )
  for (const row of rows.value) {
    if (row.operation) entries.set(row.seq, row.detail)
  }
  for (const entry of compaction.value?.resultSurface ?? []) {
    entries.set(entry.seq, entry.label)
  }
  return entries
})

const position = computed(() => Math.min(rows.value.length, Math.max(0, Math.floor(props.step))))
const activeRow = computed(() => rows.value[position.value - 1])

function reached(seq: number | undefined): boolean {
  return seq !== undefined && rows.value.slice(0, position.value).some(row => row.seq === seq)
}

function isRetained(seq: number): boolean {
  return compaction.value?.retainedSeqs.includes(seq) ?? false
}

const compactionStarted = computed(() => reached(compaction.value?.startSeq))
const summaryRecorded = computed(() => reached(compaction.value?.summaryRecord.seq))
const replaced = computed(() => isCompact.value && reached(compaction.value?.replacementSeq))
const historyCount = computed(() => props.nodes.filter(seq => !isRetained(seq)).length)

const surface = computed(() => {
  if (isCompact.value) {
    return replaced.value ? compaction.value!.resultSurface.map(entry => entry.seq) : props.nodes
  }
  const previous = initialSurface.value.map(entry => entry.seq)
  const appended = rows.value.slice(0, position.value).filter(row => row.operation === 'append').map(row => row.seq)
  return [...previous, ...appended]
})

const connector = computed(() => {
  const row = activeRow.value
  if (!row) return undefined
  const from = (position.value - 1) * 34 + 17
  if (!row.operation) {
    return { path: `M 0 ${from} H 52`, endX: 52, endY: from, operation: false }
  }
  const to = surface.value.indexOf(row.seq) * 39 + 19.5
  if (to < 0) return undefined
  return { path: `M 0 ${from} C 51 ${from}, 53 ${to}, 103 ${to}`, endX: 103, endY: to, operation: true }
})

const sequenceText = computed(() => {
  if (isCompact.value && !replaced.value) return '压缩前 · ' + surface.value.length + ' 个节点'
  return '[ ' + surface.value.join(', ') + ' ]'
})
</script>

<template>
  <div class="surface-lab" :class="{ 'is-compact': isCompact }">
    <div class="lab-log">
      <div class="lab-heading">
        <span>Session Event Log <span class="subtle">（节选）</span></span>
        <span class="subtle">按 seq 追加</span>
      </div>
      <div class="log-columns">
        <span>seq</span><span>事件类型</span><span>含义</span><span>Surface</span>
      </div>
      <button
        v-for="(row, index) in rows"
        :key="row.seq"
        type="button"
        class="event-row"
        :class="{
          future: index >= position,
          current: index === position - 1,
          admitted: index < position && !!row.operation,
        }"
        :aria-current="index === position - 1 ? 'step' : undefined"
        :aria-label="'回看事件 ' + row.seq + ' ' + plainText(row.detail)"
        @click="emit('seek', index + 1)"
      >
        <span class="seq">#{{ row.seq }}</span>
        <span class="event-type">{{ row.type }}</span>
        <span class="event-detail"><SlideText :text="row.detail" label-only /></span>
        <span class="event-operation" :class="{ yes: !!row.operation && index < position }">
          <template v-if="index < position">{{ row.operation === 'replace' ? 'replace' : row.operation === 'append' ? '✓' : '—' }}</template>
          <template v-else>·</template>
        </span>
      </button>

      <div v-if="isCompact && compaction" class="operation-note">
        <div :class="{ ready: summaryRecorded }">
          <span class="note-label">#{{ compaction.summaryRecord.seq }}</span>
          <span><SlideText :text="compaction.summaryRecord.note" /></span>
        </div>
        <div :class="{ ready: replaced }">
          <span class="note-label">#{{ compaction.replacementSeq }}</span>
          <code>surface.splice({{ compaction.replaceStartIndex }}, {{ historyCount }}, {{ compaction.replacementSeq }})</code>
        </div>
      </div>
    </div>

    <div class="connector-lane" aria-hidden="true">
      <svg viewBox="0 0 104 374" preserveAspectRatio="none">
        <defs>
          <marker :id="'surface-lab-arrow-' + mode" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#a4e5ae" />
          </marker>
        </defs>
        <g v-if="connector" :key="`${mode}:${position}`">
          <path
            class="connector-path"
            :class="{ 'is-append': connector.operation }"
            :d="connector.path"
            :marker-end="connector.operation ? 'url(#surface-lab-arrow-' + mode + ')' : undefined"
          />
          <path
            v-if="!connector.operation"
            class="connector-cross"
            :d="`M ${connector.endX - 4} ${connector.endY - 4} l 8 8 m -8 0 l 8 -8`"
          />
        </g>
      </svg>
    </div>

    <div class="lab-surface">
      <div class="lab-heading">
        <span>Surface</span>
        <span aria-live="polite" class="subtle">{{ surface.length }} 个节点</span>
      </div>
      <div class="surface-columns">
        <span>seq</span><span>模型可见消息</span>
      </div>
      <Transition v-if="isCompact && compaction" name="replace-view" mode="out-in">
        <div v-if="!replaced" key="history" class="compact-history">
          <div class="node-matrix" aria-label="压缩前的所有 Surface 节点">
            <span
              v-for="seq in surface"
              :key="seq"
              class="matrix-node"
              :class="{
                retained: isRetained(seq),
                marked: compactionStarted && !isRetained(seq),
              }"
            >{{ seq }}</span>
          </div>
          <div class="compact-key">
            <span class="key-item"><i class="key-retained"></i> <SlideText :text="compaction.retainedLabel" /></span>
            <span class="key-item" :class="{ 'key-marked': compactionStarted }"><i></i> <SlideText :text="compaction.historyRange" />（{{ historyCount }} 个历史消息节点）</span>
          </div>
          <p v-if="summaryRecorded && !replaced" class="summary-note"><SlideText :text="compaction.summaryNote" /></p>
        </div>
        <div v-else key="replacement" class="compact-after">
          <TransitionGroup name="surface-entry" tag="div" class="surface-list">
            <div
              v-for="seq in surface"
              :key="seq"
              class="surface-node"
              :class="{ newest: activeRow?.seq === seq, replacement: seq === compaction.replacementSeq }"
            >
              <span class="seq">#{{ seq }}</span>
              <span class="node-label"><SlideText :text="labels.get(seq)" /></span>
            </div>
          </TransitionGroup>
          <div class="compression-note">
            <span class="compression-value">{{ historyCount }} → 1</span>
            <span><SlideText :text="compaction.historyRetentionNote" /></span>
          </div>
        </div>
      </Transition>
      <TransitionGroup v-else name="surface-entry" tag="div" class="surface-list">
        <div
          v-for="seq in surface"
          :key="seq"
          class="surface-node"
          :class="{ newest: activeRow?.seq === seq, previous: initialSurface.some(entry => entry.seq === seq) }"
        >
          <span class="seq">#{{ seq }}</span>
          <span class="node-label"><SlideText :text="labels.get(seq)" /></span>
        </div>
      </TransitionGroup>
      <p v-if="!isCompact && surface.length === 0" class="empty-surface">等待第一条模型可见消息</p>
      <div class="surface-sequence" aria-live="polite">
        <span class="sequence-value" :key="sequenceText">{{ sequenceText }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.surface-lab {
  --ink: #f3f6fa;
  --muted: #abbccc;
  --line: #334252;
  --blue: #81c9ff;
  --green: #a4e5ae;
  --gold: #ffe278;
  --coral: #ff957e;
  box-sizing: border-box;
  width: 1160px;
  height: 474px;
  display: grid;
  grid-template-columns: 620px 104px 436px;
  position: relative;
  color: var(--ink);
  font-family: "Microsoft YaHei", "微软雅黑", sans-serif;
  background: transparent;
  overflow: hidden;
}
.lab-log, .lab-surface {
  position: relative;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}
.lab-heading {
  height: 34px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 19px;
  font-weight: 600;
  border-bottom: 1px solid var(--line);
}
.subtle {
  font-size: 14px;
  font-weight: 400;
  color: var(--muted);
}
.log-columns, .event-row {
  display: grid;
  grid-template-columns: 52px 184px minmax(0, 1fr) 62px;
  align-items: center;
  gap: 7px;
}
.log-columns, .surface-columns {
  height: 34px;
  box-sizing: border-box;
  color: var(--muted);
  font-size: 13px;
  font-weight: 400;
  padding: 0 9px;
  border-bottom: 1px solid var(--line);
}
.event-row {
  appearance: none;
  box-sizing: border-box;
  width: 100%;
  height: 34px;
  padding: 0 9px;
  margin: 0;
  border: 0;
  border-bottom: 1px solid rgba(51, 66, 82, .72);
  background: transparent;
  color: var(--ink);
  text-align: left;
  font: inherit;
  font-size: 15px;
  cursor: pointer;
  transition: opacity .25s, background .25s, color .25s, border-color .25s;
}
.event-row:hover, .event-row:focus-visible {
  opacity: 1;
  color: var(--ink);
  background: rgba(129, 201, 255, .09);
  outline: none;
}
.event-row:focus-visible {
  box-shadow: inset 0 0 0 1px var(--blue);
}
.event-row.future {
  opacity: .39;
}
.event-row.current {
  opacity: 1;
  background: rgba(129, 201, 255, .14);
  box-shadow: inset 3px 0 0 var(--blue);
  border-bottom-color: var(--blue);
}
.event-row.current.admitted {
  background: rgba(164, 229, 174, .12);
  box-shadow: inset 3px 0 0 var(--green);
  border-bottom-color: var(--green);
}
.seq, .event-type, .event-operation, .sequence-value, .matrix-node {
  font-family: "Consolas", "Cascadia Mono", monospace;
  font-variant-numeric: tabular-nums;
}
.seq { color: var(--blue); font-weight: 600; }
.event-type { font-size: 14px; color: var(--muted); }
.event-detail {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.event-operation, .log-columns > span:last-child {
  justify-self: center;
}
.event-operation { color: var(--muted); font-size: 15px; }
.event-operation.yes { color: var(--green); font-weight: 600; font-size: 14px; }
.connector-lane {
  padding-top: 68px;
  pointer-events: none;
}
.connector-lane svg {
  display: block;
  width: 104px;
  height: 374px;
  overflow: visible;
}
.connector-path, .connector-cross {
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.7;
  stroke-dasharray: 4 4;
}
.connector-path.is-append {
  stroke: var(--green);
  stroke-width: 2.5;
  stroke-dasharray: 270;
  animation: trace .5s ease-out both;
}
.connector-cross { stroke-dasharray: none; }
.surface-columns {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 8px;
  align-items: center;
}
.surface-list {
  position: relative;
}
.surface-node {
  box-sizing: border-box;
  height: 39px;
  padding: 0 9px 0 12px;
  display: grid;
  grid-template-columns: 61px minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  border-bottom: 1px solid var(--line);
  border-left: 2px solid var(--line);
  font-size: 16px;
  background: rgba(129, 201, 255, .02);
}
.surface-node.previous { color: var(--muted); }
.surface-node.newest, .surface-node.replacement {
  color: var(--green);
  border-left-color: var(--green);
  background: rgba(164, 229, 174, .09);
}
.surface-node.newest {
  animation: arrive-flash .75s ease-out both;
}
.node-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.empty-surface {
  color: var(--muted);
  font-size: 15px;
  text-align: center;
  margin-top: 90px;
}
.surface-sequence {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 32px;
  display: flex;
  align-items: center;
  border-top: 1px solid var(--line);
  color: var(--blue);
  font-size: 15px;
  letter-spacing: .05px;
  white-space: nowrap;
}
.sequence-value { animation: sequence-update .3s ease-out both; }
.operation-note {
  margin-top: 29px;
  border-top: 1px solid var(--line);
  font-size: 17px;
}
.operation-note > div {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 42px;
  padding-left: 9px;
  color: var(--muted);
  opacity: .48;
  transition: opacity .25s, color .25s;
}
.operation-note > div.ready {
  opacity: 1;
  color: var(--green);
}
.note-label { color: var(--blue); font-family: "Consolas", monospace; font-weight: 600; }
.operation-note code {
  color: inherit;
  font-family: "Consolas", monospace;
  font-size: 18px;
  border: none;
  background: transparent;
  padding: 0;
}
.compact-history {
  padding: 11px 0 0;
}
.node-matrix {
  display: grid;
  grid-template-columns: repeat(14, minmax(0, 1fr));
  grid-auto-rows: 25px;
  gap: 4px;
}
.matrix-node {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  font-size: 12px;
  border: 1px solid var(--line);
  color: var(--muted);
  background: transparent;
  transition: background .4s, color .4s, border-color .4s;
}
.matrix-node.retained {
  border-color: var(--blue);
  color: var(--blue);
  background: rgba(129, 201, 255, .08);
}
.matrix-node.marked {
  border-color: rgba(255, 149, 126, .6);
  color: var(--coral);
  background: rgba(255, 149, 126, .1);
}
.compact-key {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 11px;
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
.key-item { display: inline-flex; align-items: center; gap: 6px; }
.key-item i {
  display: inline-block;
  box-sizing: border-box;
  width: 10px;
  height: 10px;
  border: 1px solid var(--line);
}
.key-item i.key-retained { border-color: var(--blue); }
.key-marked, .key-marked i { color: var(--coral); border-color: var(--coral); }
.summary-note {
  margin: 10px 0 0;
  color: var(--gold);
  font-size: 14px;
}
.compression-note {
  margin-top: 39px;
  display: flex;
  gap: 8px;
  flex-direction: column;
  color: var(--muted);
  font-size: 15px;
  animation: sequence-update .45s ease-out both;
}
.compression-value {
  font: 600 31px "Consolas", monospace;
  color: var(--green);
}
.surface-entry-enter-active, .surface-entry-leave-active, .surface-entry-move {
  transition: transform .36s ease, opacity .3s ease;
}
.surface-entry-enter-from {
  opacity: 0;
  transform: translateX(-26px);
}
.surface-entry-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.surface-entry-leave-active { position: absolute; width: 100%; }
.replace-view-enter-active, .replace-view-leave-active {
  transition: opacity .18s ease, transform .18s ease;
}
.replace-view-enter-from { opacity: 0; transform: translateX(-14px); }
.replace-view-leave-to { opacity: 0; transform: scale(.98); }
@keyframes trace { from { stroke-dashoffset: 270; } to { stroke-dashoffset: 0; } }
@keyframes arrive-flash {
  0% { background: rgba(164, 229, 174, .32); }
  100% { background: rgba(164, 229, 174, .09); }
}
@keyframes sequence-update {
  from { opacity: .3; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .surface-lab *, .surface-lab *::before, .surface-lab *::after {
    animation-duration: 0s !important;
    transition-duration: 0s !important;
  }
}
</style>
