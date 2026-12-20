<script setup lang="ts">
import { SlideText } from '../lib/paragraphMarkdown.js'
import { computed, useId } from 'vue'

interface DiagramLabel {
  title: string
  subtitle?: string
}

interface DiagramContent {
  nodes?: DiagramLabel[]
  introNodes?: DiagramLabel[]
  expandedNodes?: DiagramLabel[]
  cycleCaption?: string
  cycleDescription?: string
  realmLabel?: string
  notes?: string[]
  logSourceLabel?: string
}

interface ToolFlowContent {
  notes: string[]
  name: string
  queries: string[]
  schemaKicker: string
  schemaNameLabel: string
  schemaParametersLabel: string
  parameterName: string
  callKicker: string
  callRecord: string
  resultStages: { kicker: string; title: string; record?: string }[]
  resultCaption: string
}

const props = defineProps<{
  mode: string
  step: number
  info: { diagram: DiagramContent; toolFlow?: ToolFlowContent }
}>()

const emit = defineEmits<{ seek: [number] }>()
const markerId = useId()
const diagram = computed(() => props.info.diagram)
const toolFlow = computed(() => props.info.toolFlow)

interface DiagramLayout {
  x: number
  y: number
  w: number
  h: number
  stage: number
  seek?: number
  tone?: 'blue' | 'green' | 'gold' | 'coral'
  code?: boolean
  sequence?: boolean
}

interface DiagramEdge {
  path: string
  stage: number
  dashed?: boolean
}

const cycleNodes: DiagramLayout[] = [
  { x: 460, y: 24, w: 240, h: 80, stage: 0, tone: 'blue' },
  { x: 830, y: 183, w: 220, h: 90, stage: 1, tone: 'gold' },
  { x: 460, y: 340, w: 240, h: 80, stage: 2, tone: 'coral' },
  { x: 110, y: 183, w: 220, h: 90, stage: 3, tone: 'green' },
]

const cycleEdges: DiagramEdge[] = [
  { path: 'M700 64 C855 64 940 98 940 183', stage: 1 },
  { path: 'M940 273 C940 363 855 380 700 380', stage: 2 },
  { path: 'M460 380 C305 380 220 363 220 273', stage: 3 },
  { path: 'M220 183 C220 98 305 64 460 64', stage: 0 },
]

const linearNodes: DiagramLayout[] = [
  { x: 48, y: 178, w: 280, h: 104, stage: 0, tone: 'blue' },
  { x: 440, y: 178, w: 280, h: 104, stage: 1, tone: 'gold' },
  { x: 832, y: 178, w: 280, h: 104, stage: 2, tone: 'green' },
]

const linearEdges: DiagramEdge[] = [
  { path: 'M328 230 H440', stage: 1 },
  { path: 'M720 230 H832', stage: 2 },
]

const projectionNodes: DiagramLayout[] = [
  { x: 24, y: 160, w: 210, h: 108, stage: 0, code: true },
  { x: 282, y: 40, w: 245, h: 84, stage: 1, code: true },
  { sequence: true, x: 282, y: 163, w: 245, h: 88, stage: 1, code: true },
  { x: 282, y: 290, w: 245, h: 92, stage: 2, code: true, tone: 'gold' },
  { x: 575, y: 290, w: 230, h: 92, stage: 3, code: true, tone: 'green' },
  { x: 575, y: 74, w: 230, h: 92, stage: 4, tone: 'gold' },
  { x: 867, y: 169, w: 260, h: 97, stage: 4, tone: 'blue' },
  { x: 867, y: 304, w: 260, h: 78, stage: 5, code: true, tone: 'green' },
]

const projectionEdges: DiagramEdge[] = [
  { path: 'M234 197 H256 V82 H282', stage: 1 },
  { path: 'M404.5 124 V163', stage: 1 },
  { path: 'M404.5 251 V290', stage: 2 },
  { path: 'M234 238 H256 V336 H282', stage: 2, dashed: true },
  { path: 'M527 336 H575', stage: 3 },
  { path: 'M805 336 H836 V231 H867', stage: 4 },
  { path: 'M805 120 H836 V202 H867', stage: 4 },
  { path: 'M997 266 V304', stage: 5 },
]

const toolNodes: DiagramLayout[] = [
  { x: 24, y: 22, w: 324, h: 92, stage: 0 },
  { x: 418, y: 22, w: 324, h: 92, stage: 1, code: true, tone: 'gold' },
  { x: 812, y: 22, w: 324, h: 92, stage: 2, code: true, tone: 'green' },
]

const toolEdges: DiagramEdge[] = [
  { path: 'M348 68 H418', stage: 1 },
  { path: 'M742 68 H812', stage: 2 },
]

