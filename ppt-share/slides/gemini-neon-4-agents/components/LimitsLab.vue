<script setup>
import { computed, ref, watch } from 'vue'

defineProps({
  mode: { type: String, required: true, validator: value => ['loop', 'gate'].includes(value) },
})

// 第 6 章。每轮只产生一次模拟的外部评测结果。
const scenarios = {
  revise: { label: '修改两次，第 3 轮通过', results: ['格式错误', '内容缺失', '通过'] },
  repeat: { label: '连续两轮出现相同错误', results: ['格式错误', '格式错误'] },
  diverge: { label: '每一轮出现不同错误', results: ['格式错误', '内容缺失', '引用无效', '范围不符', '输出超长', '缺少依据'] },
}
const phases = ['规划', '行动', '观察', '检查', '改进']
const scenario = ref('revise')
const maxRounds = ref(4)
const budget = ref(8)
const unitCost = 2
const history = ref([])
const rounds = computed(() => history.value.length)
const spent = computed(() => rounds.value * unitCost)
const outcome = computed(() => {
  const n = rounds.value
  const last = history.value[n - 1]
  if (!n) return { title: '等待首次执行', info: '先定验收标准。每轮用白名单内的工具修改报告，再由独立评测器检查。' }
  // 最后一轮成功也算通过。失败后，按原文顺序检查成本、连续失败和轮数。
  if (last === '通过') return { title: '任务完成', good: true, info: '报告已达到验收标准。即使还有剩余预算，也立即结束循环。' }
  let reason = ''
  if (spent.value >= budget.value) reason = '成本预算用尽'
  else if (n >= 2 && last === history.value[n - 2]) reason = '连续两轮出现「' + last + '」'
  else if (n >= maxRounds.value) reason = '已达轮数上限'
  if (reason) return { title: '转交人工', stop: true, info: reason + '。停止自动重试，保留本次记录和诊断信息。' }
  return { title: '继续改进', info: '评测器发现「' + last + '」。把诊断反馈给智能体，在下一轮修正。' }
})
const finished = computed(() => Boolean(outcome.value.good || outcome.value.stop))
function runRound() {
  if (finished.value) return
  history.value.push(scenarios[scenario.value].results[rounds.value])
}
function restart() { history.value = [] }
watch([scenario, maxRounds, budget], restart, { flush: 'sync' })

// 第 10 章。前 3 项沿用文中的示例值，后 2 项由项目自行设定。
const metrics = [
  { key: 'critical', name: '关键用例通过率', unit: '%', max: 100, initial: 100, op: '=', limit: 100 },
  { key: 'overall', name: '总体通过率', unit: '%', max: 100, initial: 97, op: '≥', limit: 95 },
  { key: 'errors', name: '副作用错误', unit: '次', max: 8, initial: 1, op: '=', limit: 0 },
  { key: 'latency', name: 'p95 延迟', unit: 'ms', max: 1600, step: 10, initial: 750, op: '≤', limit: 800, editable: true },
  { key: 'cost', name: '平均成本', unit: '单位', max: 20, step: 0.5, initial: 8, op: '≤', limit: 10, editable: true },
]
const values = ref({})
const limits = ref({})
function restore() {
  for (const m of metrics) {
    values.value[m.key] = m.initial
    limits.value[m.key] = m.limit
  }
}
restore()
const verdicts = computed(() => metrics.map(m => {
  const value = values.value[m.key]
  const target = limits.value[m.key]
  const valid = Number.isFinite(target) && target >= 0
  const passed = valid && (m.op === '=' ? value === target : m.op === '≥' ? value >= target : value <= target)
  return { ...m, passed, valid }
}))
const passedCount = computed(() => verdicts.value.filter(m => m.passed).length)
const allow = computed(() => passedCount.value === metrics.length)
</script>

