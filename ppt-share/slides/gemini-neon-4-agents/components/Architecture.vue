<script setup>
import { computed, ref } from 'vue'
import { criteria, presets, plan } from '../lib/architecture.mjs'

const props = defineProps({page:Number,step:Number})
defineEmits(['seek'])
const patterns = [
  ['单智能体','少量工具就能完成的小任务','查一件包裹的进度。一个模型根据问题选择查订单或查物流，工具少，调整方便。','工具越来越多时，容易选错操作。','M24 28 80 9M24 28 80 47',[[24,28],[80,9],[80,47]]],
  ['顺序工作流','步骤每次都一样','先取账单，再核对金额，最后导出报告。上一步的输出是下一步的输入，执行顺序可预测。','流程一旦常有例外，固定顺序就缺乏弹性。','M10 28H94',[[10,28],[52,28],[94,28]]],
  ['并行工作流','任务之间没有依赖','同时查订单、支付和历史，等三路结果汇合后再计算可退金额。响应时间主要取决于最慢的一路。','并发消耗更多资源，还要处理超时与结果冲突。','M8 28 52 8 96 28 52 48ZM8 28H96',[[8,28],[52,8],[52,28],[52,48],[96,28]]],
  ['智能体团队','专业职责边界稳定','让物流专员查明包裹去向，账务专员核验退款资格。各自使用独立的上下文和工具。','分工不清或漏传证据，会让交接失败。','M52 9V24M12 46V24H92V46M52 24V46',[[52,9],[12,46],[52,46],[92,46]]],
  ['图工作流','必须控制分支与暂停点','符合条件就等待用户确认，政策例外则转人工。把决策和状态转移写清楚，便于暂停、恢复和审计。','要维护状态、分支和恢复逻辑，工程成本更高。','M9 28H40L70 9H96M40 28 70 47',[[9,28],[40,28],[70,9],[96,9],[70,47]]],
  ['动态图','输入决定有哪些节点','一张工单附带数量不定、类型不同的材料。解析后再确定证据节点和依赖关系。预设的两个分支就能解决时，用普通图即可。','运行前要限制可生成的节点、工具和规模，测试范围更大。','M9 28H39L67 9H96M39 28 67 47H96M39 28H96',[[9,28],[39,28],[67,9],[96,9],[67,47],[96,47],[96,28]]],
]
const example = computed(()=>patterns[props.step])
const choices = ref([...presets[1][1]])
const recommended = computed(()=>plan(choices.value))
</script>

<template>
  <section v-if="page===4" class="sheet split">
    <div class="patterns">
      <button v-for="([name,,,,path,nodes],i) in patterns" :key="i" :aria-pressed="i===step" @click="$emit('seek',i)">
        <svg viewBox="0 0 104 56" width="98" height="53" aria-hidden="true">
          <path :d="path" stroke="currentColor" fill="none" :stroke-dasharray="i===5?'5 3':undefined" stroke-width="2"/>
          <circle v-for="([x,y],n) in nodes" :key="n" :cx="x" :cy="y" :r="n?5:7" :fill="n?'white':'currentColor'" stroke="currentColor" stroke-width="2.5"/>
        </svg>
        {{ name }}
      </button>
    </div>
    <div class="copy" aria-live="polite">
      <span class="kicker">{{ example[0] }}</span>
      <h2>{{ example[1] }}</h2>
      <p>{{ example[2] }}</p>
      <div class="note"><b>代价　</b>{{ example[3] }}</div>
    </div>
  </section>
  <section v-else class="sheet split">
    <div class="questions">
      <div class="presets">
        <button v-for="[name,values] in presets" :key="name" :aria-pressed="values.every((v,i)=>v===choices[i])" @click="choices=[...values]">{{name}}</button>
      </div>
      <label v-for="(question,i) in criteria" :key="i">
        <input type="checkbox" v-model="choices[i]"><span>{{question}}</span>
      </label>
      <p class="note">选择案例或勾选符合的条件，观察建议怎样变化。</p>
    </div>
    <div class="copy plan" aria-live="polite">
      <span class="kicker">架构建议</span>
      <h2>从最简单的可行方案开始</h2>
      <div v-for="[name,detail] in recommended" :key="name" class="advice">
        <b>{{name}}</b>
        <span>{{detail}}</span>
      </div>
      <div class="hint">用通过率、延迟和成本验证收益。只有工作流结构随输入变化时，才考虑动态图。</div>
    </div>
  </section>
</template>

<style scoped>
.patterns,.questions{padding:clamp(18px,3vw,38px);background:#f1f3fb;display:grid;gap:10px}
.patterns{grid-template-columns:repeat(3,1fr)}
.patterns button{display:flex;flex-direction:column;gap:15px;justify-content:center;align-items:center;border:1px solid var(--line);border-radius:10px;font-weight:600;font-size:17px;background:white}
.patterns button svg{color:#7a83aa}
button[aria-pressed=true],.patterns button[aria-pressed=true] svg{background-color:var(--blue);color:#fff;border-color:var(--blue)}
.questions{align-content:center;gap:3px}
.presets{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:13px}
.presets button{padding:6px 12px;border:1px solid var(--line);border-radius:8px;font-size:15px;font-weight:600}
.presets button[aria-pressed=false]{background:#fff}
label{display:flex;align-items:center;cursor:pointer;gap:12px;padding:9px 0;font-size:17px}
input{width:19px;height:19px;flex-shrink:0;margin:0}
.questions p{margin-top:13px}
.plan{gap:13px}
.plan h2{font-size:25px}
.advice{display:grid;grid-template-columns:7em 1fr;line-height:1.7}
.advice b{color:var(--blue)}
.advice span{color:var(--sub)}
@media(max-width:900px){
 .patterns{gap:6px;padding:12px}
 .patterns button{gap:4px;padding:12px 0;font-size:15px}
 .patterns button svg{width:70px;height:43px}
 .advice{grid-template-columns:1fr}.presets button{padding:6px 9px}
 label{font-size:16px}
}
</style>
