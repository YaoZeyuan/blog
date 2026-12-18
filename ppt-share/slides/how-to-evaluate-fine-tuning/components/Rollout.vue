<script setup>
import {requests,testSet,candidate} from '../lib/experiment.mjs'
import {votes} from '../lib/room.js'
import ScoreBoard from './ScoreBoard.vue'
defineProps({page:Number,step:Number})
const [original,finalist]=testSet
</script>
<template>
  <div v-if="page===11" class="stage">
    <template v-if="step<=1">
      <div class="kicker">
        <p class="sub">{{step===0?'回看验证集。教师实验还没有结果，现在哪一版有资格进入最后测试？':'锁定唯一候选，接下来只比较它和原模型。'}}</p>
        <span class="hint" v-if="votes.second">复选　<b class="gold">{{votes.second}}</b></span>
      </div>
      <div class="fill"><ScoreBoard :level="step===0?2:3"/></div>
      <p class="caption">{{step===0?'别忘了选型规则，事实正确数至少要和原模型持平。':'锁定'+candidate.name+'。独立测试集使用另外 50 个国家，共 100 题。'}}</p>
    </template>
    <template v-else>
      <p class="sub">独立测试集　<strong>另外 100 题</strong>　同一套提示模板、解码设置和评分规则</p>
      <div class="fill">
        <table class="values final-results">
          <thead><tr><th>版本</th><th>事实正确 / 100</th><th>同时通过 / 100</th></tr></thead>
          <tbody><tr v-for="r in testSet" :key="r.name">
            <td>{{r.name}}</td><td>{{r.facts}}</td><td>{{r.both}}</td>
          </tr>
          <tr v-if="step===3" class="total reveal"><td>比原模型增加</td><td>{{finalist.facts-original.facts}} 题</td><td>{{finalist.both-original.both}} 题</td></tr></tbody>
        </table>
      </div>
      <p v-if="step===2" class="caption">这套题上原模型答对 95 题。候选版本达标了吗？能直接全量上线吗？</p>
      <p v-else class="caption"><b class="gold">可以进入小流量验证。</b>　事实答对数达标，同时通过数多了 {{finalist.both-original.both}} 题。上线前还要复查旧能力。</p>
    </template>
  </div>
  <div v-else class="stage">
    <p class="sub">同一个城市问答服务，同一份第 2 轮权重。三个用户都等了半秒。</p>
    <div class="fill">
      <div class="request titles"><span>请求 ID</span><span>端到端耗时</span><span v-if="step===1">这条请求的特点</span></div>
      <div v-for="r in requests" :key="r.id" class="request muted-line">
        <b>{{r.id}}</b><div class="time"><span class="bar"><i style="width:100%"/></span><b>{{r.time}} ms</b></div>
        <span v-if="step===1" class="gold reveal">{{r.detail}}</span>
      </div>
    </div>
    <p class="caption">{{['只看接口总耗时，你会先改哪里？','输入长、输出长和排队久，应该用同一种办法解决吗？','下一讲，把请求拆成一条时间线。你希望日志里再多记哪个时间点？'][step]}}</p>
  </div>
</template>
<style scoped>
.final-results th,.final-results td {padding-top:20px;padding-bottom:20px}
.request {display:grid;grid-template-columns:150px 1fr 290px;gap:60px;align-items:center;min-height:83px;font-size:30px}
.request.titles {font-size:20px;color:var(--muted);min-height:51px}
.time {display:grid;grid-template-columns:1fr 148px;gap:30px;align-items:center}
.time .bar {color:var(--sky);height:14px}
</style>
