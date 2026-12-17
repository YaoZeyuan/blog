<script setup>
import { computed } from 'vue'

const props = defineProps({ page: Number, step: Number })
const emit = defineEmits(['seek'])

const routes = [
  {
    name: '简单回复', cue: '答案固定', icon: 'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
    example: '“在哪里查看退款进度？”',
    why: '用户只问入口。路由器识别到帮助菜单里的固定问题，直接返回已审核的操作说明，无需读取订单。',
    result: '打开「我的订单」，选择这笔订单，再查看「退款进度」。',
  },
  {
    name: '单智能体循环', cue: '按需找证据', icon: 'M20 9A8.4 8.4 0 0 0 5 7L3 10m0-6v6h6M4 15a8.4 8.4 0 0 0 15 2l2-3m0 6v-6h-6',
    example: '“包裹好几天没动，怎么了？”',
    why: '允许智能体在只读工具中选择。先查物流，再根据返回内容决定是否查网点公告。找到证据就停止，达到查询上限仍无结果则转人工。',
    result: '物流记录停在中转站。网点公告显示，暴雨导致派送延迟。',
  },
  {
    name: '顺序工作流', cue: '步骤固定', icon: 'M2 9h5v6H2zM17 9h5v6h-5zM7 12h10m-6-3 3 3-3 3',
    example: '“帮我整理这笔订单的物流时间线。”',
    why: '固定执行三个步骤。先读取物流记录，再按时间排序，最后生成摘要。每一步都依赖上一步的结果，查询失败就暂停。',
    result: '周一已揽收，周二抵达中转站。尚未收到下一条扫描记录。',
  },
  {
    name: '图工作流', cue: '分支与审批', icon: 'M2 9h6v6H2zM16 2h6v6h-6zM16 16h6v6h-6zM8 12h4V5h4M12 12v7h4',
    example: '“包裹丢了，能帮我退款吗？”',
    why: '先并行查订单、支付和历史，再汇合判断资格。遇到政策例外就转人工。',
    result: '节点按依赖关系连接，顺序因任务而异。退款写入前必须取得用户确认并复核授权。',
  },
]
const graphNodes = ['数据检索', 'Gemini Neon 4 推理', '确定性策略', '工具 / 操作', '独立审查', '人工审批']
const layers = [
  {
    name: '学习', purpose: '提供当前上下文', icon: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    question: '模型此刻需要知道什么？',
    body: '这里的“学习”指在运行时提供上下文。只给模型与当前订单有关的事实、适用规则和任务进度，避免无关信息干扰判断。',
    label: '当前任务快照', evidence: [['订单', 'ORD-123 · 物流确认丢失'], ['支付', '实付 128 元，此前未退'], ['进度', '已生成退款预览，等待用户确认']],
    lesson: '模型可以解释拟退金额，此时还不能告诉用户退款已受理。',
  },
  {
    name: '防护', purpose: '用代码约束操作', icon: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6',
    question: '谁能真正提交退款？',
    body: '模型提出工具调用，服务端逐项验证参数、权限和资格凭证。即使金额和订单号都正确，只要用户还没确认，系统就应拦截写入。',
    label: '写入前检查', evidence: [['工具', 'create_refund · 申请 128 元'], ['权限', '订单归属和退款资格已核验'], ['确认', '尚未收到，拒绝执行']],
    lesson: '收到针对这笔退款的明确确认后，服务端再次校验，才可提交。',
  },
  {
    name: '审查', purpose: '独立核对结论', icon: 'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-2 5 7 7M7 10l2 2 4-4',
    question: '可以向用户说“已到账”吗？',
    body: '假设用户已确认，工具返回受理回执。审查者使用独立上下文，对照需求和工具证据检查回复。关键操作仍由人保留最终审批权。',
    label: '核对回复', evidence: [['回执', 'RF-123 · 128 元退款已受理'], ['草稿', '“128 元已到账。”'], ['修正', '“退款已受理，回执号 RF-123。”']],
    lesson: '要说“已到账”，还需要支付渠道的到账记录。',
  },
  {
    name: '评分', purpose: '评测整条执行路径', icon: 'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
    question: '回复正确，就能给满分吗？',
    body: '对照运行轨迹核验工具、参数、调用顺序和交接。再检查业务系统里的实际结果。即使回复完全正确，重复写入也要判失败。',
    label: '本次模拟评测', evidence: [['执行顺序', '先确认，后提交'], ['实际结果', '128 元 · 仅一次有效写入'], ['回复依据', 'RF-123 · 与受理状态一致']],
    lesson: '这次通过后，还需重复运行，比较成本、延迟和更换模型后的表现。',
  },
]
const route = computed(() => routes[props.step])
const layer = computed(() => layers[props.step])
// The router is over lane 4. The shared output checks are under lane 1.
const centers = [100, 300, 500, 700]
function wire(from, to) {
  if (from === to) return 'M' + from + ' 0V60'
  return 'M' + from + ' 0V20q0 10 -10 10H' + (to + 10) + 'q-10 0 -10 10V60'
}
</script>

