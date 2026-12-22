<script setup>
const passages = Array.from({ length: 8 }, (_, i) => ({
  y: 21 + i * 61,
  width: 157 + i % 3 * 39,
  selected: [1, 4, 6].includes(i),
}))
</script>

<template>
  <svg width="700" height="494" viewBox="0 0 700 494" role="img"
    aria-label="知识库中的三个相关片段汇入回答">
    <g v-for="item in passages" :key="item.y" :color="item.selected ? 'var(--teal)' : 'var(--line)'">
      <rect x="8" :y="item.y - 11" :width="item.width" height="21" rx="3" fill="currentColor" />
      <path v-if="item.selected" class="route" :d="`M${item.width + 8} ${item.y} C355 ${item.y} 327 244 398 244`"
        stroke="currentColor" stroke-width="3" fill="none" pathLength="1" />
      <line v-else :x1="item.width + 8" x2="300" :y1="item.y" :y2="item.y" stroke="currentColor" stroke-width="3" />
    </g>
    <g class="answer">
      <rect x="398" y="111" width="284" height="265" rx="6" fill="var(--ink)" />
      <rect v-for="n in 5" :key="n" x="435" :y="160 + 39 * (n - 1)" :width="n === 5 ? 103 : 206"
        height="13" rx="2" :fill="n === 2 ? 'var(--coral)' : 'var(--paper)'" />
      <circle cx="398" cy="244" r="11" fill="var(--orange)" />
    </g>
  </svg>
</template>

<style scoped>
svg { display: block; max-width: 100%; height: auto; }
@media screen and (prefers-reduced-motion: no-preference) {
  .route { stroke-dasharray: 1; animation: gather .62s ease-out both; }
  .answer { animation: reveal .35s ease-out .42s both; }
}
@keyframes gather { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes reveal { from { opacity: 0; } }
</style>
