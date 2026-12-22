<script setup>
// 图形只表示切分过程，不对应任何模型的分词结果。
const rows = [[118, 78, 154, 102, 76], [76, 122, 92, 115], [142, 94, 86, 127, 83]]
</script>

<template>
  <svg viewBox="0 0 740 455" role="img" aria-label="文本切分为多个 Token">
    <g v-for="(row, i) in rows" :key="i" :transform="`translate(68 ${85 + i * 106})`">
      <rect v-for="(width, j) in row" :key="j"
        :x="row.slice(0,j).reduce((a, b) => a + b, 0) + j * 16"
        :width="width" height="64" rx="6"
        :fill="['var(--teal)', '#77b5a4', 'var(--ink)', 'var(--coral)'][(i+j)%4]"
        :style="{ '--start': -16 * j + 'px' }" />
    </g>
  </svg>
</template>

<style scoped>
svg { width: 100%; display: block; }
@media screen and (prefers-reduced-motion: no-preference) {
  rect { animation: split .65s ease-out .15s both; }
}
@keyframes split {
  from { transform: translateX(var(--start)); fill: var(--ink); }
  to { transform: translateX(0); }
}
</style>
