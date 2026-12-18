<script setup>
import {computed} from 'vue'
const props=defineProps({mode:String,step:Number,n:Number})
const emit=defineEmits(['choose'])
const rate=computed(()=>props.n || [25,5,16][props.step])
const time=computed(()=>1000/rate.value)
const ms=v=>Number(v.toFixed(1))+' ms'
</script>
<template>
 <div class="stage">
  <p class="sub">首个 token 已经返回。接手的卡要等 1 GB 状态传完，才能解码下一项。假设两段没有重叠。</p>
  <div class="fill">
    <div class="kicker">
     <label class="lab-slider">有效带宽　<input aria-label="有效带宽" type="range" min="5" max="40" step="1" :value="rate" @input="emit('choose',Number($event.target.value))" @click.stop @change="$event.target.blur()"/><b class="gold">{{rate}} GB/s</b></label>
     <span>首个间隔　<b :class="time>40?'coral':'green'">{{ms(time+10)}}</b></span>
    </div>
    <div class="track"><div :style="{width:(time/2.2)+'%'}"></div><div></div><i>50 ms</i></div>
    <div class="kicker"><span class="gold">传输　1 GB ÷ {{rate}} GB/s ≈ {{ms(time)}}</span><span class="sky">解码　10 ms</span></div>
  </div>
  <p class="caption">若要求这一段最多 50 ms，传输只能占 40 ms。请拖动滑块，找出刚好达标的带宽。</p>
 </div>
</template>
<style scoped>
.track{display:flex;background:#192735;height:60px;margin:35px 0 54px;position:relative}
.track div:first-child{background:var(--gold)}.track div:nth-child(2){width:4.54545%;background:var(--sky)}
.track i{position:absolute;top:-10px;left:22.72727%;height:105px;border-left:2px dashed white;padding:76px 10px 0;font-style:normal;font-size:19px}
</style>
