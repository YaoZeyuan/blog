<script setup>
import { computed } from 'vue'

const props = defineProps({
  step: Number,
  before: String,
  keyword: String,
  after: String,
})
const mid = computed(() => Math.floor(props.keyword.length / 2))
const sentence = computed(() => Array.from(props.before + props.keyword + props.after))
const cut = computed(() => props.before.length + mid.value)
</script>

<template>
  <div class="diagram">
    <div v-for="(row, i) in ['原文', 'Chunk 1', 'Chunk 2']" :key="row" class="row">
      <strong>{{ row }}</strong>
      <div class="letters" :style="{ '--count': sentence.length }">
        <span v-for="(char, j) in sentence" :key="j"
          :class="{
            hiddenPart: (i === 1 && j >= cut) || (i === 2 && j < (step ? before.length : cut)),
            key: j >= before.length && j < before.length + keyword.length,
            shared: i && step && j >= before.length && j < cut,
          }">{{ char }}</span>
        <div v-if="i === 0" class="cut" :style="{ left: cut / sentence.length * 100 + '%' }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.diagram { display: grid; gap: 65px; padding: 40px 0; }
.row { display: grid; align-items: center; grid-template-columns: 220px 1fr; }
.row strong { font-size: 34px; color: var(--teal); }
.letters { position: relative; display: grid; grid-template-columns: repeat(var(--count), 1fr); }
.letters span { background: #e1ece7; font-size: 42px; text-align: center; padding: 14px 0; }
.letters .key { color: var(--orange); background: #fae3d8; font-weight: 700; }
.letters .shared { box-shadow: 0 5px var(--orange); }
.letters .hiddenPart { opacity: 0; }
.cut { position: absolute; height: calc(100% + 48px); top: -24px; border-left: 4px dashed var(--orange); }
@media screen and (prefers-reduced-motion: no-preference) {
  .letters span { transition: opacity .45s ease-out, box-shadow .55s ease-out; }
}
</style>
