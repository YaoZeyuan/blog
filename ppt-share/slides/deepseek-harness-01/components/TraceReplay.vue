<script setup lang="ts">
import { SlideText } from '../lib/paragraphMarkdown.js'
import { computed } from 'vue'

type Row = readonly (number | string | null)[]
type TraceEvent = {
  seq: number
  type: string
  step: number
  time: number
  tool: string
  source: number | null
}
type TraceStep = {
  number: number
  events: TraceEvent[]
  start: TraceEvent | undefined
  end: TraceEvent | undefined
  startTime: number
  endTime: number
  duration: number
  calls: TraceEvent[]
  results: TraceEvent[]
  assistants: TraceEvent[]
}
type ToolPair = {
  key: number
  name: string
  call?: TraceEvent
  result?: TraceEvent
  elapsed?: number
}

const props = defineProps<{
  timeline: readonly Row[]
  step: number
  info: {
    traceHighlight: {
      tool: string
      legend: string
      note: string
    }
  }
}>()

const emit = defineEmits<{ (event: 'seek', step: number): void }>()

const events = computed<TraceEvent[]>(() => props.timeline.flatMap(row => {
  const [seq, type, step, time, tool, source] = row
  if (typeof seq !== 'number' || typeof type !== 'string' || typeof step !== 'number' || typeof time !== 'number') return []
  return [{
    seq, type, step, time,
    tool: typeof tool === 'string' ? tool : '',
    source: typeof source === 'number' ? source : null,
  }]
}).sort((a, b) => a.seq - b.seq))

const steps = computed<TraceStep[]>(() => {
  const grouped = new Map<number, TraceEvent[]>()
  for (const event of events.value) {
    if (event.step < 1) continue
    const entry = grouped.get(event.step)
    if (entry) entry.push(event)
    else grouped.set(event.step, [event])
  }
  return [...grouped.entries()].sort(([a], [b]) => a - b).map(([number, rows]) => {
    const start = rows.find(event => event.type === 'step/start')
    const end = rows.find(event => event.type === 'step/end')
    const startTime = start?.time ?? rows[0]!.time
    const endTime = end?.time ?? rows[rows.length - 1]!.time
    return {
      number,
      events: rows,
      start,
      end,
      startTime,
      endTime,
      duration: Math.max(0, endTime - startTime),
      assistants: rows.filter(event => event.type === 'assistant/message'),
      calls: rows.filter(event => event.type === 'tool/call'),
      results: rows.filter(event => event.type === 'tool/result'),
    }
  })
})

const selectedIndex = computed(() => Math.max(0, Math.min(steps.value.length - 1, Math.floor(props.step))))
const selected = computed(() => steps.value[selectedIndex.value])
const turnTime = computed(() => Math.max(1, ...events.value.map(event => event.time)))
const isWait = (step: TraceStep) => step.calls.some(call => call.tool === props.info.traceHighlight.tool)

const pairs = computed<ToolPair[]>(() => {
  const trace = selected.value
  if (!trace) return []
  const matched = new Set<number>()
  const rows: ToolPair[] = trace.calls.map(call => {
    const result = trace.results.find(event => event.source === call.seq && !matched.has(event.seq))
    if (result) matched.add(result.seq)
    return {
      key: call.seq,
      name: call.tool || result?.tool || '工具',
      call,
      result,
      elapsed: result ? Math.max(0, result.time - call.time) : undefined,
    }
  })
  for (const result of trace.results) {
    if (matched.has(result.seq)) continue
    rows.push({ key: result.seq, name: result.tool || '工具', result })
  }
  return rows.sort((a, b) => a.key - b.key)
})

const milestones = computed(() => {
  const trace = selected.value
  if (!trace) return []
  return [
    ...(trace.start ? [trace.start] : []),
    ...trace.assistants,
    ...(trace.end ? [trace.end] : []),
  ]
})

function duration(ms: number): string {
  if (ms < 1000) return Math.round(ms) + ' ms'
  if (ms < 60_000) return (ms / 1000).toFixed(1).replace(/\.0$/, '') + ' s'
  const seconds = Math.floor(ms / 1000)
  return Math.floor(seconds / 60) + ' 分 ' + String(seconds % 60).padStart(2, '0') + ' 秒'
}

