<script setup lang="ts">
import { computed, ref } from 'vue'

interface Marker {
  page: number
  title: string
  chapter?: boolean
}

const props = defineProps<{ page: number; total: number; markers: Marker[] }>()
const emit = defineEmits<{ jump: [page: number] }>()
const hovered = ref<Marker>()
const focused = ref<Marker>()
const tooltip = computed(() => hovered.value ?? focused.value)

function markerPosition(page: number) {
  return 100 * (page - 0.5) / props.total
}

function jump(page: number) {
  hovered.value = undefined
  if (page !== props.page) emit('jump', page)
}
</script>

<template>
  <nav
    v-if="total"
    aria-label="幻灯片导航"
    class="deck-progress"
    :style="{ '--columns': total, '--progress': (page === total ? 100 : markerPosition(page)) + '%' }"
    @pointerdown.stop
    @click.stop
  >
    <div class="deck-progress__track" aria-hidden="true" />
    <button
      v-for="marker in markers"
      :key="marker.page"
      type="button"
      class="deck-progress__marker"
      :class="{
        'deck-progress__marker--visited': marker.page < page,
        'deck-progress__marker--chapter': marker.chapter,
      }"
      :style="{ gridColumn: marker.page }"
      :aria-label="`第 ${marker.page} 页${marker.title ? ' · ' + marker.title : ''}`"
      :aria-current="marker.page === page ? 'page' : undefined"
      @pointerenter="hovered = marker"
      @pointerleave="hovered = undefined"
      @focus="focused = $event.target.matches(':focus-visible') ? marker : undefined"
      @blur="focused = undefined"
      @keydown.enter.stop
      @keydown.space.stop
      @keydown.esc.stop="hovered = focused = undefined"
      @click="jump(marker.page)"
    >
      <span aria-hidden="true" />
    </button>
    <div
      v-if="tooltip"
      class="deck-progress__label"
      :style="{ '--point': markerPosition(tooltip.page) + '%' }"
      aria-hidden="true"
    >
      <small>{{ tooltip.page }} / {{ total }}</small>
      <span v-if="tooltip.title">{{ tooltip.title }}</span>
    </div>
  </nav>
</template>

<style scoped>
.deck-progress {
  --nav-accent: #176495;
  --nav-track: #a9b4bf;
  --nav-paper: #fff;
  --nav-ink: #182733;
  position: absolute;
  z-index: 30;
  top: 0;
  inset-inline: 0;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  align-items: stretch;
  height: 22px;
  padding-inline: 8px;
  pointer-events: none;
}

.deck-progress:where(.dark *) {
  --nav-accent: #81c9ff;
  --nav-track: #506274;
  --nav-paper: #152333;
  --nav-ink: #f3f6fa;
}

.deck-progress__track {
  position: absolute;
  inset: 10px 8px auto;
  height: 2px;
  background: var(--nav-track);
  box-shadow: 0 0 0 1px rgb(0 0 0 / 9%);
}

.deck-progress__track::after {
  content: '';
  display: block;
  height: 100%;
  width: var(--progress);
  background: var(--nav-accent);
  transition: width 160ms ease;
}

.deck-progress__marker {
  grid-row: 1;
  position: relative;
  display: grid;
  place-items: center;
  appearance: none;
  padding: 0;
  margin: 0;
  border: 0;
  background: none;
  color: var(--nav-accent);
  cursor: pointer;
  pointer-events: auto;
}

.deck-progress__marker span {
  width: min(6px, 100%);
  height: 6px;
  border: 1px solid var(--nav-track);
  border-radius: 50%;
  background: var(--nav-paper);
  box-shadow: 0 0 0 1px rgb(0 0 0 / 9%);
}

.deck-progress__marker--chapter span {
  width: min(9px, 100%);
  height: 9px;
  border-color: currentColor;
}

.deck-progress__marker--visited span,
.deck-progress__marker:hover span,
.deck-progress__marker:focus-visible span {
  background: currentColor;
  border-color: currentColor;
}

.deck-progress__marker[aria-current="page"] span {
  width: min(9px, 100%);
  height: 9px;
  background: currentColor;
  border-color: currentColor;
  outline: 1px solid var(--nav-paper);
  box-shadow: 0 0 0 2px var(--nav-accent);
}

.deck-progress__marker:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}

.deck-progress__label {
  position: absolute;
  top: 23px;
  left: clamp(125px, var(--point), 100% - 125px);
  transform: translateX(-50%);
  width: max-content;
  max-width: min(244px, 100%);
  padding: 6px 10px;
  border: 1px solid var(--nav-track);
  border-radius: 6px;
  background: var(--nav-paper);
  color: var(--nav-ink);
  box-shadow: 0 3px 10px rgb(0 0 0 / 16%);
  font-size: 13px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.deck-progress__label small {
  display: block;
  color: var(--nav-accent);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .deck-progress__track::after { transition: none; }
}
</style>