<template>
  <section v-if="page === 6" class="sheet production">
    <div class="diagram" aria-label="请求从接入到回复的四条可选路线">
      <div class="flow entry">
        <span>用户 / 事件</span>
        <span>输入验证<br>身份认证与授权</span>
        <span>确定性路由器</span>
      </div>
      <svg viewBox="0 0 800 60" preserveAspectRatio="none" class="links" aria-hidden="true">
        <path v-for="x in centers" :key="x" :d="wire(700,x)" />
        <path class="chosen" :d="wire(700,centers[step])"/>
        <path v-for="(x,i) in centers" :key="'head'+i" :class="{chosen:i===step}" :d="'M'+(x-6)+' 50l6 8 6-8'" />
      </svg>
      <div class="lanes" role="group" aria-label="选择路线查看案例">
        <button v-for="(r,i) in routes" :key="r.name" type="button" :aria-pressed="i===step" @click="emit('seek',i)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="r.icon"/></svg>
          <b>{{ r.name }}</b>
          <small>{{ r.cue }}</small>
        </button>
      </div>
      <svg viewBox="0 0 800 60" preserveAspectRatio="none" class="links" aria-hidden="true">
        <path v-for="x in centers" :key="x" :d="wire(x,100)"/>
        <path class="chosen" :d="wire(centers[step],100)+'M94 50l6 8 6-8'"/>
      </svg>
      <div class="flow exit">
        <span>输出验证</span>
        <span>审计日志</span>
        <span>回复</span>
      </div>
      <p class="note">点击任一路线看案例。所有路线都要经过相同的接入和输出检查。</p>
    </div>
    <div class="example" aria-live="polite">
      <p class="kicker">路线 0{{ step+1 }}　{{ route.name }}</p>
      <h2>{{ route.example }}</h2>
      <p>{{ route.why }}</p>
      <ul v-if="step===3" class="nodes" aria-label="图工作流可选节点">
        <li v-for="node in graphNodes" :key="node">{{ node }}</li>
      </ul>
      <div class="takeaway">
        <b v-if="step!==3">模拟回复</b>
        {{ route.result }}
      </div>
    </div>
  </section>

  <section v-else class="sheet protection">
    <div class="levels" role="group" aria-label="选择退款系统的一个层次">
      <button v-for="(l,i) in layers" :key="l.name" type="button" :aria-pressed="i===step" @click="emit('seek',i)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="l.icon"/></svg>
        <b>{{ l.name }}</b>
        <span>{{ l.purpose }}</span>
      </button>
    </div>
    <div class="case" aria-live="polite">
      <p class="kicker">模拟退款　/　第 {{ step + 1 }} 层</p>
      <h2>{{ layer.question }}</h2>
      <p>{{ layer.body }}</p>
      <div class="record">
        <h3>{{ layer.label }}</h3>
        <dl>
          <div v-for="[key,value] in layer.evidence" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </div>
      <p class="hint">{{ layer.lesson }}</p>
    </div>
  </section>
</template>

