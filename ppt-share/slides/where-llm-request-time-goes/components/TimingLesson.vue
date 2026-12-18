<script setup>
import { computed } from 'vue'
import Stopwatch from './Stopwatch.vue'
import InsideModel from './InsideModel.vue'
import OnCall from './OnCall.vue'
import PauseCase from './PauseCase.vue'

const props = defineProps({ page:Number, step:Number, total:Number, title:String })
const section = computed(() => props.page===1 ? '城市问答服务' : props.page<4 ? '客户端计时' : props.page<8 ? '模型推理' : props.page<11 ? '值班排查' : '输出卡顿')
const scene = computed(() => props.page<4 ? Stopwatch : props.page<8 ? InsideModel : props.page<11 ? OnCall : PauseCase)
const n = computed(() => Math.min(props.total, Math.max(0,props.step || 0)))
function release(event) {
  event.target.closest('button,input[type=range]')?.blur()
}
</script>
<template>
  <article class="lecture" :data-page="page" :data-step="n" @click.capture="release">
    <header class="mast">
      <span>大模型从训练到上线　<span class="gold">第三讲</span></span><span>{{section}}</span>
    </header>
    <h1>{{title}}</h1>
    <component :is="scene" :page="page" :step="n" />
    <footer class="rail">
      <div class="beats" aria-hidden="true"><i v-for="j in total+1" :key="j" :class="{lit:j<=n+1}"/></div>
      <span class="source">教学示例</span>
      <span>{{String(page).padStart(2,'0')}} <em>/ 12</em></span>
    </footer>
  </article>
</template>
