<template>
  <svg viewBox="0 0 720 265" role="img" aria-label="相邻句子的相似度曲线，虚线表示固定阈值">
    <path d="M12 8V246H712" stroke="var(--line)" stroke-width="3" fill="none" />
    <path d="M12 159H712" stroke="var(--orange)" stroke-width="3" stroke-dasharray="10 8"/>
    <polyline points="24,55 91,87 158,41 225,67 292,48 359,219 426,62 493,81 560,40 627,105 694,69"
      stroke="var(--teal)" stroke-width="6" stroke-linejoin="round" fill="none" pathLength="1" />
    <circle cx="359" cy="219" r="11" fill="var(--orange)" />
  </svg>
</template>

<style scoped>
svg { display: block; width: 100%; }
@media screen and (prefers-reduced-motion: no-preference) {
  polyline { stroke-dasharray: 1; animation: trace .85s ease-out both; }
}
@keyframes trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
</style>