function timecode(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

function portion(ms: number): number {
  return 100 * ms / turnTime.value
}

function axisPosition(step: TraceStep) {
  return {
    left: portion(step.startTime) + '%',
    width: portion(step.duration) + '%',
  }
}

const ticks = computed(() => [0, .25, .5, .75, 1].map(fraction => ({
  position: 100 * fraction,
  label: timecode(fraction * turnTime.value),
})))
</script>

<template>
  <div class="trace-replay">
    <div class="step-heading">
      <span>步骤顺序</span>
      <span v-if="selected" class="muted">Step {{ selected.number }} · {{ duration(selected.duration) }}</span>
    </div>
    <nav
      v-if="steps.length"
      class="step-picker"
      :style="{ gridTemplateColumns: 'repeat(' + steps.length + ', minmax(0, 1fr))' }"
      aria-label="回放步骤"
    >
      <button
        v-for="(item, index) in steps"
        :key="item.number"
        type="button"
        class="step-button"
        :class="{ active: index === selectedIndex,'is-wait': isWait(item), past: index < selectedIndex }"
        :aria-current="index === selectedIndex ? 'step' : undefined"
        :title="'Step ' + item.number + ' · ' + duration(item.duration) + (isWait(item) ? ' · ' + info.traceHighlight.tool : '')"
        @click="emit('seek', index)"
      >
        {{ String(item.number).padStart(2, '0') }}
      </button>
    </nav>

    <div class="distribution">
      <div class="distribution-heading">
        <span>实际耗时分布</span>
        <span v-if="selected" class="distribution-legend">
          <span class="legend-swatch gold-swatch"></span> <SlideText :text="info.traceHighlight.legend" />
          <span class="legend-swatch blue-swatch"></span> 当前步骤
        </span>
      </div>
      <div class="time-track">
        <button
          v-for="(item, index) in steps"
          :key="item.number"
          type="button"
          class="time-segment"
          :class="{ active: index === selectedIndex, 'is-wait': isWait(item) }"
          :style="axisPosition(item)"
          :title="'Step ' + item.number + ' · ' + duration(item.duration)"
          :aria-label="'回看步骤 ' + item.number + '，用时 ' + duration(item.duration)"
          @click="emit('seek', index)"
        >
          <span v-if="portion(item.duration) > 5">{{ item.number }}</span>
        </button>
        <span
          v-if="selected"
          class="time-caret"
          :style="{ left: portion(selected.startTime) + '%' }"
          aria-hidden="true"
        ></span>
      </div>
      <div class="time-ticks" aria-hidden="true">
        <span
          v-for="tick in ticks"
          :key="tick.position"
          :style="{ left: tick.position + '%' }"
        >{{ tick.label }}</span>
      </div>
    </div>

    <div v-if="selected" :key="selected.number" class="step-trace">
      <div class="milestone-side">
        <div class="selected-step">
          <span>Step {{ selected.number }}</span>
          <strong>{{ duration(selected.duration) }}</strong>
        </div>
        <div class="time-window">{{ timecode(selected.startTime) }} → {{ timecode(selected.endTime) }}</div>
        <div class="milestones" aria-label="当前步骤的主要事件">
          <div v-for="event in milestones" :key="event.seq" class="milestone">
            <span class="milestone-dot" :class="{ answer: event.type === 'assistant/message' }"></span>
            <span class="milestone-seq">#{{ event.seq }}</span>
            <span class="milestone-type">{{ event.type }}</span>
          </div>
        </div>
        <div v-if="isWait(selected)" class="wait-note"><SlideText :text="info.traceHighlight.note" /></div>
      </div>
      <div class="tool-side">
        <div class="tool-heading">
          <span>工具调用与对应结果</span>
          <span class="muted">{{ selected.calls.length }} 次调用</span>
        </div>
        <div v-if="pairs.length" class="pair-columns">
          <span>工具名称</span><span>tool/call → tool/result</span><span>耗时</span>
        </div>
        <div
          v-if="pairs.length"
          class="pair-list"
          :class="{ dense: pairs.length > 5 }"
          tabindex="0"
          aria-label="工具调用及结果列表"
        >
          <div v-for="pair in pairs" :key="pair.key" class="tool-pair" :class="{ 'wait-pair': pair.name === info.traceHighlight.tool }">
            <strong class="tool-name">{{ pair.name }}</strong>
            <div class="sequence-link">
              <span v-if="pair.call" class="call-seq">#{{ pair.call.seq }}</span>
              <span v-else class="missing-seq">—</span>
              <span class="pair-arrow" :class="{ disconnected: !pair.call || !pair.result }" aria-hidden="true"></span>
              <span v-if="pair.result" class="result-seq">#{{ pair.result.seq }}</span>
              <span v-else class="missing-seq">—</span>
            </div>
            <span class="pair-duration">{{ pair.elapsed === undefined ? '—' : duration(pair.elapsed) }}</span>
          </div>
        </div>
        <div v-else class="no-tools">本步骤没有工具调用。</div>
      </div>
    </div>
    <div v-else class="no-trace">暂无步骤记录。</div>
  </div>
</template>

<style scoped>
.trace-replay {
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
  color: var(--ink);
  background: transparent;
  font-family: "Microsoft YaHei", "微软雅黑", sans-serif;
  position: relative;
  overflow: hidden;
}
.step-heading, .distribution-heading, .tool-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 17px;
  font-weight: 600;
}
.step-heading { height: 28px; }
.muted {
  color: var(--muted);
  font-size: 14px;
  font-weight: 400;
}
.step-picker {
  display: grid;
  gap: 4px;
  height: 42px;
  box-sizing: border-box;
}
.step-button {
  appearance: none;
  border: 1px solid var(--line);
  padding: 0;
  background: transparent;
  color: var(--muted);
  font: 600 19px "Consolas", "Cascadia Mono", monospace;
  cursor: pointer;
  transition: background .2s, color .2s, border-color .2s;
}
.step-button.past { color: var(--ink); }
.step-button.is-wait { color: var(--gold); border-color: rgba(255, 226, 120, .55); }
.step-button.active {
  color: var(--blue);
  border-color: var(--blue);
  background: rgba(129, 201, 255, .16);
}
.step-button:hover, .step-button:focus-visible {
  border-color: var(--blue);
  color: var(--ink);
  outline: none;
}
.distribution { margin-top: 17px; }
.distribution-heading { height: 27px; }
.distribution-legend {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
}
.legend-swatch {
  width: 9px;
  height: 9px;
  display: inline-block;
}
.gold-swatch { margin-left: 14px; background: var(--gold); }
.blue-swatch { margin-left: 14px; background: var(--blue); }
.time-track {
  position: relative;
  height: 29px;
  box-sizing: border-box;
  border: 1px solid var(--line);
  background: rgba(51, 66, 82, .12);
}
.time-segment {
  position: absolute;
  box-sizing: border-box;
  top: 0;
  bottom: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-right: 1px solid #0d141c;
  background: #485a69;
  color: var(--ink);
  font: 600 13px "Consolas", monospace;
  overflow: hidden;
  cursor: pointer;
  transition: background .2s, color .2s;
}
.time-segment.is-wait { background: rgba(255, 226, 120, .77); color: #0d141c; }
.time-segment.active {
  background: var(--blue);
  color: #0d141c;
  z-index: 2;
}
.time-segment:focus-visible, .time-segment:hover { outline: 1px solid var(--blue); z-index: 3; }
.time-caret {
  position: absolute;
  z-index: 4;
  top: -3px;
  bottom: -3px;
  width: 2px;
  background: var(--blue);
  pointer-events: none;
}
.time-ticks {
  position: relative;
  height: 27px;
  color: var(--muted);
  font: 12px "Consolas", monospace;
}
.time-ticks span {
  position: absolute;
  top: 6px;
  transform: translateX(-50%);
  white-space: nowrap;
}
.time-ticks span:first-child { transform: none; }
.time-ticks span:last-child { transform: translateX(-100%); }
.time-ticks span::before {
  content: '';
  position: absolute;
  left: 50%;
  top: -7px;
  height: 5px;
  border-left: 1px solid var(--line);
}
.time-ticks span:first-child::before { left: 0; }
.time-ticks span:last-child::before { left: auto; right: 0; }
.step-trace {
  display: grid;
  grid-template-columns: 345px minmax(0, 1fr);
  gap: 25px;
  height: 291px;
  box-sizing: border-box;
  border-top: 1px solid var(--line);
  margin-top: 4px;
  animation: trace-in .3s ease-out both;
}
.milestone-side {
  padding-top: 13px;
  padding-right: 24px;
  border-right: 1px solid var(--line);
  min-width: 0;
}
.selected-step {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 19px;
  color: var(--muted);
}
.selected-step strong {
  font-size: 27px;
  font-weight: 600;
  color: var(--blue);
  font-variant-numeric: tabular-nums;
}
.time-window {
  color: var(--muted);
  font: 14px "Consolas", monospace;
  margin: 3px 0 14px;
}
.milestones { position: relative; }
.milestone {
  display: grid;
  grid-template-columns: 17px 65px 1fr;
  gap: 8px;
  align-items: center;
  height: 33px;
  font-size: 15px;
  position: relative;
  color: var(--muted);
}
.milestone:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 17px;
  height: 33px;
  width: 1px;
  background: var(--line);
}
.milestone-dot {
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid var(--blue);
  background: #0d141c;
}
.milestone-dot.answer { background: var(--green); border-color: var(--green); }
.milestone-seq, .milestone-type {
  font-family: "Consolas", "Cascadia Mono", monospace;
}
.milestone-seq { color: var(--blue); }
.wait-note { font-size: 15px; color: var(--gold); margin-top: 13px; }
.tool-side { min-width: 0; }
.tool-heading { height: 42px; border-bottom: 1px solid var(--line); }
.pair-columns, .tool-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 240px 128px;
  align-items: center;
  gap: 16px;
}
.pair-columns {
  height: 27px;
  color: var(--muted);
  font-size: 13px;
}
.pair-columns > span:last-child, .pair-duration { text-align: right; }
.pair-list {
  max-height: 220px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}
