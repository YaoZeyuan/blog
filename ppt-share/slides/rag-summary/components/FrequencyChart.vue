<script setup>
import { useIsSlideActive } from '@slidev/client'

// 固定 IDF，假设文档长度等于平均长度，只展示 BM25 中的词频项。
const k1 = 2.2
const maxFrequency = 8
const score = tf => tf * (k1 + 1) / (tf + k1)
const active = useIsSlideActive()
</script>

<template>
  <div class="frequency-chart" :class="{ active }" role="img" aria-label="词频越高，重复出现一次带来的加分越少">
    <div class="bars">
      <div v-for="tf in maxFrequency" :key="tf" class="bar" :style="{
        height: score(tf) / score(maxFrequency) * 90 + '%',
        animationDelay: (tf - 1) * 55 + 'ms',
      }" />
    </div>
    <div>TF　词在该文档里出现的次数</div>
  </div>
</template>

<style scoped>
.frequency-chart {
  width: 750px;
  max-width: 100%;
  height: 420px;
  color: var(--grey);
  font-size: 30px;
}
.bars {
  height: 320px;
  display: flex;
  align-items: end;
  justify-content: space-around;
  border-bottom: 3px solid var(--line);
  margin-bottom: 34px;
}
.bar { width: 50px; background: var(--teal); border-radius: 3px; }
.bar:first-child { background: var(--orange); }
@media screen and (prefers-reduced-motion: no-preference) {
  .active .bar { transform-origin: bottom; animation: grow 430ms ease-out backwards; }
  @keyframes grow { from { transform: scaleY(0); } }
}
</style>
