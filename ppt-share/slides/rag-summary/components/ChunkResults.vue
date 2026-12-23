<script setup>
import { useIsSlideActive } from "@slidev/client";

const total = 1000;
const baseline = 900;
const results = [
  { size: 256, count: 976 },
  { size: 512, count: 959 },
  { size: 768, count: 943 },
  { size: 1024, count: 943 },
];
const best = Math.max(...results.map((row) => row.count));
const active = useIsSlideActive();
</script>

<template>
  <div class="chunk-results" :class="{ active }">
    <div class="columns">
      <span>切块粒度</span>
      <span>可回答问题数（横轴从 {{ baseline }} 起）</span>
      <span>回答率</span>
    </div>
    <div
      v-for="({ size, count }, index) in results"
      :key="size"
      class="columns result"
      :class="{ best: count === best }"
    >
      <span>{{ size }}</span>
      <div class="count">
        <div
          class="bar"
          :style="{
            width: ((count - baseline) / (total - baseline)) * 100 + '%',
            animationDelay: index * 100 + 'ms',
          }"
        />
        {{ count }}
      </div>
      <span>{{ ((100 * count) / total).toFixed(1) }}%</span>
    </div>
  </div>
</template>

<style scoped>
.chunk-results {
  width: 100%;
  height: 435px;
  box-sizing: border-box;
  display: grid;
  grid-template-rows: 60px repeat(4, 1fr);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  border-bottom: 2px solid var(--line);
}
.columns {
  display: grid;
  grid-template-columns: 20% 60% 20%;
  align-items: center;
  font-size: 28px;
  color: var(--teal);
}
.columns > :last-child {
  text-align: right;
}
.result {
  font-size: 36px;
  color: var(--ink);
}
.count {
  display: flex;
  align-items: center;
  gap: 32px;
}
.bar {
  flex-shrink: 0;
  height: 22px;
  background: var(--teal);
}
.best .bar {
  background: var(--orange);
}
.best > :last-child {
  color: var(--orange);
}
@media screen and (prefers-reduced-motion: no-preference) {
  .active .bar {
    transform-origin: left;
    animation: grow 500ms ease-out backwards;
  }
  @keyframes grow {
    from {
      transform: scaleX(0);
    }
  }
}
</style>