const moduleNodes: DiagramLayout[] = [
  { x: 446, y: 66, w: 268, h: 72, stage: 1, seek: 0, code: true },
  { x: 42, y: 198, w: 244, h: 70, stage: 1 },
  { x: 42, y: 316, w: 244, h: 76, stage: 1, code: true, tone: 'green' },
  { x: 320, y: 198, w: 244, h: 70, stage: 1 },
  { x: 320, y: 316, w: 244, h: 76, stage: 1, tone: 'green' },
  { x: 598, y: 198, w: 244, h: 70, stage: 1 },
  { x: 598, y: 316, w: 244, h: 76, stage: 1, tone: 'green' },
  { x: 876, y: 198, w: 244, h: 70, stage: 1 },
  { x: 876, y: 316, w: 244, h: 76, stage: 1, tone: 'green' },
]

const moduleEdges: DiagramEdge[] = [
  { path: 'M580 138 V167 H164 V198', stage: 1 },
  { path: 'M580 138 V167 H442 V198', stage: 1 },
  { path: 'M580 138 V167 H720 V198', stage: 1 },
  { path: 'M580 138 V167 H998 V198', stage: 1 },
  { path: 'M164 268 V316', stage: 1 },
  { path: 'M442 268 V316', stage: 1 },
  { path: 'M720 268 V316', stage: 1 },
  { path: 'M998 268 V316', stage: 1 },
]

const introNodes = cycleNodes.map(node => ({ ...node, stage: 0, seek: 1 }))
const introEdges = cycleEdges.map(edge => ({ ...edge, stage: 0 }))

const current = computed(() => {
  const lastStep = props.mode === 'cycle' ? 3
    : props.mode === 'linear' || props.mode === 'toolflow' ? 2
      : props.mode === 'projection' ? 5 : 1
  return Math.max(0, Math.min(lastStep, props.step))
})

const layouts = computed(() => {
  switch (props.mode) {
    case 'cycle': return cycleNodes
    case 'linear': return linearNodes
    case 'projection': return projectionNodes
    case 'toolflow': return toolNodes
    case 'expand': return current.value === 0 ? introNodes : moduleNodes
    default: return []
  }
})

const edges = computed(() => {
  switch (props.mode) {
    case 'cycle': return cycleEdges
    case 'linear': return linearEdges
    case 'projection': return projectionEdges
    case 'toolflow': return toolEdges
    case 'expand': return current.value === 0 ? introEdges : moduleEdges
    default: return []
  }
})

const nodes = computed(() => {
  const labels = props.mode === 'expand'
    ? current.value === 0 ? diagram.value.introNodes : diagram.value.expandedNodes
    : diagram.value.nodes
  return layouts.value.map((layout, index) => ({ ...layout, ...labels?.[index] }))
})

const projectionNote = computed(() => diagram.value.notes?.[current.value] ?? '')
const toolNote = computed(() => toolFlow.value?.notes[current.value] ?? '')
function activeEdge(edge: DiagramEdge) {
  return edge.stage === current.value || (props.mode === 'cycle' && current.value === 3 && edge.stage === 0)
}

function marker(active: boolean) {
  return `url(#${markerId}-${active ? 'active' : 'rest'})`
}

function seekStage(node: DiagramLayout) {
  emit('seek', node.seek ?? node.stage)
}
</script>