<template>
  <div class="limits-lab" @keydown.stop @keyup.stop>
    <template v-if="mode === 'loop'">
      <section class="controls">
        <h3>让智能体修改一份报告</h3>
        <p class="hint">每轮消耗 2 个成本单位。调整条件会清空本次记录。</p>
        <label class="scenario">
          评测情形
          <select v-model="scenario">
            <option v-for="(s, id) in scenarios" :key="id" :value="id">{{ s.label }}</option>
          </select>
        </label>
        <label class="slider">
          <span>迭代上限 <b>{{ maxRounds }} 轮</b></span>
          <input v-model.number="maxRounds" type="range" min="1" max="6" step="1" aria-label="迭代上限">
        </label>
        <label class="slider">
          <span>成本上限 <b>{{ budget }} 单位</b></span>
          <input v-model.number="budget" type="range" min="2" max="12" step="2" aria-label="成本上限">
        </label>
        <div class="actions">
          <button type="button" @click="restart">重新开始</button>
          <button type="button" class="primary" :disabled="finished" @click="runRound">执行一轮</button>
        </div>
      </section>
      <section class="result">
        <div class="status" aria-live="polite">
          <h3 :class="{ good: outcome.good, warn: outcome.stop }">{{ outcome.title }}</h3>
          <span>轮数 {{ rounds }} / {{ maxRounds }}　成本 {{ spent }} / {{ budget }}</span>
        </div>
        <div class="cycle" :class="{ running: rounds && !finished, stopped: finished }">
          <ol class="path">
            <li v-for="(phase, i) in phases" :key="phase"
                :class="{ active: !rounds ? i === 0 : finished ? i === 3 : i === 4, good: outcome.good && i === 3, warn: outcome.stop && i === 3 }">
              {{ phase }}
            </li>
          </ol>
          <div class="return"><span>{{ finished ? '检查后停止' : '未达标且允许重试，进入下一轮' }}</span></div>
        </div>
        <p class="explain" aria-live="polite">{{ outcome.info }}</p>
        <ol class="rounds" aria-label="各轮评测结果">
          <li v-for="n in maxRounds" :key="n" :class="{ used: n <= rounds }">
            <span>第 {{ n }} 轮</span>
            <b :class="{ good: history[n - 1] === '通过' }">{{ history[n - 1] || '—' }}</b>
          </li>
        </ol>
        <p class="note">实际系统还要限制运行时间、Token 用量和可调用的操作。达到预算上限前，也要防止同类错误反复发生。</p>
      </section>
    </template>

    <template v-else>
      <section class="controls metrics">
        <div class="status">
          <h3>模拟评测结果</h3>
          <button type="button" class="reset" @click="restore">恢复示例</button>
        </div>
        <p class="hint">试着将副作用错误调到 0，再让一个关键用例失败。</p>
        <label v-for="m in metrics" :key="m.key" class="slider">
          <span>{{ m.name }} <b>{{ values[m.key] }} {{ m.unit }}</b></span>
          <input v-model.number="values[m.key]" type="range" min="0" :max="m.max" :step="m.step || 1" :aria-label="m.name">
        </label>
      </section>
      <section class="result">
        <div class="status" aria-live="polite">
          <h3 :class="allow ? 'good' : 'warn'">{{ allow ? '通过示例门禁' : '阻止发布' }}</h3>
          <span>通过 {{ passedCount }} / {{ metrics.length }} 项</span>
        </div>
        <p class="hint">五项必须同时满足。即使总体通过率很高，关键用例失败也会阻止发布。</p>
        <div class="rules">
          <div v-for="m in verdicts" :key="m.key" class="rule">
            <b :class="m.passed ? 'good' : 'warn'">{{ !m.valid ? '待填' : m.passed ? '通过' : '阻塞' }}</b>
            <span>{{ m.name }}</span>
            <div class="target">
              {{ m.op }}
              <input v-if="m.editable" v-model.number="limits[m.key]" type="number" min="0" step="any"
                     :aria-label="m.name + '上限（' + m.unit + '）'" :aria-invalid="!m.valid">
              <strong v-else>{{ m.limit }}</strong>
              {{ m.unit }}
            </div>
          </div>
        </div>
        <p class="note">前 3 项沿用原文的示例门槛。延迟目标 800 ms、成本预算 10 单位是本页的演示值，可按项目调整为非负数。</p>
      </section>
    </template>
  </div>
</template>

