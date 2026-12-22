<script setup>
const sheets = ['sheet', 'sheet', 'sheet', 'sheet', 'match', 'sheet', 'sheet', 'top']
</script>

<template>
  <svg width="840" height="863" viewBox="0 0 840 863" role="img"
    aria-label="多层文档索引，橙色条带标出检索到的原文片段">
    <g v-for="(kind, i) in sheets" :key="i" :class="kind"
      :transform="`translate(52 ${545 - 56 * i})`">
      <path d="M0 152 L372 0 L724 144 L352 296 Z" stroke-width="3" />
      <g stroke="currentColor" fill="none">
        <path v-for="n in 6" :key="n" :stroke-width="n === 3 ? 10 : 4"
          :transform="`translate(${97 + 38 * (n - 1)} ${146 + 15.5 * (n - 1)})`"
          :d="n === 6 ? 'M0 0 l148 -60.4' : 'M0 0 l260 -106'" />
      </g>
    </g>
    <g stroke="var(--mint)" stroke-width="3" fill="none">
      <path d="M117 410 V701 M704 398 V700" stroke-dasharray="9 12" />
      <path d="M516 258 L673 103 H757" />
    </g>
    <g class="highlight" fill="var(--coral)">
      <polygon points="213,384 515,260 575,285 273,409" />
      <circle cx="757" cy="103" r="10" />
    </g>
  </svg>
</template>

<style scoped>
svg { display: block; max-width: 100%; height: auto; }
.sheet { color: #82B7B5; fill: #16454E; stroke: #619795; }
.match, .top { color: var(--ink); stroke: var(--ink); }
.match { fill: var(--coral); }
.top { fill: #E4F3E9; }
@media screen and (prefers-reduced-motion: no-preference) {
  svg { animation: enter .55s ease-out .12s both; }
  .highlight { animation: enter .38s ease-out .45s both; }
}
@keyframes enter {
  from { opacity: 0; transform: translateY(18px); }
}
</style>
