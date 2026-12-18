<script setup>
import { A, E, arrivalF, answer, pct } from '../lib/timing.mjs'
import Replay from './Replay.vue'
import TimeChart from './TimeChart.vue'
defineProps({page:Number,step:Number})
const pair = [A,E]
const x=t=>pct(t,E.end,E.ttft)
</script>
<template>
  <div v-if="page===11" class="stage">
    <template v-if="!step">
      <Replay :page="page" :step="step" :start="A.ttft" :end="A.end" :factor="50" blind>
        <template #heading>从两条回答的首个 token 同时开始</template>
        <template #default="{now}">
          <div class="fill">
            <div class="answer-row" v-for="r in pair" :key="r.id">
              <b>{{r.id}}</b><p>{{answer(r,now)}}<i class="caret" v-if="now<r.end"/></p>
            </div>
          </div>
        </template>
      </Replay>
      <p class="caption">两条回答同时结束。你觉得哪一条在中途停了一下？</p>
    </template>
    <template v-else>
      <div class="kicker">
        <span class="sub">两条回答都在第 100 毫秒开始，第 200 毫秒结束。</span>
        <span class="hint">时间单位为毫秒</span>
      </div>
      <div class="fill">
        <TimeChart :rows="pair" :start="A.ttft" :end="A.end" :divisions="4" mode="gaps" marks />
        <table class="values compact gaps-table">
          <thead><tr><th>请求</th><th v-for="n in 4" :key="n">第 {{n}} 段</th><th>平均间隔</th><th>最长间隔</th></tr></thead>
          <tbody><tr v-for="r in pair" :key="r.id">
            <td>{{r.id}}</td>
            <td v-for="(g,i) in r.gaps" :key="i" :class="{coral:g>r.mean}">{{g}}</td>
            <td class="green">{{step===2?r.mean:'·'}}</td>
            <td :class="{coral:r.longest>r.mean}">{{step===2?r.longest:'·'}}</td>
          </tr></tbody>
        </table>
      </div>
      <p class="caption" v-if="step===1">E 在第三个 token 后停了多久？如果只看一条请求的平均间隔，还看得出来吗？</p>
      <p class="caption" v-else>平均都是 <b class="green">25 ms</b>。只有看到逐段间隔，才知道 E 在第 3 段等了 <b class="coral">70 ms</b>。</p>
    </template>
  </div>

  <div v-else class="stage">
    <p class="sub">把两条记录放在同一时间轴上，从 E 发出请求的那一刻开始计时。</p>
    <div class="fill">
      <div class="arrival">
        <div class="pin" :style="{left:x(arrivalF)}">
          <b class="gold">长请求 F 到达　{{arrivalF}} ms</b>
        </div>
        <span class="resume" :style="{left:x(E.tokens[3])}">E 恢复输出　{{E.tokens[3]}} ms</span>
      </div>
      <TimeChart :rows="[E]" :start="E.ttft" :end="E.end" :divisions="4" mode="gaps" marks />
      <div class="question-row">
        <h2 v-if="!step">能凭这两个时间点，断定 F 抢走了 E 的 GPU 时间吗？</h2>
        <div v-else class="missing reveal">
          <div v-for="q in ['执行设备是否相同','F 何时开始 Prefill','E 何时再次被调度','服务端有无停顿']" :key="q"><span class="gold">？</span> {{q}}</div>
        </div>
      </div>
    </div>
    <p v-if="step===0" class="caption">如果你来排查，还需要哪些记录？</p>
    <p v-else class="caption"><b class="gold">第六讲</b>　用调度记录和对照回放检验猜测，再讨论何时值得把 Prefill 和 Decode 分开。</p>
  </div>
</template>
<style scoped>
.gaps-table.values {margin-top:17px}
.gaps-table.values td,.gaps-table.values th {padding-top:7px;padding-bottom:7px}
.arrival {position:relative;margin:0 23px 0 64px;height:80px}
.pin,.resume {position:absolute;top:0;white-space:nowrap;font-size:24px}
.pin b {display:block;transform:translateX(-18%)}
.pin:after {content:'';position:absolute;top:43px;left:0;height:81px;width:3px;background:var(--gold)}
.resume {transform:translateX(-70%);color:var(--muted)}
.resume:after {content:'';position:absolute;top:43px;left:70%;height:81px;width:2px;background:var(--muted)}
.question-row {margin-top:36px;height:85px}
.missing {display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:28px;font-size:23px}
</style>
