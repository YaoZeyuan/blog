<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({ step: { type: Number, default: 0 } })
const angles = [90, 30, 150]
const preset = computed(() => angles[Math.min(props.step, angles.length - 1)])
const angle = ref(preset.value)
const radians = degrees => degrees * Math.PI / 180
const cosine = computed(() => Math.cos(radians(angle.value)))
const sine = computed(() => Math.sin(radians(angle.value)))
const point = (radius, degrees) => [radius * Math.cos(radians(degrees)), -radius * Math.sin(radians(degrees))]
const arc = computed(() => `M0 0 H120 A120 120 0 0 0 ${point(120, angle.value).join(' ')} Z`)
const value = computed(() => cosine.value.toFixed(3))
const theta = computed(() => point(162, angle.value / 2))

// 同一角度驱动画面和读数。拖动滑块时取消当前翻页动画。
let frame
function change(event) {
  cancelAnimationFrame(frame)
  angle.value = Number(event.target.value)
}
watch(preset, (target, _, onCleanup) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    angle.value = target
    return
  }
  const from = angle.value
  const start = performance.now()
  function rotate(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 720))
    angle.value = Math.round(from + (target - from) * (1 - Math.cos(Math.PI * t)) / 2)
    if (t < 1) frame = requestAnimationFrame(rotate)
  }
  frame = requestAnimationFrame(rotate)
  onCleanup(() => cancelAnimationFrame(frame))
})
</script>

<template>
  <div class="cosine-demo">
    <svg viewBox="0 0 925 565" role="img" :aria-label="`查询向量与文档向量夹角 ${angle} 度，余弦相似度 ${value}`">
      <g transform="translate(454,444)">
        <path d="M-362 0 A362 362 0 0 1 362 0 M-394 0H417 M0 20V-398"
          fill="none" stroke="#98b8ad" stroke-width="2.5" />
        <path :d="arc" fill="var(--teal)" fill-opacity=".10" stroke="var(--teal)" stroke-width="2" />
        <line :x1="362*cosine" :y1="-362*sine" :x2="362*cosine" y2="0"
          stroke="var(--orange)" stroke-width="3" stroke-dasharray="9 8"/>
        <path d="M0 0H369" stroke="var(--teal)" stroke-width="8"/>
        <path d="M394 0 358 -16 358 16Z" fill="var(--teal)" />
        <g :transform="`rotate(${-angle})`">
          <line x1="0" y1="0" x2="342" y2="0" stroke="var(--orange)" stroke-width="8"/>
          <path d="M362 0 326 -16 326 16Z" fill="var(--orange)" />
        </g>
        <circle r="10" fill="var(--ink)" />
        <text v-if="angle >= 21" :x="theta[0]" :y="theta[1] + 10" text-anchor="middle" fill="var(--ink)" class="theta">θ</text>
        <text x="395" y="60" text-anchor="end" fill="var(--teal)">q　用户 Query</text>
        <text :x="350*cosine" :y="-362*sine-32" text-anchor="middle" fill="var(--orange)">d　文档</text>
      </g>
    </svg>
    <div class="calculation">
      <h3>余弦相似度</h3>
      <div class="formula">cos θ = <span class="fraction"><span>q · d</span><span>‖q‖ ‖d‖</span></span></div>
      <div class="score">cos {{ angle }}° = <strong>{{ value }}</strong></div>
      <div class="control" @click.stop @keydown.stop @pointerdown.stop>
        <input aria-label="向量夹角" type="range" :value="angle" min="0" max="180" :aria-valuetext="angle + '°'" @input="change">
        <div class="ticks"><span>0°</span><span>90°</span><span>180°</span></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cosine-demo { display: grid; grid-template-columns: 925px 1fr; align-items: center; gap: 96px; }
svg { width: 100%; font-size: 34px; font-weight: 700; }
.theta { font: italic 40px Georgia, serif; }
.calculation { padding-right: 36px; }
.calculation h3 { font-size: 38px; font-weight: 700; color: var(--teal); }
.formula { display: flex; align-items: center; gap: 30px; font: 54px/1.16 Georgia, serif; margin: 30px 0 45px; }
.fraction { display: grid; text-align: center; gap: 8px; font-size: 46px; }
.fraction span:first-child { padding: 0 40px 8px; border-bottom: 3px solid currentColor; }
.score { font-size: 58px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.score strong { color: var(--orange); }
.control { margin-top: 46px; }
input { display: block; width: 100%; height: 36px; cursor: ew-resize; accent-color: var(--teal); }
.ticks { display: flex; justify-content: space-between; color: var(--grey); font-size: 28px; }
</style>
