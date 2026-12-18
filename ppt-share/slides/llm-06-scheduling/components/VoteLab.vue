<script setup>
import {computed} from 'vue'
const props=defineProps({step:Number,n:Number,mode:String})
const emit=defineEmits(['choose'])
const options=['混部整段','混部分块','PD 分离','全部落选']
const target=computed(()=>props.mode==='loose'?90:95)
const low=computed(()=>props.mode==='loose' || props.step>=2)
const counts=computed(()=>[83,92,low.value?78:97])
const ready=computed(()=>props.step>0)
</script>
<template>
 <div class="stage">
   <p class="sub">相同两张卡，回放同一批 100 条请求。至少 {{target}} 条同时达标。分离链路为 {{low?5:25}} GB/s。</p>
   <div class="fill">
     <div class="row" v-for="(v,i) in counts" :key="i">
        <span>{{options[i]}}</span>
        <span class="bar" :class="v>=target?'green':'sky'"><i :style="{width:ready?v+'%':0}"/><em :style="{left:target+'%'}"/></span>
        <b :class="ready&&v>=target?'green':'muted'">{{ready ? v+' / 100' : '？'}}</b>
     </div>
     <div class="choices poll" @click.stop><span>现场投票</span><button v-for="(v,i) in options" :key="v" :aria-pressed="n===i+1" @click="emit('choose',i+1)">{{v}}</button></div>
   </div>
   <p class="caption">{{!ready?'先选你认为能过线的方案。每条请求的首个输出和最长间隔必须一起达标。':target===90?'要求降到 90 条，混部分块过线了。这次只改变目标，原始记录没有变。':low?'分离只剩 78 条通过。混部的两组数据没变，三种方案都达不到 95 条。':'这里只有分离达到 95 条。把链路降到 5 GB/s，你还会投同一票吗？'}}</p>
 </div>
</template>
<style scoped>
.row{display:grid;grid-template-columns:153px 1fr 147px;align-items:center;height:75px}
.row b{text-align:right}.row .bar{height:24px;position:relative}.row em{position:absolute;top:-10px;height:44px;border-left:3px dashed var(--gold)}
.poll{margin-top:30px;justify-content:center}.poll span{color:var(--muted);margin-right:22px}
</style>
