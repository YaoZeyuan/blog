<script setup lang="ts">
import { SlideText } from '../lib/paragraphMarkdown.js'
import { computed, useId } from 'vue'

interface ChatContent {
  stages: string[]
  question: string
  replyMeta: string
  replyText: string
  inputMeta: string
  sentMeta: string
  processingMeta: string
  waitingReply: string
  waitingSend: string
  waitingModel: string
}

interface LoopContent {
  notes: string[]
  input: { title: string; subtitle: string }
  decision: { lines: string[]; firstLabel: string; repeatLabel: string }
  directBranch: string
  toolBranch: string
  answer: { title: string; code: string }
  tool: { title: string; code: string }
  feedback: { title: string; subtitle: string }
  feedbackLabel: string
  caveat: string
}

interface ChildContent {
  notes: string[]
  parentScope: string
  childScope: string
  childScopeHint: string
  parentTitle: string
  delegate: { title: string; code: string }
  returned: { title: string; subtitle: string }
  child: { title: string; subtitle: string }
  tool: { title: string; code: string }
  log: { title: string; subtitle: string }
  spawnLabel: string
  returnLabel: string
  caveat: string
}

const props = defineProps<{
  mode: string
  step: number
  info: { chat?: ChatContent; loop?: LoopContent; child?: ChildContent }
}>()

const chat = computed(() => props.info.chat)
const loop = computed(() => props.info.loop)
const child = computed(() => props.info.child)
const markerId = useId()
const chatStep = computed(() => Math.min(3, Math.max(0, props.step)))
const loopStep = computed(() => Math.min(5, Math.max(0, props.step)))
const childStep = computed(() => Math.min(4, Math.max(0, props.step)))

const loopEdges = [
  { path: 'M248 188 H350', step: 1 },
  { path: 'M645 166 H748 V92 H868', step: 5 },
  { path: 'M645 214 H748 V282 H868', step: 2 },
  { path: 'M988 334 V362 H700', step: 3 },
  { path: 'M550 325 V241', step: 4 },
]

const childEdges = [
  { path: 'M194 115 H260', step: 0 },
  { path: 'M380 162 V264', step: 1 },
  { path: 'M500 310 H548', step: 2 },
  { path: 'M773 310 H883', step: 3 },
  { path: 'M500 283 H526 V238 H993 V162', step: 4 },
]

function arrow(active: boolean) {
  return `url(#${markerId}-${active ? 'bright' : 'dim'})`
}
</script>

