<script setup>
import { useIsSlideActive } from '@slidev/client'

defineProps({ sparse: Boolean })

// 仅示意向量的分布，非模型实测值。
const dense = [
  0.45, 0.85, 0.22, 0.55, 0.63, 0.48, 0.71, 0.39,
  0.27, 0.81, 0.33, 0.72, 0.60, 0.88, 0.49, 0.36,
  0.75, 0.63, 0.41, 0.24, 0.67, 0.51, 0.86, 0.62,
]
const weights = { 2: 0.22, 6: 0.71, 13: 0.88, 21: 0.51 }
const active = useIsSlideActive()
</script>

<template>
  <div class="vector-bars" :class="{ sparse, active }" role="img"
    :aria-label="sparse ? '稀疏向量只有少数词项权重非零' : '稠密向量用一组连续值表示整段语义'">
    <div v-for="(value, i) in dense" :key="i" class="bar"
      :class="{ zero: sparse && !weights[i] }"
      :style="{ height: 115 * (sparse ? (weights[i] ?? 0) : value) + 'px', animationDelay: i * 16 + 'ms' }" />
  </div>
</template>

<style scoped>
.vector-bars {
  width: 1006px;
  max-width: 100%;
  height: 136px;
  box-sizing: border-box;
  padding-bottom: 16px;
  display: flex;
  justify-content: space-around;
  align-items: end;
  color: var(--teal);
}
.sparse { color: var(--orange); }
.bar { width: 2.5%; border-radius: 2px; background: currentColor; }
.zero { min-height: 4px; color: var(--line); }
@media screen and (prefers-reduced-motion: no-preference) {
  .active .bar { transform-origin: bottom; animation: grow 400ms ease-out backwards; }
  @keyframes grow { from { transform: scaleY(0); } }
}
</style>
