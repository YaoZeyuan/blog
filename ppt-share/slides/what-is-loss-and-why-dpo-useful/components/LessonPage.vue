<script setup>
import { computed } from 'vue'
import TextLesson from './TextLesson.vue'
import PredictionLoss from './PredictionLoss.vue'
import VisibleContext from './VisibleContext.vue'
import TrainStep from './TrainStep.vue'
import PreferenceLesson from './PreferenceLesson.vue'

// Restore Slidev navigation after clicking a control.
function releaseFocus(event) {
  if (event.target.matches('button,input[type=range]')) event.target.blur()
}
const props = defineProps({ page: Number, step: Number, total: Number, title: String })
const section = computed(() => props.page < 5 ? '从原文到问答' : props.page < 7 ? '怎样衡量预测' : props.page < 9 ? '并行训练' : props.page < 12 ? '一次参数更新' : '从示范到偏好')
const scene = computed(() => props.page < 5 ? TextLesson : props.page < 7 ? PredictionLoss : props.page < 9 ? VisibleContext : props.page < 12 ? TrainStep : PreferenceLesson)
const n = computed(() => Math.min(props.total, Math.max(0, props.step || 0)))
</script>

<template>
  <article class="lecture" @click.capture="releaseFocus" :data-page="page" :data-step="n">
    <header v-if="page > 1" class="mast">
      <span>大模型从训练到上线　<span class="gold">第一讲</span></span>
      <span>{{ section }}</span>
    </header>
    <h1 v-if="page > 1">{{ page === 11 && n < 4 ? "哪一步真正改变了权重？" : title }}</h1>
    <component :is="scene" :page="page" :step="n" />
    <footer v-if="page > 1" class="rail">
      <div class="beats" aria-hidden="true"><i v-for="j in total + 1" :key="j" :class="{lit:j <= n + 1}" /></div>
      <span>{{ String(page).padStart(2,'0') }} <em>/ 14</em></span>
    </footer>
  </article>
</template>