<template>
  <div class="loop-lab">
    <section v-if="mode === 'chat' && chat" class="chat-lab">
      <div class="chat-stages">
        <template v-for="(stage, index) in chat.stages" :key="stage">
          <div class="chat-stage" :class="{ current: chatStep === index, reached: chatStep > index }">
            <span class="stage-dot" />
            <span><SlideText :text="stage" /></span>
          </div>
          <span v-if="index < chat.stages.length - 1" class="stage-arrow" :class="{ reached: chatStep > index }">→</span>
        </template>
      </div>

      <div class="chat-dialog">
        <div class="chat-message question" :class="{ draft: chatStep === 0 }">
          <span class="message-meta"><SlideText :text="chatStep === 0 ? chat.inputMeta : chat.sentMeta" /></span>
          <div class="message-text"><SlideText :text="chat.question" /></div>
          <span v-if="chatStep === 0" class="enter-key">↵ Enter</span>
        </div>
        <div v-if="chatStep >= 2" class="chat-message answer" :class="{ pending: chatStep === 2 }">
          <span class="message-meta"><SlideText :text="chatStep === 3 ? chat.replyMeta : chat.processingMeta" /></span>
          <div v-if="chatStep === 2" class="waiting">
            <span class="typing-dots" aria-hidden="true"><i /><i /><i /></span>
            <span><SlideText :text="chat.waitingReply" /></span>
          </div>
          <div v-else class="message-text"><SlideText :text="chat.replyText" /></div>
        </div>
        <div v-else class="chat-placeholder">
          <span class="placeholder-line" />
          <SlideText :text="chatStep === 0 ? chat.waitingSend : chat.waitingModel" />
        </div>
      </div>
    </section>

    <section v-else-if="mode === 'loop' && loop" class="diagram">
      <svg class="diagram-lines" viewBox="0 0 1160 474" aria-hidden="true">
        <defs>
          <marker :id="`${markerId}-dim`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M1 1 L8 5 L1 9 Z" fill="#3f5366" />
          </marker>
          <marker :id="`${markerId}-bright`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M1 1 L8 5 L1 9 Z" fill="#81c9ff" />
          </marker>
        </defs>
        <path
          v-for="edge in loopEdges" :key="edge.step" :d="edge.path"
          class="route-edge" :class="{ 'edge-current': loopStep === edge.step, 'edge-past': loopStep > edge.step }"
          :marker-end="arrow(loopStep === edge.step)"
        />
      </svg>

      <div class="flow-node loop-input" :class="{ active: loopStep === 0, visited: loopStep > 0 }">
        <strong><SlideText :text="loop.input.title" /></strong>
        <span><SlideText :text="loop.input.subtitle" /></span>
      </div>

      <div class="flow-node loop-decision" :class="{ active: loopStep === 1 || loopStep === 4, visited: loopStep > 1 }">
        <strong><SlideText :text="loop.decision.lines[0]" /><br><SlideText :text="loop.decision.lines[1]" /></strong>
        <span><SlideText :text="loopStep >= 4 ? loop.decision.repeatLabel : loop.decision.firstLabel" /></span>
      </div>

      <div class="branch-label direct-branch" :class="{ selected: loopStep === 5 }"><SlideText :text="loop.directBranch" /></div>
      <div class="branch-label tool-branch" :class="{ selected: loopStep === 2 }"><SlideText :text="loop.toolBranch" /></div>

      <div class="flow-node loop-answer success" :class="{ active: loopStep === 5 }">
        <strong><SlideText :text="loop.answer.title" /></strong>
        <code>{{ loop.answer.code }}</code>
      </div>

      <div class="flow-node loop-tool action" :class="{ active: loopStep === 2, visited: loopStep > 2 }">
        <strong><SlideText :text="loop.tool.title" /></strong>
        <code>{{ loop.tool.code }}</code>
      </div>

      <div class="flow-node loop-feedback success" :class="{ active: loopStep === 3, visited: loopStep > 3 }">
        <strong><SlideText :text="loop.feedback.title" /></strong>
        <span><SlideText :text="loop.feedback.subtitle" /></span>
      </div>

      <div class="feedback-label" :class="{ selected: loopStep === 4 }" ><SlideText :text="loop.feedbackLabel" /></div>

      <div class="diagram-note">
        <span class="note-text"><SlideText :text="loop.notes[loopStep]" /></span>
        <span class="caveat"><SlideText :text="loop.caveat" /></span>
      </div>
    </section>

    <section v-else-if="mode === 'child' && child" class="diagram child-diagram">
      <svg class="diagram-lines" viewBox="0 0 1160 474" aria-hidden="true">
        <defs>
          <marker :id="`${markerId}-dim`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M1 1 L8 5 L1 9 Z" fill="#3f5366" />
          </marker>
          <marker :id="`${markerId}-bright`" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M1 1 L8 5 L1 9 Z" fill="#81c9ff" />
          </marker>
        </defs>
        <path
          v-for="edge in childEdges" :key="edge.step" :d="edge.path"
          class="route-edge" :class="{ 'edge-current': childStep === edge.step, 'edge-past': childStep > edge.step }"
          :marker-end="arrow(childStep === edge.step)"
        />
        <path class="scope-divider" d="M28 208 H1132" />
      </svg>

      <div class="scope-label parent-label"><SlideText :text="child.parentScope" /></div>
      <div class="scope-label child-label"><SlideText :text="child.childScope" /> <span><SlideText :text="child.childScopeHint" /></span></div>

      <div class="flow-node parent-agent" :class="{ visited: true, active: childStep === 0 }">
        <strong><SlideText :text="child.parentTitle" /></strong>
      </div>

      <div class="flow-node delegate-node action" :class="{ active: childStep === 0, visited: childStep > 0 }">
        <strong><SlideText :text="child.delegate.title" /></strong>
        <span class="code-label">{{ child.delegate.code }}</span>
      </div>

      <div class="flow-node returned-node success" :class="{ active: childStep === 4 }">
        <strong><SlideText :text="child.returned.title" /></strong>
        <span><SlideText :text="child.returned.subtitle" /></span>
      </div>

      <div class="flow-node child-agent" :class="{ active: childStep === 1, visited: childStep > 1 }">
        <strong><SlideText :text="child.child.title" /></strong>
        <span><SlideText :text="child.child.subtitle" /></span>
      </div>

      <div class="flow-node child-tool action" :class="{ active: childStep === 2, visited: childStep > 2 }">
        <strong><SlideText :text="child.tool.title" /></strong>
        <code>{{ child.tool.code }}</code>
      </div>

      <div class="flow-node child-log success" :class="{ active: childStep === 3, visited: childStep > 3 }">
        <strong><SlideText :text="child.log.title" /></strong>
        <span><SlideText :text="child.log.subtitle" /></span>
      </div>

      <div class="link-label spawn-label" :class="{ selected: childStep === 1 }"><SlideText :text="child.spawnLabel" /></div>
      <div class="link-label return-label" :class="{ selected: childStep === 4 }"><SlideText :text="child.returnLabel" /></div>

      <div class="diagram-note child-note">
        <span class="note-text"><SlideText :text="child.notes[childStep]" /></span>
        <span class="caveat"><SlideText :text="child.caveat" /></span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.loop-lab {
  --main: #f3f6fa;
  --muted: #abbccc;
  --border: #334252;
  --blue: #81c9ff;
  --green: #a4e5ae;
  --gold: #ffe278;
  --coral: #ff957e;
  width: 1160px;
  height: 474px;
  box-sizing: border-box;
  overflow: hidden;
  color: var(--main);
  background: transparent;
  font-family: "Microsoft YaHei", "微软雅黑", sans-serif;
  font-size: 20px;
}