<template>
  <div class="flow-stage" :class="mode">
    <svg class="diagram-lines" viewBox="0 0 1160 474" aria-hidden="true">
      <defs>
        <marker :id="`${markerId}-rest`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M1 1 L8 5 L1 9 Z" fill="#506478" />
        </marker>
        <marker :id="`${markerId}-active`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M1 1 L8 5 L1 9 Z" fill="#81c9ff" />
        </marker>
      </defs>
      <path
        v-for="(edge, index) in edges"
        :key="`${mode}-${current > 0 && mode === 'expand' ? 'expanded' : 'basic'}-${index}`"
        :d="edge.path"
        class="route"
        :class="{ active: activeEdge(edge), passed: current > edge.stage, dashed: edge.dashed }"
        :marker-end="marker(activeEdge(edge))"
      />
    </svg>

    <template v-if="mode === 'cycle' || (mode === 'expand' && current === 0)">
      <div class="cycle-caption">
        <button v-if="mode === 'expand'" type="button" class="cycle-expand" @click.stop="emit('seek', 1)"><SlideText :text="diagram.cycleCaption" label-only /></button>
        <strong v-else><SlideText :text="diagram.cycleCaption" /></strong>
        <span><SlideText :text="diagram.cycleDescription" /></span>
      </div>
    </template>

    <div v-if="mode === 'expand' && current === 1" class="cordis-realm">
      <span><SlideText :text="diagram.realmLabel" /></span>
    </div>

    <button
      v-for="node in nodes"
      :key="`${mode}-${node.title}`"
      class="diagram-node"
      type="button"
      :class="[
        node.tone ?? 'blue',
        { current: current === node.stage, reached: current > node.stage, monospace: node.code },
      ]"
      :style="{ left: node.x + 'px', top: node.y + 'px', width: node.w + 'px', height: node.h + 'px' }"
      @click.stop="seekStage(node)"
    >
      <strong><SlideText :text="node.title" label-only /></strong>
      <span v-if="node.subtitle" :class="{ 'sequence-text': node.sequence }"><SlideText :text="node.subtitle" label-only /></span>
    </button>

    <template v-if="mode === 'projection'">
      <div class="log-source-label" :class="{ accent: current === 2 }"><SlideText :text="diagram.logSourceLabel" /></div>
      <div class="diagram-note"><SlideText :text="projectionNote" /></div>
    </template>

    <template v-if="mode === 'toolflow' && toolFlow">
      <div class="tool-explanation">
        <h3><SlideText :text="toolNote" /></h3>

        <div v-if="current === 0" class="tool-details">
          <div class="tool-identity">
            <span class="detail-kicker"><SlideText :text="toolFlow.schemaKicker" /></span>
            <strong>{{ toolFlow.name }}</strong>
          </div>
          <div class="definition-lines">
            <div><code>{{ toolFlow.schemaNameLabel }}</code><span>{{ toolFlow.name }}</span></div>
            <div><code>{{ toolFlow.schemaParametersLabel }}</code><span>{{ toolFlow.parameterName }}</span></div>
          </div>
        </div>

        <div v-else-if="current === 1" class="tool-details">
          <div class="tool-identity">
            <span class="detail-kicker"><SlideText :text="toolFlow.callKicker" /></span>
            <strong>{{ toolFlow.name }}</strong>
            <span class="record-id">{{ toolFlow.callRecord }}</span>
          </div>
          <div class="query-panel">
            <code>{{ toolFlow.parameterName }}: [</code>
            <div v-for="(query, index) in toolFlow.queries" :key="index" class="query-value">{{ JSON.stringify(query) }}{{ index < toolFlow.queries.length - 1 ? ',' : '' }}</div>
            <code>]</code>
          </div>
        </div>

        <div v-else class="tool-result-flow">
          <template v-for="(item, index) in toolFlow.resultStages" :key="item.title">
            <span v-if="index > 0" class="result-arrow">→</span>
            <div class="tool-result-item">
              <span class="detail-kicker"><SlideText :text="item.kicker" /></span>
              <strong><SlideText :text="item.title" /></strong>
              <span v-if="item.record" class="record-id">{{ item.record }}</span>
            </div>
          </template>
          <span class="result-caption"><SlideText :text="toolFlow.resultCaption" /></span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.flow-stage {
  --main: #f3f6fa;
  --muted: #abbccc;
  --border: #334252;
  --blue: #81c9ff;
  --green: #a4e5ae;
  --gold: #ffe278;
  --coral: #ff957e;
  position: relative;
  width: 1160px;
  height: 474px;
  overflow: hidden;
  color: var(--main);
  background: transparent;
  font-family: "Microsoft YaHei", "微软雅黑", sans-serif;
  font-size: 20px;
  box-sizing: border-box;
}

.flow-stage *,
.flow-stage *::before,
.flow-stage *::after {
  box-sizing: border-box;
}

.diagram-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.route {
  stroke: #506478;
  stroke-width: 2px;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: .8;
  transition: stroke .2s ease, opacity .2s ease;
}

.route.passed {
  stroke: #688298;
  opacity: 1;
}

.route.dashed {
  stroke-dasharray: 5 6;
}

.route.active {
  stroke: var(--blue);
  stroke-width: 2.7px;
  stroke-dasharray: 8 6;
  opacity: 1;
  animation: travel 1s linear infinite;
}

@keyframes travel {
  to { stroke-dashoffset: -28; }
}

.diagram-node {
  --tone: var(--blue);
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 0;
  outline: none;
  background: #0d141c;
  text-align: center;
  color: var(--muted);
  font: inherit;
  white-space: normal;
  cursor: pointer;
  transition: color .18s ease, background .18s ease, border-color .18s ease;
}

.diagram-node.gold { --tone: var(--gold); }
.diagram-node.green { --tone: var(--green); }
.diagram-node.coral { --tone: var(--coral); }

.diagram-node strong {
  display: block;
  max-width: 100%;
  font-size: 25px;
  font-weight: 600;
  line-height: 1.26;
  overflow-wrap: anywhere;
}