.pair-list:focus-visible { outline: 1px solid var(--blue); }
.tool-pair {
  box-sizing: border-box;
  min-height: 42px;
  border-bottom: 1px solid var(--line);
  font-size: 17px;
}
.pair-list.dense .tool-pair { min-height: 31px; font-size: 15px; }
.tool-name {
  color: var(--ink);
  font: 600 17px "Consolas", "Cascadia Mono", monospace;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.wait-pair .tool-name, .wait-pair .pair-duration { color: var(--gold); }
.sequence-link {
  display: grid;
  grid-template-columns: 59px minmax(0, 1fr) 59px;
  gap: 8px;
  align-items: center;
  font: 16px "Consolas", "Cascadia Mono", monospace;
}
.call-seq { color: var(--blue); }
.result-seq { color: var(--green); text-align: right; }
.missing-seq { color: var(--muted); }
.pair-arrow {
  position: relative;
  height: 2px;
  background: linear-gradient(90deg, var(--blue), var(--green));
}
.pair-arrow::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  width: 6px;
  height: 6px;
  transform: translateY(-50%) rotate(45deg);
  border-top: 2px solid var(--green);
  border-right: 2px solid var(--green);
}
.pair-arrow.disconnected {
  background: none;
  border-top: 1px dashed var(--line);
  height: 0;
}
.pair-arrow.disconnected::after { display: none; }
.pair-duration { color: var(--muted); font-variant-numeric: tabular-nums; }
.no-tools, .no-trace {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 135px;
  font-size: 17px;
  color: var(--muted);
}
@keyframes trace-in {
  from { opacity: .4; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  .trace-replay *, .trace-replay *::before, .trace-replay *::after {
    animation-duration: 0s !important;
    transition-duration: 0s !important;
  }
}
</style>
