<script setup>
import { computed, ref, watch } from 'vue'
import { sharedState, slideHeight, useNav } from '@slidev/client'
import SlideProgress from './SlideProgress.vue'

const { slides, tocTree, currentSlideNo, isPrintMode, isEmbedded, go } = useNav()
const bar = ref()
const pointing = ref(false)

// Slidev can retain the last presenter position after the presenter tab closes.
// Only show fresh movement over the slide, without changing other viewers' state.
watch([() => sharedState.cursor?.x, () => sharedState.cursor?.y], ([, y], _, onCleanup) => {
  const navHeight = bar.value?.$el?.offsetHeight ?? 0
  pointing.value = y != null && y * slideHeight.value / 100 > navHeight
  if (pointing.value) {
    const timer = setTimeout(() => { pointing.value = false }, 2000)
    onCleanup(() => clearTimeout(timer))
  }
})

const markers = computed(() => {
  const toc = tocTree.value
  const chapterStarts = new Set(toc.some(chapter => chapter.children.length)
    ? toc.map(chapter => chapter.no)
    : [])
  return slides.value
    .filter(route => !route.meta.slide.frontmatter.hideInToc)
    .map((route) => {
      const { title, frontmatter } = route.meta.slide
      return {
        page: route.no,
        title: (title || '').replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]*>/g, '').trim(),
        chapter: chapterStarts.has(route.no) || frontmatter.layout === 'intro',
      }
    })
})
</script>

<template>
  <SlideProgress
    v-if="!isPrintMode && !isEmbedded"
    ref="bar"
    :class="{ 'hide-presenter-pointer': !pointing }"
    :page="currentSlideNo"
    :total="slides.length"
    :markers="markers"
    @jump="go"
  />
</template>

<style>
/* Slidev 51 renders PresenterMouse after the global layer and the drawing SVG. */
#slide-content > .deck-progress.hide-presenter-pointer ~ div.pointer-events-none > svg.slidev-icon.stroke-white {
  visibility: hidden;
}
</style>