.loop-lab *,
.loop-lab *::before,
.loop-lab *::after {
  box-sizing: border-box;
}

.chat-lab {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 13px 28px 16px;
}

.chat-stages {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  height: 50px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--border);
}

.chat-stage {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  padding: 10px 0 12px;
  font-size: 19px;
  color: var(--muted);
  white-space: nowrap;
}

.chat-stage.current {
  color: var(--blue);
  font-weight: 700;
}

.chat-stage.reached {
  color: var(--green);
}

.stage-dot {
  width: 11px;
  height: 11px;
  flex: none;
  border: 2px solid currentColor;
  border-radius: 50%;
  opacity: .7;
}

.current .stage-dot,
.reached .stage-dot {
  background: currentColor;
  opacity: 1;
}

.stage-arrow {
  color: #506479;
  font-size: 20px;
}

.stage-arrow.reached {
  color: var(--green);
}

.chat-dialog {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 18px;
  padding-top: 22px;
}

.chat-message {
  position: relative;
  width: min(88%, 920px);
  padding: 11px 18px 14px;
  color: var(--main);
}

.question {
  align-self: flex-end;
  background: #152330;
  border-right: 3px solid var(--blue);
}

.question.draft {
  background: #121e29;
  border: 1px solid var(--border);
  border-bottom-color: var(--blue);
  padding-bottom: 37px;
}

.answer {
  align-self: flex-start;
  border-left: 3px solid var(--green);
  background: #12201c;
}

.answer.pending {
  border-color: var(--blue);
  background: #121b25;
}

.message-meta {
  display: block;
  margin-bottom: 5px;
  font-size: 16px;
  line-height: 1.35;
  color: var(--blue);
  font-weight: 600;
}

.answer .message-meta {
  color: var(--green);
}

.pending .message-meta {
  color: var(--blue);
}

.message-text {
  font-size: 21px;
  line-height: 1.43;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.enter-key {
  position: absolute;
  bottom: 9px;
  right: 16px;
  font: 600 15px Consolas, monospace;
  color: var(--blue);
  border: 1px solid #42617a;
  padding: 2px 7px;
  border-radius: 3px;
}

.chat-placeholder,
.waiting {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--muted);
  font-size: 19px;
}

.chat-placeholder {
  padding: 6px 0;
}

.placeholder-line {
  width: 28px;
  height: 1px;
  background: var(--border);
}

.typing-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}

.typing-dots i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--blue);
  animation: dot-pulse 1.3s ease-in-out infinite alternate;
}

.typing-dots i:nth-child(2) { animation-delay: .18s; }
.typing-dots i:nth-child(3) { animation-delay: .36s; }

@keyframes dot-pulse {
  from { opacity: .3; transform: translateY(2px); }
  to { opacity: 1; transform: translateY(-2px); }
}