.diagram-node span {
  font-size: 18px;
  line-height: 1.28;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.diagram-node.monospace strong {
  font-family: Consolas, "Microsoft YaHei", monospace;
  font-size: 22px;
  letter-spacing: -.45px;
}

.diagram-node.reached {
  color: var(--main);
  border-color: #546d82;
}

.diagram-node.current {
  color: var(--tone);
  border-color: var(--tone);
  background: #15232e;
}

.diagram-node.current.green { background: #14251f; }
.diagram-node.current.gold { background: #26251c; }
.diagram-node.current.coral { background: #2b201f; }

.diagram-node:hover,
.diagram-node:focus-visible {
  border-color: var(--blue);
  color: var(--main);
  background: #16222d;
}

.cycle-caption {
  position: absolute;
  left: 368px;
  top: 174px;
  width: 424px;
  height: 112px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.cycle-caption strong,
.cycle-expand {
  font: 600 40px Consolas, "Microsoft YaHei", monospace;
  letter-spacing: -1.5px;
  color: var(--main);
}

.cycle-caption span {
  color: var(--muted);
  font-size: 17px;
  line-height: 1.4;
}

.cycle-expand {
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}

.cycle-expand:hover,
.cycle-expand:focus-visible {
  color: var(--blue);
}

.linear .diagram-node strong {
  font-size: 29px;
}

.projection .diagram-node strong {
  font-size: 21px;
}

.projection .diagram-node.monospace strong {
  font-size: 20px;
}

.projection .diagram-node span {
  font-size: 17px;
}

.sequence-text {
  font: 16px Consolas, monospace !important;
  letter-spacing: -.45px;
}

.log-source-label {
  position: absolute;
  left: 24px;
  top: 315px;
  width: 205px;
  font-size: 16px;
  text-align: right;
  color: var(--muted);
}

.log-source-label.accent {
  color: var(--blue);
}

.diagram-note {
  position: absolute;
  left: 24px;
  right: 24px;
  bottom: 23px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  font-size: 19px;
  line-height: 1.45;
  color: var(--main);
}

.cordis-realm {
  position: absolute;
  inset: 12px 22px 22px;
  border: 1px solid var(--border);
  pointer-events: none;
}

.cordis-realm > span {
  position: absolute;
  left: 15px;
  top: 12px;
  color: var(--blue);
  font-weight: 600;
  font-size: 19px;
}

.expand .diagram-node strong {
  font-size: 22px;
}

.expand .diagram-node.monospace strong {
  font-size: 21px;
}

.tool-explanation {
  position: absolute;
  left: 24px;
  right: 24px;
  top: 148px;
  bottom: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.tool-explanation h3 {
  margin: 0 0 20px;
  padding: 0;
  color: var(--main);
  font-size: 23px;
  font-weight: 600;
  line-height: 1.36;
}

.tool-details {
  display: grid;
  grid-template-columns: 255px minmax(0, 1fr);
  min-height: 156px;
}

.tool-identity {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9px;
  border-left: 3px solid var(--blue);
  padding: 16px 18px;
}

.detail-kicker {
  font-size: 16px;
  color: var(--muted);
}

.tool-identity strong,
.tool-result-item strong {
  color: var(--blue);
  font: 600 29px Consolas, monospace;
}

.record-id {
  color: var(--muted);
  font: 16px Consolas, "Microsoft YaHei", monospace;
}

.definition-lines {
  align-self: center;
  display: flex;
  flex-direction: column;
  gap: 11px;
  border-left: 1px solid var(--border);
  padding: 6px 24px;
}

.definition-lines > div {
  display: grid;
  grid-template-columns: 145px 1fr;
  align-items: baseline;
  gap: 20px;
  font-size: 21px;
}

.definition-lines code,
.query-panel code {
  background: none;
  color: var(--gold);
  font: 20px Consolas, monospace;
}

.definition-lines span {
  color: var(--main);
  font: 20px Consolas, monospace;
}

.query-panel {
  padding: 8px 20px;
  min-width: 0;
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.query-value {
  padding-left: 23px;
  color: var(--main);
  font: 20px/1.35 Consolas, "Microsoft YaHei", monospace;
  overflow-wrap: anywhere;
}

.tool-result-flow {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 44px 1fr 44px 1fr;
  align-items: center;
  min-height: 185px;
  padding-bottom: 39px;
}

.tool-result-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px;
  min-width: 0;
  text-align: center;
}

.tool-result-item:nth-of-type(3) strong {
  color: var(--green);
}

.result-arrow {
  color: var(--green);
  font-size: 28px;
  text-align: center;
}

.result-caption {
  position: absolute;
  right: 0;
  left: 0;
  bottom: 5px;
  text-align: center;
  color: var(--muted);
  font-size: 16px;
}

@media (prefers-reduced-motion: reduce) {
  .route.active { animation: none; }
}
</style>
