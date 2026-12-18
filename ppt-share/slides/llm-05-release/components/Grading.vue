<script setup>
import {computed, ref, watch} from 'vue'
import {grades} from '../lib/experiment.mjs'
import {useRoom} from '../lib/room.js'
import LossTrend from './LossTrend.vue'
const props=defineProps({page:Number,step:Number})
const moved=ref(false)
const hovering=ref(false)
const grouped=computed(()=>props.step>0 || moved.value)
const {relay}=useRoom(props,v=>{moved.value=v===true})
function group(flag) {
  hovering.value=false
  moved.value=flag
  relay(flag)
}
watch(()=>props.step,()=>{moved.value=false;hovering.value=false})
function startMove(e) {
  e.dataTransfer.setData('text/plain','fr-long')
  e.dataTransfer.effectAllowed='move'
}
function drop(e) {
  hovering.value=false
  if(e.dataTransfer.getData('text/plain')==='fr-long') group(true)
}
</script>

<template>
  <div v-if="page===1" class="stage">
    <template v-if="step<=1">
      <p class="sub">第四讲留下的两道题　<strong>法国的首都是哪里？</strong></p>
      <div class="fill">
        <div v-for="(instruction,i) in ['只答城市名。','请用一句完整的话回答。']" :key="i" class="paris muted-line">
          <span>{{instruction}}</span><strong class="gold">巴黎</strong>
          <span v-if="step===1" :class="['reveal',i?'coral':'green']">{{i?'事实对，格式错':'两项都对'}}</span>
        </div>
      </div>
      <p class="caption">{{step===0?'两个回答完全相同。你会给它们打一样的分吗？':'用户要的是一句完整的话。只检查城市名是否正确，就会漏掉这次失败。'}}</p>
    </template>
    <template v-else-if="step===2">
      <p class="sub">先在开发样例上试一次，看看改提示词能不能解决问题。</p>
      <div class="fill">
        <h2>原来的要求　<span class="muted">请用完整句子回答。</span></h2>
        <h2 class="expanded">改过的要求　<span class="gold">用一句话同时说出国家和首都。</span></h2>
        <p class="sub">如果只是资料过时，先检查服务拿到的材料。</p>
      </div>
      <p class="caption">假设格式错误仍反复出现。用改过提示词的原模型做对照，再看微调值不值得。</p>
    </template>
    <template v-else>
      <div class="fill"><div class="trend-row">
        <LossTrend/>
        <div><p class="sub">四个版本</p><div class="number gold">1.10 到 0.25</div>
          <p>训练损失一路下降。<br>新题答得怎么样？</p></div>
      </div></div>
      <p class="caption">先把验证结果盖住。假如今天由你决定上线哪个版本，你会看哪些指标？</p>
    </template>
  </div>
  <div v-else-if="page===2" class="stage">
    <p class="sub">法国的首都是哪里？　<strong>只给出城市名。</strong></p>
    <div class="fill">
      <table class="values scoring">
        <thead><tr><th>模型回答</th><th>事实正确</th><th>格式符合</th><th>同时通过</th></tr></thead>
        <tbody>
          <tr v-for="g in grades" :key="g.name">
            <td>{{g.name}}</td>
            <td v-for="(yes,i) in [g.fact,g.form,g.fact && g.form]" :key="i" :class="step<i?'muted':yes?'green':'coral'">
              <b v-if="step>=i" class="reveal">{{yes?'是':'否'}}</b><span v-else>？</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="step<2" class="caption">{{step===0?'第一遍只查事实。哪两条说对了首都？':'第二遍只查格式。“里昂”符合城市名格式，却答错了事实。'}}</p>
    <p v-else class="caption"><b class="gold">选型规则</b>　同一套题上，事实答对数至少要和原模型持平，再选两项同时通过最多的版本。</p>
  </div>
  <div v-else class="stage">
    <div v-if="step<2" class="kicker">
      <p class="sub">要测的是模型能否把格式要求用到<b class="gold">本轮微调没练过的国家</b>。</p>
      <button v-if="step===0" @click.stop="group(!moved)">{{moved?'恢复错误划分':'按国家分组'}}</button>
    </div>
    <p v-else class="sub">每个国家的两种问法留在同一组。先定好分组，再开始微调。</p>
    <div class="fill" v-if="step<2">
      <div class="division">
        <div class="subset" :class="{hovering}" @dragover.prevent="hovering=true" @dragleave="hovering=false" @drop.prevent.stop="drop">
          <h3>训练集</h3><span class="hint">用来更新权重</span>
          <p class="sky">法国　只答城市名</p>
          <p v-if="grouped" class="sky reveal">法国　用完整句子</p>
          <p v-else class="target">把法国的另一题拖到这里</p>
        </div>
        <div class="subset">
          <h3>验证集</h3><span class="hint">用来挑选版本</span>
          <button v-if="!grouped" class="wrong" draggable="true" @dragstart="startMove" @dragend="hovering=false" @click.stop="group(true)">法国　用完整句子</button>
          <p v-else class="green reveal">日本　两种问法</p>
          <p v-if="!grouped" class="coral hint">同一个国家跨了两组</p>
        </div>
        <div class="subset"><h3>独立测试集</h3><span class="hint">最后检查选好的版本</span><p class="muted">暂时封存</p></div>
      </div>
    </div>
    <div class="fill" v-else>
      <div class="paired">
        <div><p class="sub">验证集</p><div class="number gold">50 × 2 = 100 题</div>
          <p class="hint">50 个国家，每国一道简答题和一道完整句题。</p></div>
        <div><h2>所有版本用同一把尺子</h2><p class="sub" style="margin-top:16px">固定问题、提示模板、解码设置和评分规则。另留一组旧地理题检查能力退步。</p></div>
      </div>
    </div>
    <p class="caption">{{step===2?'训练、验证、独立测试的国家互不重叠。基础模型在预训练时可能见过这些知识。':grouped?'法国的两题都留在训练侧，验证集换用其他国家。测试集要等选好版本再打开。':'题面虽然变了，模型已经练过法国。怎样分组才能检验它在新国家上的表现？'}}</p>
  </div>
</template>

<style scoped>
.paris {display:grid;grid-template-columns:50% 25% 25%;height:133px;align-items:center;font-size:32px}
.paris strong {font-size:66px;letter-spacing:5px}
.paris span:last-child {text-align:right;font-size:27px}
.expanded {margin:30px 0 40px}
.trend-row {display:grid;grid-template-columns:680px 1fr;gap:68px;align-items:center}
.trend-row .number {margin:8px 0 18px;font-size:51px}
.scoring {table-layout:fixed}
.scoring th:first-child {width:42%}
.division {display:grid;grid-template-columns:1.2fr 1.1fr 1fr;gap:45px}
.subset {border-top:2px solid var(--line);min-height:213px;padding-top:13px}
.subset h3 {margin-bottom:3px;font-size:29px}
.subset p,.subset button {margin-top:15px;font-size:24px}
.subset .target {border:1px dashed #698297;padding:9px 12px;color:var(--muted);font-size:20px}
.subset.hovering {background:#193545}
.subset .wrong {display:block;color:var(--coral);cursor:grab;border:1px dashed currentColor}
</style>
