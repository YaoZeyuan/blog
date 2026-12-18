<script setup>
import { ref, computed, watch } from 'vue'
import { A, B, C, D, baseline, request, retrieval, ms, pct } from '../lib/timing.mjs'
import { useRoom, useLive } from '../lib/clock'
import TimeChart from './TimeChart.vue'
const props = defineProps({ page:Number, step:Number })
const live=useLive()
const count=ref(C.count)
watch([live,()=>props.step],()=>{count.value=C.count})
const trial = computed(()=>request('C',{count:count.value}))
const relay = useRoom(props,live,n=>{if(n>=A.count && n<=C.count) count.value=n})
function change(n) {
  count.value=n
  relay(n)
}
// The same row order is used for the aligned timelines and the table.
const columns = [
  ['输入 token','input',2], ['输出 token','count',1], ['排队','queue',3],
  ['Prefill','prefill',4], ['TTFT','ttft',1], ['首个到末个','span',1], ['总耗时','end',0],
]
const shade = (r,key) => {
  if(r.id==='B' && ['prefill','input'].includes(key)) return 'sky'
  if(r.id==='D' && key==='queue') return 'coral'
  if(r.id==='C' && ['count','span'].includes(key)) return 'green'
  return ''
}
const logs = [
  ['客户端', '发出 0　首个 400　末个 500', '首个 token 到得晚'],
  ['服务端', '入队 0　调度 10　首个就绪 380', '等了 10，计算用时 370'],
  ['工作量', '输入 4,096　复用 0　输出 5', '长材料需要完整处理'],
  ['逐步记录', '解码每步 20　发送间隔 25　接收间隔 25', '单看执行时间还差 5 ms'],
]
const cases = [
  '先看总耗时。B、C、D 比 A 多出的 300 ms 都花在同一段吗？',
  'B 和 D 的首个 token 都晚到 300 ms。C 多花的时间落在输出阶段。',
  'B 要读的材料更长。可 D 和 A 的输入一样长，为什么也要等？',
  'D 多排了 300 ms 的队。给它删材料，能消掉这段等待吗？',
  '相对 A，B 多花 300 ms 处理提示词，D 多排队 300 ms。',
]
</script>
<template>
  <div v-if="page===8" class="stage grid-case">
    <div class="keyline">
      <span><i class="seg-other"/>其他共 20</span><span><i class="seg-wait"/>排队</span>
      <span><i class="seg-prompt"/>Prefill 含首次选词</span>
      <span><i class="seg-stream"/>首个到末个</span>
      <span class="hint" style="margin-left:auto">时间单位为毫秒</span>
    </div>
    <div v-if="step===4" class="overview-chart"><TimeChart compact :rows="baseline"/></div>
    <div class="fill">
      <table class="values compact case-table">
        <thead><tr><th>请求</th><th v-for="[h] in columns" :key="h">{{h}}</th></tr></thead>
        <tbody><tr v-for="(r,i) in baseline" :key="r.id">
          <td><b>{{r.id}}</b> <span class="tiny muted">{{i===0?'对照':step===4?['','长材料','长回答','排队久'][i]:''}}</span></td>
          <td v-for="[,key,at] in columns" :key="key">
            <b v-if="step>=at" :class="shade(r,key)">{{ms(r[key])}}</b>
            <span v-else class="muted">·</span>
          </td>
        </tr></tbody>
      </table>
    </div>
    <p class="caption">{{cases[step]}}</p>
  </div>

  <div v-else-if="page===9" class="stage">
    <div v-if="step<2" class="kicker">
      <p class="sub">A 和 C 都在第 100 毫秒开始回答。每条白线代表收到一个 token。</p>
    </div>
    <div v-else class="kicker">
      <div class="control-line">
        <span>C 的输出长度</span>
        <input type="range" aria-label="输出长度" :min="A.count" :max="C.count" :value="count" @input="change(Number($event.target.value))" @click.stop>
        <b class="green">{{count}} 个</b>
        <button @click.stop="change(A.count)">缩到 5 个</button>
        <button @click.stop="change(C.count)">恢复 17 个</button>
      </div>
      <span class="hint">每段间隔固定为 25 ms</span>
    </div>
    <div class="fill">
      <TimeChart :rows="[A,trial]" marks mode="first"/>
      <div class="comparison">
        <p v-if="step" class="reveal">A　{{A.count}} 个 token，{{A.gaps.length}} 段间隔</p>
        <p v-if="step" class="reveal">C　{{count}} 个 token，{{trial.gaps.length}} 段间隔</p>
        <p v-if="step" class="green">4 × 25 = 100 ms</p>
        <p v-if="step" class="green">{{trial.gaps.length}} × 25 = {{trial.span}} ms</p>
      </div>
    </div>
    <p class="caption" v-if="step===0">首个到末个，A 用了 100 ms，C 用了 400 ms。你从白线之间看到了什么？</p>
    <p class="caption" v-else-if="step===1">C 换了一条等长的提示，要求“附上理由”。它多生成了 12 个 token。</p>
    <p class="caption" v-else>C 比 A 多用 <b class="gold">{{trial.span-A.span}} ms</b>。缩短回答后，还要复查事实是否正确、理由是否完整。</p>
  </div>

  <div v-else class="stage">
    <template v-if="step<5">
      <div class="kicker">
        <h2><span class="sky">请求 B</span>　总耗时 {{B.end}} ms</h2>
        <span class="hint">按请求 ID 关联记录，两端各自计时</span>
      </div>
      <div class="fill">
        <div v-if="step===0" class="emphasis">B 在排队，还是在读材料？</div>
        <div v-for="([where,log,why],i) in logs.slice(0,step)" :key="i" class="log muted-line reveal">
          <b class="sky">{{where}}</b><span>{{log}}</span><span class="gold">{{why}}</span>
        </div>
      </div>
      <p class="caption">{{['总耗时回答不了这个问题。第一组日志该向谁要？','客户端从发出请求开始计时。前 400 ms 里，服务器在做什么？','服务端从入队开始计时。处理提示词用了 370 ms，实际算了多少输入？','客户端每 25 ms 收到一个 token，模型每步也都执行了 25 ms 吗？','要解释剩下的 5 ms，还得查调度和发送记录。两端的时间戳不能直接相减。'][step]}}</p>
    </template>
    <template v-else>
      <p class="sub">在模型请求 B 之前，先花 <b class="gold">{{retrieval}} ms</b> 检索和排序。查到的材料已计入 4,096 个输入 token。</p>
      <div class="fill">
        <div class="rag">
          <div class="event-label" style="left:0">用户提交</div>
          <div class="event-label under" :style="{left:pct(retrieval,retrieval+B.end)}">调用模型</div>
          <div class="event-label" :style="{left:pct(retrieval+B.ttft,retrieval+B.end),transform:'translateX(-50%)'}">首个 token</div>
          <div class="event-label" style="right:0">末个 token</div>
          <div class="find" :style="{width:pct(retrieval,retrieval+B.end)}">检索 80</div>
          <div class="seg-first" :style="{width:pct(B.ttft,retrieval+B.end)}">模型接口 TTFT　400</div>
          <div class="seg-stream" :style="{width:pct(B.span,retrieval+B.end)}">输出 100</div>
        </div>
        <div class="kicker">
          <p class="emphasis">用户等到首个 token　<span class="gold">{{retrieval+B.ttft}} ms</span></p>
          <p class="emphasis">等到末个　<span class="green">{{retrieval+B.end}} ms</span></p>
        </div>
      </div>
      <p class="caption">串行执行时，用户先等检索，再等模型。材料的处理时间已经包含在模型的 400 ms 里。</p>
    </template>
  </div>
</template>
<style scoped>
.overview-chart {margin:5px 0 1px}
.case-table.values {table-layout:fixed}
.case-table.values th:first-child {width:128px}
.case-table.values th:nth-child(7) {width:157px}
.case-table.values th,.case-table.values td {padding:5px 8px;line-height:1.2}
.case-table.values td:first-child,.case-table.values th:first-child {padding-left:0}
.case-table.values td b {font-weight:500}
.case-table.values td b[class]:not([class=""]) {font-weight:700}
.comparison {display:grid;grid-template-columns:1fr 1fr;text-align:center;margin-top:26px;min-height:85px}
.comparison .green {font-size:29px;font-weight:600}
.log {display:grid;align-items:center;grid-template-columns:145px 1fr 360px;min-height:78px;font-size:24px}
.log .gold {text-align:right}
.rag {display:flex;position:relative;text-align:center;line-height:64px;color:var(--ink);font-weight:600;margin:40px 0 95px}
.find {background:var(--gold)}
.event-label {position:absolute;font-size:23px;line-height:1.5;top:-54px;color:var(--paper);font-weight:400}
.event-label.under {top:80px;transform:translateX(-50%)}
</style>
