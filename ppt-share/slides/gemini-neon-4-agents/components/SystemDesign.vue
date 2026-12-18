<script setup>
import { computed } from 'vue'
import { parts, pad } from '../lib/lessons.js'

const props = defineProps({page:Number, step:Number})
defineEmits(['seek'])
const questions = [
  ['这笔订单还能退多少钱？','确定性工作','函数或服务','实付 128 元，已退 30 元。把金额换成分，由账务服务精确相减。让模型写一句通俗的解释即可。','12 800 分 − 3 000 分 = 9 800 分'],
  ['“钱能回来吗”是要立即退款吗？','有歧义的推理','模型理解，用户澄清','这可能是咨询退款政策，也可能是请求退款。模型可以提出两种解释，请用户选择要办的事。','“你想先查退款条件，还是为这笔订单申请退款？”'],
  ['能不能先退款，再补资格检查？','必经步骤','工作流或图','为写入设置前置条件。流程只有收齐证据、通过资格判断并获得确认，才能到达提交节点。','缺少资格凭证 → 禁止提交'],
  ['材料不完整，要让它反复补吗？','迭代改进','有界循环','用外部检查器列出缺失的字段。每轮只补缺项，满足要求就停止。超过轮数、时间或费用预算，保存进度并转人工。','缺 2 项 → 缺 1 项 → 齐备，停止'],
  ['按一下“提交”，如何避免重复扣账？','有副作用的操作','验证、确认和审计','服务端核验身份和具体金额，向用户展示方案并等待确认。用同一个幂等键重试，保留回执和操作日志。','请求两次 → 同一回执 → 一笔退款'],
]
const active = computed(()=> (props.page===2 ? parts : questions)[props.step])
</script>

<template>
  <section v-if="page===2" class="sheet formula">
    <div class="equation" aria-label="智能体系统 = 模型 + 工具 + 状态 + 控制流 + 防护机制 + 评测">
      <strong>智能体系统</strong><i>=</i>
      <template v-for="([name,en],i) in parts" :key="en">
        <i v-if="i">+</i>
        <button :aria-pressed="step===i" @click="$emit('seek',i)">{{ name }}<small>{{ en }}</small></button>
      </template>
    </div>
    <div class="split detail" aria-live="polite">
      <div class="copy">
        <span class="kicker">{{active[0]}} / {{active[1]}}</span>
        <h2>{{active[2]}}</h2>
        <p>{{active[3]}}</p>
      </div>
      <div class="copy concept">
        <b>核心问题</b>
        <h3>{{active[4]}}</h3>
        <p>{{active[5]}}</p>
      </div>
    </div>
  </section>
  <section v-else class="sheet split">
    <div class="choices scenarios">
      <button v-for="([question],i) in questions" :key="i" :class="{selected:step===i}" :aria-pressed="step===i" @click="$emit('seek',i)">
        <span>{{pad(i+1)}}</span><b>{{question}}</b>
      </button>
    </div>
    <div class="copy" aria-live="polite">
      <span class="kicker">{{ active[1] }}</span>
      <h2>{{ active[2] }}</h2>
      <p>{{ active[3] }}</p>
      <div class="hint">{{ active[4] }}</div>
    </div>
  </section>
</template>

<style scoped>
.formula{display:flex;flex-direction:column}
.equation{display:flex;align-items:center;justify-content:space-between;background:#f0f2fb;padding:27px 3%;font-size:20px;gap:6px}
.equation i{color:#7c85a5;font-style:normal;font-weight:600}
.equation button{background:white;border:1px solid var(--line);border-radius:10px;padding:13px 6px;flex:1;font-weight:650;line-height:1.35}
.equation small{display:block;font-size:14px;font-weight:400;opacity:.85;margin-top:4px}
.equation button[aria-pressed=true]{color:#fff;background:var(--blue);border-color:var(--blue);box-shadow:0 4px 12px #4c46d626}
.detail{flex:1;grid-template-columns:1.25fr 1fr;align-items:center}
.concept{margin:0 9% 0 0;padding:25px;border-left:3px solid #94d5c6;background:#f3fbf9}
.concept h3{color:var(--mint);font-size:20px;font-weight:600;line-height:1.5}
.concept p{font-size:16px;color:var(--sub);line-height:1.75}
@media(max-width:1000px){
 .equation{font-size:17px}.equation small{font-size:12px}
}
@media(max-width:900px){
 .equation{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:8px;padding:15px}
 .equation strong{grid-column:1/-1;text-align:center}
 .equation i:first-of-type,.equation i:nth-of-type(4){grid-column:1/-1;text-align:center;line-height:15px}
 .equation button{padding:10px 1px}
 .detail,.scenarios{grid-template-columns:1fr}
 .concept{margin:0 20px 20px;padding:16px}
}

</style>
