<script setup>
import { computed, ref, watch } from 'vue'
import { base, afterSGD, evaluate, signed } from '../lib/training.mjs'
import NetworkFrame from './NetworkFrame.vue'

import { useLessonControls } from '../lib/controls.js'

const props = defineProps({page:Number,step:Number})
const w = ref(0)
watch(() => props.step, s => { w.value = s===1 ? 0.01 : 0 }, {immediate:true})
const share = useLessonControls(props, v => {
  if (props.page===10 && Number.isFinite(v) && Math.abs(v)<=0.30) w.value = v
})
function probe(v) { w.value=v; share(v) }
const now = computed(() => evaluate(w.value))
const lookup = ['中国的首都是北京','中国的首都是北京，北方']
const code = ['loss = (loss_comma + loss_word) / 2','loss.backward()','optimizer.step()']
const measures = computed(() => [
  ...base.rows.map((r,i)=>[r.target+'的损失',r.loss,afterSGD.rows[i].loss]),
  ['平均损失',base.loss,afterSGD.loss],
])
const secants = computed(() => now.value.rows.map((v,i) => (v.loss - base.rows[i].loss)/w.value))
const meanDelta = computed(() => now.value.loss-base.loss)
const pct = v => (100*v).toFixed(2)+'%'
const loss = v => v.toFixed(3)
</script>

