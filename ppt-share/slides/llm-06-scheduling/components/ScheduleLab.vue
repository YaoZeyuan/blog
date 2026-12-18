<script setup>
import {computed} from 'vue'
const props=defineProps({mode:String,step:Number,n:Number})
const emit=defineEmits(['choose'])
const pieces=[[['F',60],['E₄',10],['E₅',10]],[['E₄',10],['E₅',10]],[['F',20],['E₄',10],['F',20],['E₅',10],['F',20]]]
const chunk=computed(()=>props.mode==='split')
const current=computed(()=>props.n ? props.n-1 : chunk.value ? (props.step===0?0:2) : props.step===2 ? 1:0)
const stats=computed(()=>{
 let clock=120, times=[100,110,120],first=0
 const timeline=pieces[current.value].map(([id,time])=>{
    clock+=time
    if(id==='F')first=clock
    else times.push(clock)
    return {id,time,end:clock}
 })
 return {timeline,times,longest:Math.max(...times.slice(1).map((v,i)=>v-times[i])),wait:first?first-120:null}
})
</script>
<template>
 <div class="stage">
  <div class="kicker"><p class="sub">同一张卡，从 120 ms 开始回放</p>
   <div class="choices" @click.stop><button v-for="i in (chunk ? [0,2]:[0,1])" :key="i" :aria-pressed="current===i" @click="emit('choose',i+1)">{{['整段接入 F','暂缓接入 F','分三段接入 F'][i]}}</button></div>
  </div>
  <div class="fill">
   <div class="axis"><span v-for="i in 9" :key="i">{{110+10*i}}</span></div>
   <div class="timeline">
    <div v-for="bar in stats.timeline" :key="bar.end" :class="bar.id==='F'?'pref':'dec'" :style="{width:bar.time*1.25+'%'}">
      <b>{{bar.id}}</b><span>{{bar.time}} ms</span>
    </div>
   </div>
   <div class="outcome"><span>E 到达时刻　<b class="sky">{{stats.times.join('、')}}</b></span>
    <span>E 最长间隔　<b class="sky">{{stats.longest}} ms</b></span></div>
   <div class="outcome"><span>F 完成提示计算　<b class="gold">{{stats.wait ? (120+stats.wait)+' ms':'暂未接入'}}</b></span>
    <span>F 首次等待　<b class="gold">{{stats.wait?stats.wait+' ms':'待测'}}</b></span></div>
  </div>
  <p class="caption" v-if="current===1">保持其他条件相同。暂缓 F 后，E 的第 4 个 token 在 130 ms 到达，提前了 60 ms。</p>
  <p class="caption" v-else-if="current===0">黄色是 F 的提示计算。E 在 120 ms 后等待 60 ms，再用 10 ms 解码，下一项在 190 ms 到达。</p>
  <p class="caption" v-else>蓝色是 E 的两步解码。E 最长只等 30 ms，F 的首个输出却比原来晚了 20 ms。</p>
 </div>
</template>
<style scoped>
.axis,.timeline,.outcome{display:flex;justify-content:space-between;margin:0 25px}
.axis{margin:0 5px 8px;color:var(--muted);font-size:21px}.axis span{width:40px;text-align:center}
.timeline{height:105px;justify-content:flex-start;margin-bottom:28px;background:repeating-linear-gradient(to right,#192735 0,#192735 calc(12.5% - 1px),#344555 calc(12.5% - 1px),#344555 12.5%)}
.timeline div{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#12202d;border-right:2px solid #0d141c;line-height:1.45}
.timeline span{font-size:21px}.pref{background:var(--gold)}.dec{background:var(--sky)}
.outcome{line-height:1.9;font-size:25px}
</style>