<style scoped>
.production,.protection{display:grid;min-height:446px}
.production{grid-template-columns:59% 41%}
.protection{grid-template-columns:38% 62%}
.diagram,.example,.case,.levels{min-width:0;display:flex;flex-direction:column;justify-content:center}
.diagram{padding:24px clamp(19px,2vw,28px);container-type:inline-size}
.flow,.lanes{display:grid;grid-template-columns:25% 35% 25%;justify-content:space-between}
.flow span{position:relative;display:grid;place-items:center;text-align:center;padding:10px 2px;border:1px solid #cfcdfa;border-radius:9px;color:#39349e;background:#f4f3ff;font-weight:600;line-height:1.45;font-size:clamp(14px,2.8cqw,17px)}
.flow span+span::before{content:'→';position:absolute;left:-43%;width:43%;text-align:center;top:50%;transform:translateY(-50%);color:#776fec;font-weight:400;font-size:clamp(16px,4.5cqw,26px)}
.flow span:nth-child(2)::before{left:-21.43%;width:21.43%}
.flow span:nth-child(3)::before{left:-30%;width:30%}
.exit span{background:#ecf9f5;color:var(--mint);border-color:#a5d8c9}
.exit span+span::before{color:#319682}
.links{width:100%;height:clamp(40px,8.5cqw,55px);stroke:#cdd4e6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.links path{vector-effect:non-scaling-stroke;stroke-width:1.6}
.links .chosen{stroke:var(--blue);stroke-width:2.3}
.lanes{grid-template-columns:repeat(4,minmax(0,1fr))}
.lanes button,.levels button{border-radius:11px;border:1px solid var(--line);transition:background-color .15s,color .15s,border-color .15s}
.lanes button{display:grid;place-items:center;align-content:center;gap:4px;min-height:116px;margin-inline:4%;font-size:clamp(14px,2.8cqw,17px);line-height:1.4}
.lanes small{color:var(--sub);font-size:clamp(13px,2.35cqw,15px)}
button svg{width:28px;height:28px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
.lanes svg{margin-bottom:5px}
.lanes button:hover,.levels button:hover{border-color:var(--blue)}
.lanes button[aria-pressed=true],.lanes button[aria-pressed=true]:hover{background:var(--blue);border-color:var(--blue);color:white;box-shadow:0 5px 12px #3a36ba21}
.lanes [aria-pressed=true] small{color:#ecebff}
.diagram .note{margin-top:22px;font-size:14px;text-align:center}
.example,.levels{background:#f1f3fb}
.example,.case{padding:24px clamp(24px,2.7vw,38px);font-size:clamp(17px,1.45vw,19px);line-height:1.75;color:#394a65}
h2{font-size:clamp(23px,2vw,29px);line-height:1.47;color:var(--ink);margin:9px 0 12px}
.example h2{text-indent:-.46em}
.takeaway{color:var(--mint);padding-top:13px;margin-top:18px;border-top:1px solid #d1d9e9;font-size:17px}
.takeaway b{display:block;font-size:15px;margin-bottom:4px}
.nodes{margin:14px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:.9fr 1.3fr;gap:6px 10px;font-size:15px}
.nodes li{display:flex;gap:9px;align-items:center}
.nodes li::before{content:'';width:7px;height:7px;flex-shrink:0;background:#7973e0;border-radius:2px}
.levels{gap:9px;padding:28px}
.levels button{display:flex;align-items:center;gap:clamp(13px,1.6vw,21px);padding:17px 19px;text-align:left;border-color:transparent;font-size:17px}
.levels button[aria-pressed=true]{color:var(--blue);background:white;border-color:#d6d5f6;box-shadow:0 4px 11px #23375e0a}
.levels button b{font-size:21px;white-space:nowrap}
.levels button span{color:var(--sub)}
.record{padding:12px 20px 13px;border-left:3px solid #8c89f0;background:var(--base);margin:17px 0 13px}
.record h3{font-size:15px;color:var(--blue);margin-bottom:4px}
.record dl,.record dd{margin:0}
.record dl div{display:grid;grid-template-columns:90px 1fr;font-size:16px;line-height:1.9}
.record dt{color:var(--sub)}
.record dd{color:var(--ink);font-weight:550}
@media(max-width:1060px){
  .production{grid-template-columns:58% 42%}
  .levels{padding:20px}
  .levels button{padding-inline:10px;font-size:16px}
  .levels button b{font-size:19px}
  .example,.case{padding:22px}
  .nodes{font-size:14px}
}
@media(max-width:900px){
  .production,.protection{grid-template-columns:minmax(0,1fr);min-height:0}
  .diagram{padding:21px 22px}
  .levels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:14px}
  .levels button{justify-content:center;padding:10px 4px}
}
@media(max-width:600px){
  .diagram{padding:18px 9px}
  .diagram .note{margin:16px 6px 0;font-size:13px}
  .flow span{font-size:clamp(12px,3.5cqw,14px)}
  .links{height:33px}
  .lanes button{min-height:94px;gap:2px;font-size:clamp(12px,3.3cqw,14px);margin-inline:2%}
  .lanes small{font-size:clamp(11px,3cqw,13px)}
  button svg{width:23px;height:23px}
  .levels button{display:grid;grid-template-columns:auto auto;gap:3px 10px}
  .levels button b{font-size:17px}
  .levels button span{grid-column:1/-1;font-size:14px}
  .example,.case{padding:20px 17px}
  .record{padding:12px}
  .record dl div{font-size:15px;grid-template-columns:72px 1fr}
  .hint,.takeaway{font-size:16px}
}
@media(max-width:390px){
  .lanes small{display:none}
  .lanes button{min-height:83px}
  .lanes button b{max-width:4em;min-height:2.8em;display:grid;align-items:center}
  .nodes{font-size:13px}
}
</style>