.diagram {
  position: relative;
  width: 100%;
  height: 100%;
}

.diagram-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.route-edge {
  fill: none;
  stroke: #3f5366;
  stroke-width: 2px;
  stroke-linejoin: round;
  stroke-linecap: round;
  transition: stroke .2s ease;
}

.route-edge.edge-past {
  stroke: #58758b;
}

.route-edge.edge-current {
  stroke: var(--blue);
  stroke-width: 2.8px;
  stroke-dasharray: 8 6;
  animation: travel 1s linear infinite;
}

@keyframes travel {
  to { stroke-dashoffset: -28px; }
}

.flow-node {
  --accent: var(--blue);
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  flex-direction: column;
  gap: 7px;
  padding: 9px 14px;
  border: 1px solid var(--border);
  background: #0d141c;
  color: var(--muted);
  transition: border-color .25s ease, background .25s ease, color .25s ease;
}

.flow-node strong {
  display: block;
  color: inherit;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.23;
}

.flow-node span,
.flow-node code {
  font-size: 17px;
  line-height: 1.25;
  color: var(--muted);
}

.flow-node code,
.flow-node .code-label {
  font-family: Consolas, monospace;
  white-space: nowrap;
}

.flow-node.visited {
  color: var(--main);
  border-color: #58758b;
}

.flow-node.active {
  color: var(--accent);
  border-color: var(--accent);
  background: #15232e;
}

.flow-node.active span,
.flow-node.active code {
  color: var(--accent);
}

.flow-node.action { --accent: var(--gold); }
.flow-node.success { --accent: var(--green); }
.flow-node.success.active { background: #14251f; }
.flow-node.action.active { background: #25231a; }

.loop-input { left: 48px; top: 145px; width: 200px; height: 86px; }
.loop-decision { left: 350px; top: 139px; width: 295px; height: 102px; }
.loop-answer { left: 868px; top: 48px; width: 244px; height: 88px; }
.loop-tool { left: 868px; top: 230px; width: 244px; height: 104px; }
.loop-feedback { left: 400px; top: 325px; width: 300px; height: 74px; }

.branch-label,
.feedback-label,
.link-label {
  position: absolute;
  font-size: 16px;
  line-height: 1.35;
  color: var(--muted);
  background: #0d141c;
}

.branch-label.selected,
.feedback-label.selected,
.link-label.selected {
  color: var(--blue);
  font-weight: 700;
}

.direct-branch { left: 772px; top: 62px; }
.tool-branch { left: 755px; top: 246px; }
.feedback-label { left: 566px; top: 276px; }

.diagram-note {
  position: absolute;
  bottom: 12px;
  left: 48px;
  right: 48px;
  min-height: 48px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 22px;
}

.note-text {
  font-size: 19px;
  line-height: 1.35;
  color: var(--main);
  overflow-wrap: anywhere;
  flex: 1;
  min-width: 0;
}

.caveat {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.3;
  white-space: nowrap;
}

.scope-divider {
  fill: none;
  stroke: var(--border);
  stroke-dasharray: 4 5;
  stroke-width: 1px;
}

.scope-label {
  position: absolute;
  left: 28px;
  font-size: 18px;
  line-height: 1.4;
  font-weight: 700;
  color: var(--blue);
}

.scope-label span {
  margin-left: 10px;
  font-size: 15px;
  font-weight: 400;
  color: var(--muted);
}

.parent-label { top: 16px; }
.child-label { top: 222px; }
.parent-agent { left: 28px; top: 72px; width: 166px; height: 90px; }
.delegate-node { left: 260px; top: 72px; width: 240px; height: 90px; }
.returned-node { left: 883px; top: 72px; width: 220px; height: 90px; }
.child-agent { left: 260px; top: 264px; width: 240px; height: 90px; }
.child-tool { left: 548px; top: 264px; width: 225px; height: 90px; }
.child-log { left: 883px; top: 264px; width: 220px; height: 90px; }
.spawn-label { left: 393px; top: 182px; }
.return-label { left: 1005px; top: 182px; }
.child-note { left: 28px; right: 28px; bottom: 20px; min-height: 54px; }

@media (prefers-reduced-motion: reduce) {
  .typing-dots i,
  .route-edge.edge-current {
    animation: none;
  }
}
</style>
