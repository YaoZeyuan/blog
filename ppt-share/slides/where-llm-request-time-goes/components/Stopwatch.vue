<script setup>
import { A, incident, answer, pct, words, budget } from '../lib/timing.mjs'
import TimeChart from './TimeChart.vue'
import Replay from './Replay.vue'
defineProps({ page:Number, step:Number })
</script>
<template>
  <div class="stage" v-if="page===1">
    <template v-if="!step">
      <p class="sub">城市问答服务沿用第 2 轮权重。三位用户都等了半秒。</p>
      <div class="fill">
        <div class="request hint"><span>请求 ID</span><span>端到端耗时</span></div>
        <div v-for="r in incident" :key="r.id" class="request muted-line">
          <b>{{r.id}}</b><span class="bar sky"><i style="width:100%"/></span><b>{{r.end}} ms</b>
        </div>
      </div>
      <p class="caption">今天你值班。你会先查哪一条？希望日志里再多记哪个字段？</p>
    </template>
    <template v-else>
      <Replay :page="page" :step="step" :end="budget" :factor="12">
        <template #heading>三位用户同时提交问题</template>
        <template #default="{now}">
          <div class="fill">
            <div class="reading" v-for="r in incident" :key="r.id">
              <b class="sky">{{r.id}}</b>
              <div><p>{{answer(r,now)}}<i v-if="now<r.end" class="caret"/></p>
                <span class="bar"><i :class="now<r.ttft?'muted':'green'" :style="{width:pct(now,budget)}"/></span>
              </div>
              <span class="hint">{{now>=r.end?'完成':now<r.ttft?'等待中':'输出中'}}</span>
            </div>
          </div>
        </template>
      </Replay>
      <p class="caption">哪两条请求让你怀疑，系统到底有没有收到问题？</p>
    </template>
  </div>

  <div v-else-if="page===2" class="stage">
    <div class="keyline">
      <span><i class="seg-first"/>首个 token 到达前（TTFT）</span>
      <span><i class="seg-stream"/>从首个到末个 token</span>
      <span class="hint" style="margin-left:auto">客户端计时，单位为毫秒</span>
    </div>
    <div v-if="!step" class="fill">
      <div class="markers"><span>发出请求</span><b class="sky">收到首个 token</b><span>收到末个 token</span></div>
      <div class="phases"><b class="seg-first">TTFT</b><b class="seg-stream">持续输出</b></div>
      <div class="measure">本例的端到端耗时</div>
    </div>
    <div v-else class="fill reveal">
      <TimeChart :rows="incident" mode="first" />
    </div>
    <p v-if="!step" class="caption">你在等第一个字的这段时间，英文叫 Time to First Token。</p>
    <p v-else class="caption">C 在 <b class="green">100 ms</b> 就开始回答。B 和 D 都要等 <b class="sky">400 ms</b> 才看到第一个 token。</p>
  </div>

  <div v-else class="stage">
    <p class="sub">对照请求 A　<span class="sky">第 100 毫秒</span> 收到第一个 token。下面只看输出这一段。</p>
    <div class="fill">
      <div class="ruler">
        <div v-for="(t,i) in A.tokens" :key="t" class="point" :class="{intro:step===0}" :style="{left:pct(t,A.end,A.ttft),'--idx':i}">
          <b>{{words[i]}}</b><i/><span>{{t}} ms</span>
        </div>
        <div v-if="step" v-for="(gap,i) in A.gaps" :key="i" class="gap" :style="{left:pct(A.tokens[i],A.end,A.ttft),width:pct(gap,A.span)}">{{gap}} ms</div>
      </div>
      <div class="avg">
        <p v-if="step===2" class="emphasis reveal">平均间隔　<span class="green">（200 − 100）÷ 4 = 25 ms</span></p>
        <p v-else-if="step===1" class="emphasis reveal">5 个 token 之间有 <b class="gold">4 个间隔</b>，每段都是 25 ms。</p>
      </div>
    </div>
    <p class="caption">{{['请数一数，算平均间隔时该除以几？','这里把相邻两个 token 的到达时间差记作 ITL。','只有 1 个输出 token 时，没有间隔可算。'][step]}}</p>
  </div>
</template>
<style scoped>
.request {display:grid;grid-template-columns:155px 1fr 180px;align-items:center;gap:38px;min-height:87px;font-size:32px}
.request .bar {height:14px}
.request.hint {min-height:45px;font-size:21px}
.reading {display:grid;grid-template-columns:70px 1fr 94px;gap:25px;align-items:center;margin:12px 0;font-size:31px}
.reading p {height:53px}
.reading .bar {height:5px}
.reading .bar i {transition:none}
.reading .hint {text-align:right}
.markers {display:flex;justify-content:space-between;align-items:center}
.markers b {margin-right:-74px}
.phases {display:flex;height:65px;margin:19px 4px 27px;text-align:center;line-height:65px;color:var(--ink)}
.phases b {flex:1;position:relative}
.phases b:before,.phases b:last-child:after {content:'';position:absolute;top:-10px;bottom:-10px;width:3px;left:0;background:var(--paper)}
.phases b:last-child:after {left:100%}
.measure {border:2px solid var(--line);border-top:0;text-align:center;padding-bottom:12px;margin:0 4px;color:var(--muted)}
.ruler {height:4px;background:var(--green);margin:113px 70px 96px;position:relative}
.point {position:absolute;top:2px}
.point.intro {animation:lecture-token .24s ease-out backwards;animation-delay:calc(var(--idx)*.24s)}
@keyframes lecture-token {from {opacity:0}to {opacity:1}}
.point i {display:block;width:18px;height:18px;background:var(--green);border-radius:50%;transform:translate(-50%,-50%)}
.point b,.point span {position:absolute;white-space:nowrap;transform:translateX(-50%)}
.point b {top:-83px;font-size:39px}
.point span {top:23px;font-size:23px;color:var(--muted)}
.gap {position:absolute;text-align:center;color:var(--gold);top:-37px;font-size:23px}
.avg {height:55px;text-align:center}
</style>
