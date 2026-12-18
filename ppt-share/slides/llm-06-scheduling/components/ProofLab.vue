<script setup>
import {computed} from 'vue'
const props=defineProps({mode:String,step:Number,n:Number})
const emit=defineEmits(['choose'])
const cols=[
 ['设备号','E 和 F 都在 GPU 0 上运行。'],
 ['执行区间','F 从 120 到 180 ms，接着 E 从 180 到 190 ms。'],
 ['发送时间','服务端也在 120、190 ms 发出相邻两项。']
]
const bits=computed(()=>props.n ? props.n-1 : (1<<props.step)-1)
</script>
<template>
 <div class="stage">
   <p class="sub">E 的到达时刻　100、110、120、190、200 ms　　F 到达　120 ms</p>
   <div class="fill">
    <div v-for="([key,value],i) in cols" :key="key" class="line-case"><button :aria-pressed="!!(bits & 1<<i)" @click.stop="emit('choose',1+(bits ^ 1<<i))">{{key}}</button><span v-if="bits & 1<<i" class="reveal">{{value}}</span><span v-else class="muted">？</span></div>
   </div>
   <p class="caption">{{bits===7?'三条记录吻合。保持 E 不变，暂缓 F 再跑一次，结果会怎样？':'先点开你想查的记录。如果 F 在另一张空闲卡上，原先的猜测还成立吗？'}}</p>
 </div>
</template>
