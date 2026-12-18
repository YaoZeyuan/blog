<script setup>
import { ref, watch } from 'vue'
import { useRoom, useLive } from '../lib/clock'

const props = defineProps({ page:Number, step:Number, start:{type:Number,default:0}, end:Number, factor:Number, blind:Boolean })
const live = useLive()
const time = ref(props.end)
const playing = ref(false)
const relay = useRoom(props,live,apply)
let frame
function stop() {
  cancelAnimationFrame(frame)
  playing.value = false
}
function apply({from,at,run}) {
  if (!Number.isFinite(from) || !Number.isFinite(at)) return
  stop()
  time.value = from
  if (!run) return
  playing.value = true
  // Wall time aligns a replay started on the presenter screen with the audience.
  const offset = Math.max(0,Date.now()-at)
  const origin = performance.now()-offset
  function tick() {
    time.value = Math.min(props.end,from+(performance.now()-origin)/props.factor)
    if (time.value<props.end) frame = requestAnimationFrame(tick)
    else playing.value = false
  }
  tick()
}
function change(from,run) {
  const action = {from,run,at:Date.now()}
  apply(action)
  relay(action)
}
watch([live,()=>props.step],([ok],_,cleanup)=>{
  if (ok) apply({from:props.start,at:Date.now(),run:true})
  else time.value=props.end
  cleanup(stop)
},{immediate:true,flush:'post'})
</script>
<template>
  <div class="kicker replay-head">
    <span class="sub"><slot name="heading" /></span>
    <div class="choices">
      <span class="hint">按 1/{{factor}} 速度回放</span>
      <button @click.stop="change(start,true)">重播</button>
      <button :disabled="time>=end" @click.stop="change(time,!playing)">{{playing?'暂停':'继续'}}</button>
    </div>
  </div>
  <slot :now="time" />
  <div v-if="!blind" class="scrub">
    <span class="hint">回放位置</span>
    <input aria-label="回放位置" type="range" :min="start" :max="end" :value="Math.floor(time)" @click.stop @input="change(Number($event.target.value),false)" />
    <b class="gold">{{Math.floor(time)}} ms</b>
  </div>
</template>
<style scoped>
.replay-head {min-height:49px}
.replay-head button {min-width:84px}
.scrub {display:grid;grid-template-columns:auto 1fr 108px;gap:22px;align-items:center;margin:5px 0 21px}
.scrub b {text-align:right}
</style>
