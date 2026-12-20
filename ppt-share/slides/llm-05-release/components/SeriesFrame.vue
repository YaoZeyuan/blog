<script setup>
import {computed, ref, onMounted, onBeforeUnmount, watch} from 'vue'
import Grading from './Grading.vue'
import Checkpoints from './Checkpoints.vue'
import Rollout from './Rollout.vue'
import Stopwatch from './Stopwatch.vue'
import InsideModel from './InsideModel.vue'
import OnCall from './OnCall.vue'
import PauseCase from './PauseCase.vue'
const scenes={ Grading, Checkpoints, Rollout, Stopwatch, InsideModel, OnCall, PauseCase }
const props=defineProps({page:Number,step:Number,meta:Object})
const s=computed(()=>Math.max(0,Math.min(props.step||0,props.meta.clicks)))
const n=ref(0)
const study=computed(()=>props.meta.study)
watch(s,()=>n.value=0)
let room
onMounted(()=>{
  if(!('BroadcastChannel' in window)) return
  try {
    room=new BroadcastChannel('model-series-05'+location.pathname)
    room.onmessage=({data})=>{
      if(data?.page===props.page && data.step===s.value && Number.isFinite(data.n)) n.value=data.n
    }
  } catch {}
})
onBeforeUnmount(()=>room?.close())
function change(v){
  n.value=v
  room?.postMessage({page:props.page,step:s.value,n:v})
}
function release(e){ e.target.closest('button,input[type=range]')?.blur() }
function value(v) {
  if(!Array.isArray(v))return v
  return v[Math.min(s.value,v.length-1)]
}
const label=v=>String(value(v)).replace(/^[*+~!]/,'')
const tone=v=>({'*':'gold','+':'green','~':'sky','!':'coral'})[String(value(v))[0]]
</script>
<template>
  <article class="lecture" :data-page="page" :data-step="s" @click.capture="release">
    <div v-if="page===1" class="series-cover">
      <h1><span>{{ meta.title.split('\u3000')[0] }}　<b class="gold">第五讲</b></span>第 4 轮损失最低，<br>为什么让第 2 轮上线试跑？</h1>
      <div class="route-map">评分规则　 /　 版本评审　 /　 请求计时　 /　 分段排查　 /　 停顿线索</div>
    </div>
    <template v-else>
      <header class="mast"><span>大模型从训练到上线　<span class="gold">第五讲</span></span><span>{{meta.unit}}</span></header>
      <h1>{{meta.title}}</h1>
      <div v-if="study" class="stage">
        <p class="sub">{{study.lead}}</p>
        <div class="fill">
          <table v-if="study.headers" class="values compact evidence">
            <thead><tr><th v-for="h in study.headers" :key="h">{{h}}</th></tr></thead>
            <tbody><tr v-for="(row,k) in study.rows" :key="k">
              <td v-for="(v,j) in row" :key="j" :class="tone(v)"><span :key="label(v)" class="reveal">{{label(v)}}</span></td>
            </tr></tbody>
          </table>
          <div v-else class="discussion">
            <div v-for="(row,k) in study.rows" :key="k" class="line-case" :class="{future:k>s}">
              <b :class="k===s?'gold':'sky'">{{row[0]}}</b>
              <span v-if="k<=s" class="reveal">{{row[1]}}</span><span v-else>？</span>
            </div>
          </div>
        </div>
        <p class="caption" :key="s">{{value(study.ask)}}</p>
      </div>
      <component v-else-if="meta.original" :is="scenes[meta.scene]" :step="s" :page="meta.original"/>
      <component v-else :is="scenes[meta.scene]" :mode="meta.experiment" :n="n" :step="s" @choose="change"/>
      <footer class="rail">
        <div class="beats"><i v-for="j in meta.clicks+1" :key="j" :class="{lit:j<=s+1}"/></div>
        <span class="source">{{meta.experiment==='bill'?'Llama 3.1 8B　Meta 技术报告表 3':'教学示例'}}</span>
        <span>{{String(page).padStart(2,'0')}} <em>/ 19</em></span>
      </footer>
    </template>
  </article>
</template>
