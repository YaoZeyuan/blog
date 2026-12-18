<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useLessonControls } from '../lib/controls.js'
const props = defineProps({index:Number, page:Number, step:Number})
const frames = [
  {id:'forward',time:'5.7',label:'算出中间值',title:'前向传播',tone:'gold',rect:[312,155,106,187],path:'M180 120 H275 L328 150',x:158,y:101,
    body:'输入和权重已知，每层就能用上一层的结果算出新值。最后，模型给出各个候选的概率。',
    cue:'训练时，框架会记录运算关系，保留求导需要的中间结果。'},
  {id:'loss',time:'12.1',label:'对照目标',title:'计算损失',tone:'sky',rect:[668,214,124,70],path:'M735 128 V205',x:734,y:105,
    body:'原文给出下一个 token。取出模型给它的概率，算一次交叉熵，就得到这个位置的损失。',
    cue:'刚才看的两处要分别计分。它们的损失怎样合成一个数？'},
  {id:'backward',time:'16.8',label:'回传梯度',title:'反向传播',tone:'coral',rect:[442,157,101,185],path:'M742 138 H584 L536 154',x:684,y:116,
    body:'先看这一层的输出动一点，损失会变多少。再乘上这一层自己的变化率，就知道输入对损失的影响。',
    cue:'沿计算图往回传的是变化率。只要知道局部求导规则，就无需把每一层倒推还原。'},
  {id:'update',time:'20.7',label:'写入新权重',title:'更新权重',tone:'green',rect:[338,88,183,55],path:'M676 114 H532',x:709,y:93,
    body:'本例用普通梯度下降。优化器从原权重减去学习率与梯度的乘积，得到新权重。',
    cue:'权重已经改变。要看新的预测和损失，还得再做一次前向传播。'}
]
const current = ref(props.index)
const frame = computed(() => frames[current.value])
const root = import.meta.env.BASE_URL
const playing = ref(false)
const share = useLessonControls(props, value => {
  if (props.index !== 0 || !Number.isInteger(value) || value < 0 || value > 3) return
  stop()
  current.value = value
})
let timer
function stop() {
  clearInterval(timer)
  playing.value = false
}
function toggle() {
  if (playing.value) return stop()
  if (current.value === 3) current.value = 0
  share(current.value)
  playing.value = true
  timer = setInterval(() => {
    current.value++
    share(current.value)
    if (current.value === 3) stop()
  }, 2600)
}
function reset() { stop(); current.value = props.index }
watch(() => props.index, reset)
onBeforeUnmount(stop)
</script>
<template>
  <div class="stage annotated">
    <div class="frame-body" :key="frame.id">
      <div class="still">
        <img :src="root+'frames/'+frame.id+'.jpg'" width="856" height="388" :alt="frame.title+'的神经网络示意图'">
        <svg :class="frame.tone" viewBox="0 0 856 388" aria-hidden="true">
          <defs><marker :id="'end-'+index" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" viewBox="0 0 6 6"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
          <rect :x="frame.rect[0]" :y="frame.rect[1]" :width="frame.rect[2]" :height="frame.rect[3]" fill="none" stroke="currentColor" stroke-dasharray="6 5" stroke-width="2.6" rx="8"/>
          <path :d="frame.path" stroke="currentColor" stroke-width="3" fill="none" :marker-end="'url(#end-'+index+')'"/>
          <text :x="frame.x" :y="frame.y" text-anchor="middle" style="font-size:25px;font-weight:700" fill="currentColor">{{frame.label}}</text>
        </svg>
      </div>
      <div :class="['reveal',frame.tone]"><h2>{{frame.title}}</h2><p>{{frame.body}}</p></div>
    </div>
    <div class="credit">
      <span class="tiny muted">原画面　锦恢《为什么我们需要 AI Infra》　{{frame.time}} 秒</span>
      <div v-if="index===0" @click.stop>
        <button @click="toggle">{{playing ? '暂停' : current===3 ? '重新播放' : current>0 ? '继续播放' : '连播四帧'}}</button>
        <button v-if="current || playing" @click="reset(); share(0)">回到前向传播</button>
      </div>
    </div>
    <p class="caption">{{frame.cue}}</p>
  </div>
</template>
<style scoped>
.frame-body {display:grid;grid-template-columns:702px 1fr;gap:39px;align-items:center}
.still {position:relative;width:702px;aspect-ratio:856/388;background:black;overflow:hidden}
.still img,.still svg {width:100%;height:100%;position:absolute;inset:0}
.frame-body p {font-size:25px;color:var(--paper);margin-top:16px;line-height:1.67}
.credit {display:flex;align-items:center;justify-content:space-between;width:702px;height:65px}
.credit button {font-size:17px;margin-left:6px;padding:5px 10px}
</style>