<template>
  <NetworkFrame :page="page" :step="step" v-if="page===9 && step<2" :index="step"/>
  <div v-else-if="page===9" class="stage">
    <p class="sub">回到学生模型。这次只算下面两个位置，每个位置占一半。</p>
    <div class="fill">
      <table class="values">
        <thead><tr><th>能看到的前缀</th><th>原文目标</th><th>学生给目标的概率</th><th>损失</th></tr></thead>
        <tbody><tr v-for="(r,i) in base.rows" :key="i">
          <td>{{lookup[i]}}</td><td class="sky">{{r.target}}</td>
          <td>{{step>=3 ? Math.round(r.p*100)+'%' : '？'}}</td><td>{{step>=3 ? loss(r.loss) : '？'}}</td>
        </tr>
        <tr v-if="step===4" class="total reveal"><td>平均损失</td><td colspan="2">({{loss(base.rows[0].loss)}} + {{loss(base.rows[1].loss)}}) ÷ 2</td><td>{{loss(base.loss)}}</td></tr>
        </tbody>
      </table>
    </div>
    <p class="caption">{{['先看目标。学生模型会给这两个 token 多大概率？','这次训练要用一个数来衡量两个位置的预测，该怎么算？','「最大的」损失更大。两个位置共用一个权重 w，就该听它的吗？'][step-2]}}</p>
  </div>
  <div v-else-if="page===10 && step<2" class="stage">
    <div class="dial" @click.stop>
      <label for="weight">共享权重　<b class="gold">w = {{ w.toFixed(2) }}</b></label>
      <span class="tiny muted">−0.30</span>
      <input id="weight" aria-label="共享权重 w" :value="w" @input="probe(Number($event.target.value))" type="range" min="-0.3" max="0.3" step="0.01" @change="$event.target.blur()">
      <span class="tiny muted">0.30</span>
      <button @click="probe(0.01)">试拨到 0.01</button><button @click="probe(0)">复位</button>
    </div>
    <div class="fill">
      <table class="values">
        <thead><tr><th>训练目标</th><th>目标概率</th><th>w = 0 时的损失</th><th>当前损失</th><th>损失变化</th></tr></thead>
        <tbody>
          <tr v-for="(r,i) in now.rows" :key="i">
            <td>{{r.target}}</td><td>{{pct(r.p)}}</td><td class="muted">{{loss(base.rows[i].loss)}}</td><td>{{loss(r.loss)}}</td>
            <td :class="!w?'muted':r.loss<base.rows[i].loss?'green':'coral'">{{signed(r.loss-base.rows[i].loss,4)}}</td>
          </tr>
          <tr class="total"><td>两处平均</td><td/><td>{{loss(base.loss)}}</td><td>{{loss(now.loss)}}</td><td>{{signed(meanDelta,4)}}</td></tr>
        </tbody>
      </table>
    </div>
    <p v-if="w===0" class="caption">试着把 w 调大一点。两个位置的损失都会下降吗？</p>
    <p v-else-if="Math.abs(w)<=0.02" class="caption">损失变化除以权重变化，两处的斜率约为 <b class="gold">{{signed(secants[0],2)}}</b> 和 <b class="gold">{{signed(secants[1],2)}}</b>。它们想往相反方向改。</p>
    <p v-else class="caption">和起点相比，平均损失<b class="gold">{{meanDelta<0?'降低':'升高'}}</b>了 {{Math.abs(meanDelta).toFixed(4)}}。一步迈得太大，即使方向对了也可能变差。</p>
  </div>
  <NetworkFrame :page="page" :step="step" v-else-if="page===10 && step===2" :index="2"/>
  <div v-else-if="page===10" class="stage">
    <p class="sub">{{step===3 ? '回到 w = 0。两段上下文不同，目标分数里一处加 3w，一处减 w。' : '沿一条路径，把权重对分数的影响和分数对损失的影响相乘。这就是链式法则。'}}</p>
    <div class="fill">
      <div class="branches">
        <div v-if="step===4" class="result reveal"><div>平均梯度</div><b class="gold">{{signed(base.gradient,1)}}</b></div>
        <div v-else class="result"><div>共享权重</div><b>w = 0</b></div>
        <svg viewBox="0 0 113 214" aria-hidden="true">
          <path d="M113 44 H60 V170 H113 M60 107 H9 M20 97 L8 107 L20 117" stroke="currentColor" stroke-width="3" fill="none"/>
        </svg>
        <div class="paths">
          <div v-for="(row,i) in base.rows" :key="i" :class="i?'coral':'sky'">
            <strong>{{signed(row.gradient,1)}}</strong>
            <span>{{i?'(−1) × (−0.4)':'3 × (−0.2)'}}</span>
            <span>{{row.target}}</span>
            <span>{{i?'希望 w 减小':'希望 w 增大'}}</span>
          </div>
        </div>
      </div>
      <p v-if="step===3" class="sub">以逗号为例，w 对分数的影响是 3，分数对损失的影响是 −0.2。相乘得到 −0.6。</p>
      <p class="sub" v-else>两处损失各占一半，导数也各占一半。<b class="gold">（−0.6 + 0.4）÷ 2 = −0.1</b></p>
    </div>
    <p class="caption">{{step===3 ? '第二处的损失更大，第一处对 w 的变化却更敏感。汇总后，w 该往哪边调？':'把各参数的偏导数放在一起，就是梯度。这里应增大 w，但它现在仍为 0。'}}</p>
  </div>
  <NetworkFrame :page="page" :step="step" v-else-if="page===11 && step===3" :index="3"/>
  <div v-else-if="step<3" class="stage">
    <p class="sub">从清空梯度开始。这里用普通梯度下降（SGD），学习率设为 1。</p>
    <div class="fill">
      <div v-for="(line,i) in code" :key="line" class="runline" :class="{current:i===step}">
        <span class="snippet">{{line}}</span><b>{{i>step?'': ['平均损失为 0.367','梯度为 −0.1，w 仍为 0','w = 0 − 1 × (−0.1) = 0.1'][i]}}</b>
      </div>
    </div>
    <p class="caption">{{['只读日志里的 0.367，无法知道哪个权重该往哪边改。','反向传播沿着计算图求出梯度。现在轮到优化器了。','优化器已经写入新权重。猜一猜，哪一个位置的损失会升高？'][step]}}</p>
  </div>
  <div v-else class="stage">
    <p class="sub">用更新后的权重再算一次前向传播，两处预测出现了不同的变化。</p>
    <div class="fill">
      <table class="values">
        <thead><tr><th>观察项</th><th>更新前　w = 0</th><th>更新后　w = 0.1</th><th>损失变化</th></tr></thead>
        <tbody>
          <tr v-for="([name,a,b],i) in measures" :key="name" :class="{total:i===2}">
            <td>{{name}}</td><td>{{loss(a)}}</td><td>{{loss(b)}}</td><td :class="b<a?'green':'coral'">{{b<a?'降低':'升高'}} {{Math.abs(b-a).toFixed(3)}}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="caption">这一步降低了<b class="gold">两处的平均损失</b>。换成没练过的问题，效果还要另测。</p>
  </div>
</template>

<style scoped>
.dial {display:flex;align-items:center;gap:16px;margin-top:8px}
.dial label {width:301px;font-size:26px}
.dial input {flex:1;min-width:150px}
.branches {display:grid;grid-template-columns:177px 113px 1fr;align-items:center}
.branches svg {color:var(--muted);width:100%}
.result {text-align:center}
.result div {color:var(--muted);font-size:23px}
.result b {font-size:42px}
.paths {display:grid;gap:38px}
.paths div {display:grid;grid-template-columns:157px 266px 147px 1fr;align-items:center;text-align:center;height:88px;font-size:28px}
.paths strong {font-size:43px}
.paths div span:nth-child(2) {color:var(--paper)}
.runline {display:flex;justify-content:space-between;align-items:center;height:86px;border-bottom:1px solid var(--line)}
.runline b {font-size:25px}
.runline.current span,.runline.current b {color:var(--gold)}
.runline.current span {font-weight:bold}
</style>
