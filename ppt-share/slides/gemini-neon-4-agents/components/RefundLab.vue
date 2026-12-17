<script setup>
import { computed, ref, useId, watch } from 'vue'

const props = defineProps({ step: { type: Number, default: 0 } })
const emit = defineEmits(['seek'])
const scene = ref('ok')
const refused = ref(false)
const showTrace = ref(false)
const inspect = ref(-1)

const scenarios = [
  ['ok', '包裹丢失，申请退款'],
  ['missing', '缺少订单号'],
  ['exception', '例外订单，需人工复核'],
  ['deny', '此前已全额退款'],
  ['twice', '重复提交同一笔退款'],
]

// The three independent reads share lesson step 3. Looking at a node never executes it.
const nodes = [
  ['用户请求', '接入层', '先核实身份。即使用户说得再清楚，系统也需要核对这笔订单属于谁。', '已登录的用户可以操作哪些订单？', 'M3 4h18v13H9l-6 4zM8 9h8M8 13h5'],
  ['理解意图', '模型', '把“我的包裹丢了”解释成候选意图。如有多种可能，先向用户澄清。', '用户想补发还是退款？', 'M12 3v4M10 3h4M7 12v2M17 12v2M3 12H1M21 12h2M4 7h16v13H4z'],
  ['校验参数', '服务端代码', '检查订单号、参数类型和工具白名单，逐次核验操作权限。缺少字段时先补充信息。', '能否查询指定订单？', 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6'],
  ['读取订单', 'get_order', '查询订单和物流记录。物流团队交接时要附上丢失状态和证据编号。', '物流状态有证据吗？', 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l9 5'],
  ['核对支付', 'get_payment', '从交易记录读取实际支付金额。商品标价可能没有扣除优惠。', '用户实际支付了多少钱？', 'M2 5h20v14H2zM2 10h20M6 15h4'],
  ['查询历史', 'get_history', '读取历史退款金额，用于计算剩余可退额度。之后还要在写入时复核。', '这笔订单已经退过款吗？', 'M3 11a9 9 0 1 1 1 6M3 5v6h6M12 7v5l3 2'],
  ['判断资格', '策略代码', '等订单、支付和历史都返回后，按规则判断资格、计算金额。遇到政策例外时转交人工。', '可以退款，还是需要人工复核？', 'M2 9h6v6H2zM16 2h6v6h-6zM16 16h6v6h-6zM8 12h4V5h4M12 12v7h4'],
  ['确认退款', '人工确认', '把金额和退款方式展示给用户。应用保存等待状态，收到明确的确认事件后才能恢复执行。', '用户同意这笔具体退款了吗？', 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-2a8 6 0 0 1 16 0v2'],
  ['提交退款', 'create_refund', '写入前再次验证权限、资格凭证和确认记录。重试同一笔请求时，复用相同的幂等键。', '重试会不会多退一次钱？', 'M3 21l5-1 13-13-4-4L4 16zM14 6l4 4M13 21h8'],
  ['验证与审计', '服务端代码', '读取工具回执后再向用户报告结果。审计记录保留必要的追踪标识和决策依据，并过滤敏感数据。', '什么证据能支持回复里的结论？', 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'],
]
const groups = [[0], [1], [2], [3, 4, 5], [6], [7], [8], [9]]
const stopAt = { missing: 2, exception: 4, deny: 4 }
const limit = computed(() => stopAt[scene.value] ?? (refused.value ? 5 : 7))
const at = computed(() => Math.max(0, Math.min(props.step, limit.value)))
const halted = computed(() => at.value === limit.value && at.value < 7)
const status = computed(() => nodes.map((_, i) => {
  if (groups[at.value].includes(i)) return halted.value ? 'blocked' : 'active'
  return i < groups[at.value][0] ? 'done' : 'pending'
}))
const episode = computed(() => {
  const i = at.value
  if (inspect.value >= 0) {
    const [name, role, body, question] = nodes[inspect.value]
    return [name, body, role, question]
  }
  if (halted.value) {
    if (refused.value) return ['用户拒绝退款', '记录用户的决定，结束流程。可以打开运行轨迹，检查是否还有写入操作。', '操作结果', '已取消，未提交退款']
    if (scene.value === 'missing') return ['先补齐订单号', '没有订单号，无法判断用户要退哪一笔。先请用户补充信息，后续查询暂停。', '模拟回复', '请提供要退款的订单号。']
    if (scene.value === 'exception') return ['转交人工复核', '这笔订单涉及政策例外。保存当前状态，把三份证据一起交给审核人员。', '等待决定', '复核期间不提交退款']
    return ['剩余额度为零', '历史记录显示，原订单已经全额退款。策略检查到这里就可以拒绝新申请。', '可退金额', '128 元 − 128 元 = 0 元']
  }
  if (i === 3 && scene.value === 'deny') return ['同时读三份数据', '三个读取操作互不依赖。请留意历史记录，猜猜接下来会走哪条路。', '模拟查询结果', '物流丢失，实付和已退均为 128 元']
  if (i === 6 && scene.value === 'twice') return ['只生成一笔退款', '第一次请求已受理。重试时带上相同的幂等键，服务端查到原回执，直接返回。', '两次调用的回执号', '均为 RF-123，只写入一次']
  return [
    ['收到退款申请', '系统先核实身份，再把用户的自然语言请求交给模型。', '用户输入', '包裹丢了，能帮我退款吗？'],
    ['模型识别意图', '模型识别出退款意图，建议查询订单。金额和退款资格由服务端依据记录核定。', '模型提出的下一步', '查询退款资格'],
    ['先检查能否查询', '检查订单号和参数格式，再核验用户的订单访问权限。通过后才调用只读工具。', '已验证的订单号', 'ORD-123'],
    ['同时读三份数据', '三项读取相互独立，可以并行执行。要判断资格，必须等所有必需的结果都返回。', '模拟查询结果', '物流丢失，实付 128 元，此前未退'],
    ['规则给出退款方案', '代码用实付金额减去已退金额，核验资格后生成凭证。此刻账单还没有变化。', '拟退金额', '128.00 元'],
    ['等用户明确确认', '应用保存进度，等待决定。选择同意或拒绝，观察系统会不会提交退款。', '拟执行的操作', '原路退回 128.00 元'],
    ['提交已确认的退款', '服务端复核授权、资格凭证和用户确认记录，再带上幂等键调用退款工具。', '模拟工具回执', 'RF-123　已受理'],
    ['核验回执再回复', '系统核实受理记录，保存脱敏后的审计日志。到账时间仍取决于支付渠道。', '模拟回复', '退款已受理，回执号 RF-123。'],
  ][i]
})

const events = computed(() => {
  const entries = [
    ['run_started', '记录申请，核实身份'],
    ['model_called', '识别退款意图'],
    ['tool_validated', '参数与权限通过'],
    ['tool_completed', '订单、支付和历史已返回'],
    ['route_selected', '生成退款预览'],
    ['approval_requested', '保存状态，等候用户决定'],
    ['tool_completed', 'create_refund 返回 RF-123'],
    ['run_completed', '已核验受理记录并留存审计'],
  ].slice(0, at.value + 1)
  if (halted.value) {
    if (refused.value) entries.push(['approval_received', '用户拒绝，停止提交'])
    else if (scene.value === 'missing') entries[2] = ['route_selected', '缺少订单号，请求补充信息']
    else if (scene.value === 'exception') entries[4] = ['run_escalated', '政策例外，等待人工复核']
    else entries[4] = ['route_selected', '已全额退款，拒绝重复申请']
  }
  if (at.value >= 6) {
    entries.splice(6, 0, ['approval_received', '用户确认退款'])
    if (scene.value === 'twice') entries.splice(8, 0, ['tool_completed', '同一幂等键，复用 RF-123'])
  }
  return entries
})

// Anchors are shared with the 710 × 346 diagram below.
const positions = [[22, 9], [265, 9], [508, 9], [22, 107], [265, 107], [508, 107], [22, 205], [265, 205], [508, 205], [508, 290]]
const edges = [
  [1, 'M202 34H259'], [2, 'M445 34H502'],
  [3, 'M598 59V85H112V101'], [4, 'M598 59V85H355V101'], [5, 'M598 59V101'],
  [6, 'M598 157V183H112V199'], [6, 'M355 157V183'], [6, 'M112 157V183'],
  [7, 'M202 230H259'], [8, 'M445 230H502'], [9, 'M598 255V284'],
]
const marker = useId()
const colors = { pending: '#aebbd2', active: '#4c46d6', done: '#178574', blocked: '#b35e18' }
function rewind(n = 0) {
  inspect.value = -1
  showTrace.value = false
  refused.value = false
  emit('seek', n)
}
function examine(i) {
  inspect.value = inspect.value === i ? -1 : i
}
watch(() => props.step, n => {
  inspect.value = -1
  if (n < 5) refused.value = false
})
</script>

<template>
  <section class="refund-lab" aria-label="退款工作流模拟">
    <div class="refund-board">
      <div class="refund-tools">
        <label>场景
          <select v-model="scene" aria-label="选择退款场景" @change="rewind(); $event.target.blur()">
            <option v-for="[key, name] in scenarios" :key="key" :value="key">{{ name }}</option>
          </select>
        </label>
        <button type="button" :aria-pressed="showTrace" @click="showTrace = !showTrace; inspect = -1">
          {{ showTrace ? '返回流程图' : '运行轨迹（' + events.length + '）' }}
        </button>
      </div>

      <div v-if="!showTrace" class="refund-map">
        <svg class="rf-wires" viewBox="0 0 710 346" aria-hidden="true">
          <defs>
            <marker v-for="(color, key) in colors" :id="marker + key" :key="key" markerWidth="6" markerHeight="6" orient="auto" refX="5" refY="3" viewBox="0 0 6 6">
              <path d="M0 0L6 3L0 6Z" :fill="color"/>
            </marker>
          </defs>
          <path v-for="([target, d], i) in edges" :key="d" :d="d" :stroke="colors[status[target]]" fill="none" stroke-width="2" stroke-linejoin="round" :class="{ moving: status[target] === 'active' }" :marker-end="i === 6 || i === 7 ? undefined : 'url(#' + marker + status[target] + ')'"/>
        </svg>
        <span class="rf-split">并行读取</span><span class="rf-join">等待汇合</span>
        <button v-for="([name, , , , path], i) in nodes" :key="name" type="button"
          class="rf-node" :class="[status[i], { inspected: inspect === i }]"
          :style="{ left: positions[i][0] / 710 * 100 + '%', top: positions[i][1] / 346 * 100 + '%' }"
          :aria-pressed="inspect === i" :title="'查看' + name + '的职责'" @click="examine(i)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="status[i] === 'done' ? 'M3 12l6 6L21 5' : status[i] === 'blocked' ? 'M12 3V15M12 20v1' : path"/>
          </svg>
          {{ name }}
        </button>
        <div class="rf-legend">
          <span :class="{ stopped: halted }">{{ halted ? '流程停止' : '当前步骤' }}</span>
          <span>已完成</span><span>待执行</span>
        </div>
        <div class="rf-tip">点击任一节点查看职责</div>
      </div>
      <div v-else class="rf-trace" aria-label="模拟事件记录">
        <div v-for="([name, detail], i) in events" :key="i">
          <span>{{ String(i + 1).padStart(2, '0') }}</span><code>{{ name }}</code><span>{{ detail }}</span>
        </div>
      </div>
    </div>

    <div class="refund-panel" aria-live="polite">
      <div class="rf-type" :class="{ halt: halted && inspect < 0 }">
        本地模拟　{{ inspect >= 0 ? '节点职责' : halted ? '未执行写入' : (at + 1) + ' / 8' }}
      </div>
      <h3>{{ episode[0] }}</h3>
      <p>{{ episode[1] }}</p>
      <div class="rf-evidence"><span>{{ episode[2] }}</span><strong>{{ episode[3] }}</strong></div>
      <div class="rf-actions">
        <button v-if="at > 0 && inspect < 0 && !refused" type="button" @click="emit('seek',at-1)">上一步</button>
        <button v-if="inspect >= 0" type="button" @click="inspect = -1">返回当前步骤</button>
        <template v-else-if="halted">
          <button v-if="refused" type="button" @click="rewind(5)">重新选择</button>
          <button v-else type="button" @click="scene = 'ok'; rewind()">换成普通订单</button>

        </template>
        <template v-else-if="at === 5">
          <button type="button" @click="refused = true">拒绝退款</button>
          <button type="button" class="rf-primary" @click="emit('seek', 6)">模拟同意</button>
        </template>
        <button v-else-if="at === 7" type="button" @click="rewind()">重新模拟</button>
        <button v-else type="button" class="rf-primary" @click="emit('seek',at+1)">下一步 →</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.refund-lab, .refund-lab * { box-sizing: border-box }
.refund-lab {
  display: grid; grid-template-columns: minmax(0, 1.635fr) minmax(330px, 1fr); width: 100%; max-width: 1148px; min-height: 447px;
  border: 1px solid #d7deec; border-radius: 16px; background: white; color: #17243b;
  font: 20px/1.5 "Microsoft YaHei", "PingFang SC", sans-serif; text-align: left;
}
.refund-lab button, .refund-lab select {
  background: white; border: 1px solid #c9d2e4; border-radius: 8px;
  padding: 7px 14px; font: 600 17px/1.4 "Microsoft YaHei", "PingFang SC", sans-serif;
  color: #334563; cursor: pointer; white-space: nowrap;
}
.refund-lab button:hover, .refund-lab button:focus-visible, .refund-lab select:focus-visible { outline: 2px solid #908afa; outline-offset: 2px }
.refund-board {
  background: radial-gradient(#dce2f2 .85px, transparent 1px) 0 0 / 19px 19px, #fafbff;
  border-right: 1px solid #d7deec; border-radius: 16px 0 0 16px; min-width: 0; display: flex; flex-direction: column;
}
.refund-tools, .refund-tools label, .refund-lab .rf-node, .rf-actions, .rf-legend, .rf-legend span { display: flex; align-items: center; gap: 12px }
.refund-tools { justify-content: space-between; height: 81px; padding: 0 22px; font-size: 18px; color: #52617c }
.refund-tools label { margin: 0 }
.refund-tools select { width: 248px; font-weight: 500; color: #17243b }
.refund-tools button { color: #4c46d6 }
.refund-map { width: 100%; aspect-ratio: 710 / 346; position: relative; container-type: inline-size; margin: auto 0 18px }
.rf-wires { width: 100%; height: 100%; position: absolute; inset: 0; pointer-events: none }
.rf-wires .moving { stroke-dasharray: 7 5; animation: rf-flow 1s linear infinite }
@keyframes rf-flow { to { stroke-dashoffset: -24 } }
@media (prefers-reduced-motion: reduce) { .rf-wires .moving { animation: none } }
.refund-lab .rf-node { position: absolute; justify-content: center; width: 25.352%; height: 14.451%; color: #34415c; font-size: clamp(14px, 2.68cqw, 19px); border-radius: 1.4cqw; padding: 0; gap: 1.5cqw }
.refund-lab .rf-node svg { width: 3.1cqw; height: 3.1cqw }
.refund-lab .rf-node.active, .rf-actions .rf-primary { background: #4c46d6; border-color: #4c46d6; color: white }
.refund-lab .rf-node.active { box-shadow: 0 0 0 4px #e2dfff }
.refund-lab .rf-node.done { background: #effbf7; color: #087862; border-color: #7cc4b2 }
.refund-lab .rf-node.blocked { background: #fff4df; color: #974d15; border-color: #b35e18 }
.refund-lab .rf-node.inspected { outline: 2px solid #908afa; outline-offset: 3px }
.rf-split, .rf-join, .rf-legend, .rf-tip { position: absolute; color: #566582; font-size: clamp(12px, 2.25cqw, 16px) }
.rf-split, .rf-join { left: 28.45% }
.rf-split { top: 17.34% }
.rf-join { top: 45.66% }
.rf-legend { top: 83.53%; left: 3.38%; gap: 3.1cqw }
.rf-legend span { gap: 8px }
.rf-legend span::before { content: ''; width: 10px; height: 10px; border-radius: 3px; background: #4c46d6 }
.rf-legend span.stopped::before { background: #b35e18 }
.rf-legend span:nth-child(2)::before { background: #149681 }
.rf-legend span:last-child::before { background: white; border: 1px solid #94a6c1 }
.rf-tip { top: 92.2%; left: 3.38% }
.rf-trace { padding: 0 3.38% 12px; font-size: clamp(14px, 1.4vw, 17px); overflow-wrap: anywhere }
.rf-trace > div { display: grid; grid-template-columns: 7% 36% 1fr; line-height: 34px; border-bottom: 1px solid #dce4f3 }
.rf-trace > div > span:first-child { color: #687898 }
.rf-trace code { background: none; border: none; color: #4c46d6; font: inherit; font-family: Consolas, monospace; padding: 0 }
.refund-panel { display: flex; flex-direction: column; padding: 29px 30px 26px }
.rf-type { color: #4c46d6; font-size: 17px; font-weight: 600 }
.rf-type.halt { color: #974d15 }
.refund-panel h3 { color: #17243b; font-size: 29px; font-weight: 700; margin: 19px 0 12px; line-height: 1.35 }
.refund-panel p { color: #40516b; font-size: 20px; line-height: 1.7; margin: 0; opacity: 1; min-height: 102px }
.rf-evidence { border-left: 3px solid #726ae6; padding: 0 0 0 15px; margin: 23px 0 0; display: grid; gap: 4px }
.rf-evidence span { font-size: 17px; color: #586986 }
.rf-evidence strong { font-size: 20px; color: #182740; font-weight: 600 }
.rf-actions { flex-wrap:wrap; margin-top: auto; justify-content: flex-end }
@media (max-width: 1148px) {
  .refund-panel { padding: 22px }
  .refund-tools { padding: 0 14px }
  .refund-tools select { width: auto; min-width: 0; max-width: 220px }
  .refund-panel p { min-height: 0; font-size: 18px }
  .rf-actions { padding-top: 16px }
}
@media (max-width: 900px) {
  .refund-lab { grid-template-columns: minmax(0, 1fr); min-height: 0; height: auto }
  .refund-board { border-radius: 16px 16px 0 0; border-right: 0; border-bottom: 1px solid #d7deec }
  .refund-map { max-width: 710px; margin: 0 auto 15px }
  .refund-tools { height: auto; min-height: 62px; padding: 12px; flex-wrap: wrap; gap: 8px }
  .refund-tools label { font-size: 15px; gap: 7px; max-width: 100% }
  .refund-tools select, .refund-tools button { padding: 6px 9px; font-size: 15px }
  .refund-panel h3 { margin: 8px 0; font-size: 24px }
  .rf-evidence { margin-top: 15px }
  .rf-actions:empty { display: none }
  .rf-type, .rf-evidence span { font-size: 15px }
  .rf-evidence strong { font-size: 18px }
}
@media (max-width: 520px) {
  .refund-lab .rf-node { font-size: clamp(11px, 3.35cqw, 15px) }
  .refund-lab .rf-node svg { display: none }
  .refund-lab .rf-node.active { box-shadow: 0 0 0 2px #e2dfff }
  .rf-split, .rf-join, .rf-legend, .rf-tip { font-size: clamp(10px, 2.9cqw, 13px) }
  .rf-split { top: 16.9% }
  .rf-join { top: 45% }
  .rf-legend { gap: 2.5cqw }
  .rf-legend span { gap: 4px }
  .rf-legend span::before { width: 6px; height: 6px; border-radius: 2px }
  .rf-trace > div { grid-template-columns: 30px 1fr; padding: 6px 0; line-height: 1.55 }
  .rf-trace > div > span:last-child { grid-column: 2 }
  .refund-panel { padding: 16px }
  .refund-panel p { font-size: 16px }
  .rf-actions { flex-wrap: wrap }
  .rf-actions button { font-size: 15px; padding: 6px 10px }
}
</style>