<style scoped>
.limits-lab {
  display: grid;
  box-sizing: border-box;
  max-width: 1148px;
  grid-template-columns: minmax(330px, 38%) minmax(0, 1fr);
  background: #fff;
  color: #17243b;
  font: 16px/1.55 system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-variant-numeric: tabular-nums;
  border: 1px solid #dde2ed;
  border-radius: 16px;
  overflow: hidden;
}
.limits-lab * { box-sizing: border-box; }
.limits-lab h3, .limits-lab p, .limits-lab ol { margin: 0; letter-spacing: 0; }
.limits-lab h3 { font-size: 21px; line-height: 1.4; font-weight: 700; }
.limits-lab ol { list-style: none; padding: 0; }
.controls, .result { display: flex; flex-direction: column; min-width: 0; padding: 24px clamp(22px, 2.45vw, 32px); }
.controls { background: #f8f9fd; border-right: 1px solid #dde2ed; }
.limits-lab input, .limits-lab button, .limits-lab select { font: inherit; accent-color: #4c46d6; }
.limits-lab button, .limits-lab select, .slider input { cursor: pointer; }
.limits-lab :focus-visible { outline: 3px solid #8179ef; outline-offset: 3px; }
.limits-lab .hint, .limits-lab .note, .status span { font-size: 14px; color: #55647c; }
.limits-lab .hint { margin-top: 8px; }
.scenario { display: grid; gap: 6px; font-size: 15px; margin: 15px 0 3px; }
.limits-lab select, .limits-lab button, .target input { background: #fff; color: #17243b; border: 1px solid #cbd3e4; border-radius: 8px; }
.limits-lab select { width: 100%; padding: 8px; }
.slider { display: block; font-size: 15px; margin-top: 16px; }
.slider span, .status, .actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.slider b, .status .reset { color: #4c46d6; }
.slider input { display: block; width: 100%; height: 19px; margin: 6px 0 0; padding: 0; }
.actions { margin-top: auto; padding-top: 24px; }
.limits-lab button { padding: 9px 17px; font-size: 15px; font-weight: 600; }
.limits-lab button:not(:disabled):hover { border-color: #4c46d6; }
.limits-lab .primary { background: #4c46d6; color: #fff; border-color: #4c46d6; flex: 1; }
.limits-lab .primary:disabled { opacity: .48; cursor: default; }
.status { flex-wrap: wrap; }
.status .reset { background: transparent; border: 0; padding: 2px 0; font-size: 14px; }
.status .reset:hover { text-decoration: underline; }
.limits-lab .good { color: #087862; }
.limits-lab .warn { color: #b24a1d; }
.cycle { margin: 28px 0 22px; }
.path { display: flex; align-items: center; justify-content: space-between; }
.path li { position: relative; width: 15%; padding: 10px 0; text-align: center; font-weight: 600; font-size: 16px; background: #f5f7fc; color: #394960; border-radius: 8px; border: 1px solid #dce2ee; }
.path li:not(:last-child)::after { content: '→'; position: absolute; left: 100%; top: 50%; transform: translateY(-50%); width: 45%; text-align: center; color: #8492ac; font-weight: 400; }
.path .active { border-color: #4c46d6; background: #eeedff; color: #4c46d6; }
.path .good { border-color: #77c5ad; background: #f1fbf7; }
.path .warn { border-color: #e8b59c; background: #fff7ef; }
.return { position: relative; width: 63.75%; margin-left: 28.75%; height: 29px; border: dashed #a4aed0; border-width: 0 1px 1px; border-radius: 0 0 8px 8px; text-align: center; color: #536283; }
.return span { position: relative; top: 15px; background: #fff; padding: 0 7px; font-size: 13px; }
.return::before { position: absolute; content: ''; left: -5px; top: 1px; border: 5px solid transparent; border-bottom: 7px solid #a4aed0; border-top: none; }
.running .return { border-color: #4c46d6; color: #4c46d6; }
.running .return::before { border-bottom-color: #4c46d6; }
.stopped .return { border-color: transparent; }
.stopped .return::before { display: none; }
.limits-lab .explain { min-height: 3.3em; margin-top: 9px; }
.limits-lab .rounds { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 14px 0 20px; gap: 9px 14px; font-size: 14px; }
.rounds li { border-top: 1px solid #dde2ed; padding-top: 7px; display: flex; justify-content: space-between; color: #78849a; }
.rounds .used { color: #17243b; border-color: #a9b2d3; }
.limits-lab .note { margin-top: auto; padding-top: 12px; border-top: 1px solid #dde2ed; }
.metrics .slider { margin-top: 16px; }
.rules { margin: 15px 0; }
.rule { display: grid; grid-template-columns: 58px 1fr auto; align-items: center; gap: 8px; min-height: 48px; }
.rule + .rule { border-top: 1px solid #edf0f6; }
.rule b { font-size: 14px; }
.target { display: flex; gap: 7px; align-items: center; font-size: 15px; }
.target input { width: 84px; padding: 4px 7px; text-align: right; }
.target input[aria-invalid="true"] { border-color: #b24a1d; }
@media (max-width: 900px) {
  .limits-lab { grid-template-columns: minmax(0, 1fr); }
  .controls { border-right: 0; border-bottom: 1px solid #dde2ed; }
}
@media (max-width: 580px) {
  .controls, .result { padding: 18px 16px; }
  .limits-lab h3 { font-size: 19px; }
  .status { gap: 7px; }
  .path li { font-size: 13px; }
  .path li:not(:last-child)::after { font-size: 12px; }
  .return span { font-size: 11px; padding: 0 3px; }
  .limits-lab .rounds { grid-template-columns: repeat(2, minmax(0, 1fr)); font-size: 13px; }
  .rule { grid-template-columns: 36px 1fr auto; font-size: 14px; gap: 6px; }
  .target { gap: 4px; font-size: 13px; }
  .target input { width: 66px; }
}
@media (max-width: 345px) {
  .return span { display: inline-block; top: 13px; max-width: 105px; }
  .cycle { margin-bottom: 32px; }
  .rule { grid-template-columns: 1fr auto; }
  .rule b { grid-column: 2; }
  .rule span { grid-area: 1/1; }
  .target { grid-column: 1/-1; justify-content: flex-end; }
}
</style>
