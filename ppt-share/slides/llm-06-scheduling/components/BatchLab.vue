<script setup>
import {computed} from 'vue'
const props=defineProps({mode:String,step:Number,n:Number})
const emit=defineEmits(['choose'])
const live=computed(()=>props.n ? props.n===2:props.step>0)
const cells=computed(()=>live.value?['短','短','新','新','新','空','空','空']:['短','短','空','空','空','新','新','新'])
</script>
<template>
 <div class="stage">
  <div class="kicker"><p class="sub">两个执行位置，短请求用 2 轮，长请求用 5 轮</p>
  <div class="choices" @click.stop><button :aria-pressed="!live" @click="emit('choose',1)">固定批次</button><button :aria-pressed="live" @click="emit('choose',2)">连续批处理</button></div></div>
  <div class="fill">
    <div class="row hint"><span>解码轮次</span><span v-for="i in 8" :key="i">{{i}}</span></div>
    <div class="row"><span>位置 1</span><b v-for="i in 8" :key="i" :class="i<=5?'used':'empty'">{{i<=5?'长':'·'}}</b></div>
    <div class="row"><span>位置 2</span><b v-for="(v,i) in cells" :key="i" :class="v==='新'?'fresh':v==='短'?'used':'empty'">{{v==='空'?'·':v}}</b></div>
    <p class="foot-test">新请求已完成提示计算，需要 3 轮解码。它从第 <b class="gold">{{live?3:6}}</b> 轮开始。</p>
  </div>
  <p class="caption">{{!live?'第 2 轮结束，短请求已经完成。另一个请求仍在运行，空位能否提前接人？':step===2?'如果等在门口的是 F，它还有 60 ms 的提示计算没做。这张表里能直接填“新”吗？':'每轮结束都能重排下轮的批次。这个例子里，第 5 轮后所有请求都完成了。'}}</p>
 </div>
</template>
<style scoped>
.row{display:grid;grid-template-columns:148px repeat(8,1fr);gap:6px;margin-bottom:7px;align-items:center;text-align:center}
.row span:first-child{text-align:left}.row b{font-weight:500;padding:17px 0}.used{background:#1f4a63;color:#beebff}.empty{background:#17222e;color:#8190a0}.fresh{background:var(--gold);color:#13202d}
</style>
