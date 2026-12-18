<script setup>
import {computed} from 'vue'
import {voteOptions,candidate} from '../lib/experiment.mjs'
import {useRoom,votes} from '../lib/room.js'
import LossTrend from './LossTrend.vue'
import ScoreBoard from './ScoreBoard.vue'
const props=defineProps({page:Number,step:Number})
const {vote}=useRoom(props)
const round=computed(()=>props.page===6?'first':'second')
const voting=computed(()=>props.page===6?props.step===4:props.step===2)
function pick(item){
  if(round.value==='first' && votes.first!==item)vote('second','')
  vote(round.value,votes[round.value]===item?'':item)
}
function clear(){vote('first','');vote('second','')}
</script>
<template>
  <div class="stage">
    <template v-if="page===6 && step<4">
      <p class="sub">8 条样本，每批 2 条。每一批都更新一次，不做梯度累积。</p>
      <div class="fill">
        <div class="batches">
          <div v-for="j in 4" :key="j" class="batch" :class="{done:j<=step,here:j===step+1}">
            <div>第 {{j}} 批</div>
            <div class="samples"><span>{{2*j-1}}</span><span>{{2*j}}</span></div>
            <p>{{j<=step+1?'已更新 '+j+' 次':'等待训练'}}</p>
          </div>
        </div>
        <div class="meter"><i :style="{width:25*(step+1)+'%'}"/></div>
        <div class="kicker"><span class="hint">已用 {{2*(step+1)}} / 8 条样本</span><b :class="step===3?'gold':'sky'">{{step===3?'1 个 epoch':'这一轮还没结束'}}</b></div>
      </div>
      <p class="caption">{{step===3?'遍历完整份训练集才算一轮。这个例子每轮会更新四次权重。':'读一批就能更新一次权重。要看完这份训练集，一共需要更新几次？'}}</p>
    </template>
    <template v-else-if="page===6">
      <p class="sub">同一次 LoRA 训练，分别保存第 1、2、4 轮的权重。验证结果暂时保密。</p>
      <div class="fill"><div class="first-vote">
        <LossTrend/>
        <div><p class="hint">第一次投票</p><h2>只看训练损失，<br>你先押哪个版本？</h2><p class="hint">正式选型仍须先看事实，再看同时通过数。</p></div>
      </div></div>
    </template>
    <template v-else>
      <div class="kicker">
        <p class="sub">验证集共 100 题。事实正确数不低于原模型，再比同时通过数。</p>
        <span v-if="votes.first" class="hint">初选　<b class="gold">{{votes.first}}</b></span>
      </div>
      <div class="fill"><ScoreBoard :level="step"/></div>
      <p v-if="step<2" class="caption">{{step===0?'训练损失最低的是第 4 轮。现在看第一道门槛。':'原模型答对 96 题。第 4 轮只答对 93 题，先排除这个版本。'}}</p>
      <p v-if="step===3" class="caption"><b class="gold">{{candidate.name}}入选</b>　事实答对 {{candidate.facts}} 题，同时通过 {{candidate.both}} 题。{{votes.second?'现场复选了「'+votes.second+'」。':'哪一列改变了你的判断？'}}</p>
      <p v-if="step===4" class="caption">训练损失继续下降，验证表现却变差。这提示可能过拟合。保留较好快照，连续多次无改善时考虑早停。</p>
    </template>
    <div v-if="voting" class="choices vote" @click.stop>
      <b>{{page===6?'初选':'复选'}}</b>
      <button v-for="v in voteOptions" :key="v" :aria-pressed="votes[round]===v" @click="pick(v)">{{v}}</button>
      <button class="clear" @click="clear">清空两票</button>
    </div>
  </div>
</template>
<style scoped>
.batches {display:grid;grid-template-columns:repeat(4,1fr);gap:28px}
.batch {text-align:center;color:var(--muted);font-size:22px}
.batch.here {color:var(--gold)}
.batch.done {color:var(--sky)}
.samples {display:flex;gap:7px;margin:15px 0}
.samples span {flex:1;line-height:82px;background:#192330;font-size:36px;font-weight:600}
.here .samples span {background:#373321}
.done .samples span {background:#173349}
.meter {margin:39px 0 10px;height:6px;background:var(--line)}
.meter i {height:100%;display:block;background:var(--gold);transition:width .25s ease}
.first-vote {display:grid;grid-template-columns:630px 1fr;align-items:center;gap:70px}
.first-vote h2 {font-size:36px;margin:12px 0 21px}
.vote b {margin-right:11px;color:var(--gold)}
.choices .clear {margin-left:auto;font-size:18px;color:var(--muted);min-width:0}
</style>
