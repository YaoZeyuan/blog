<template>
  <svg width="610" height="553" viewBox="0 0 610 553" role="img"
    aria-label="标题、正文和表格，橙色标出选中的单元格">
    <rect x="53" y="4" width="476" height="540" rx="6" fill="#DEE9E4" />
    <rect x="29" y="27" width="476" height="514" rx="5" fill="var(--ink)" />
    <rect x="72" y="76" width="216" height="23" fill="var(--mint)" />
    <rect v-for="n in 4" :key="n" x="72" :y="148 + (n - 1) * 36"
      :width="n === 4 ? 255 : 378" height="10" fill="#CBDBD8" />
    <g transform="translate(72 312)">
      <rect width="384" height="39" fill="#6E9894" />
      <rect class="cell" x="128" y="39" width="128" height="39" fill="var(--coral)" />
      <path d="M0 0 H384 V117 H0 Z M128 0 V117 M256 0 V117 M0 39 H384 M0 78 H384"
        stroke="#99B7B1" stroke-width="3" fill="none" />
    </g>
  </svg>
</template>

<style scoped>
svg { display: block; max-width: 100%; height: auto; }
@media screen and (prefers-reduced-motion: no-preference) {
  svg { animation: reveal .52s ease-out both; }
  .cell { animation: reveal .38s ease-out .42s both; }
}
@keyframes reveal { from { opacity: 0; } }
</style>
