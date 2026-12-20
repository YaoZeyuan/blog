<script>
import { shallowReactive } from 'vue'

// Slidev 51.4 首次保存时会发出更新事件，但路由可能仍保留旧的 frontmatter。
const edits = import.meta.hot ? shallowReactive({}) : null
if (import.meta.hot) {
  import.meta.hot.on('slidev:update-slide', ({ no, data }) => {
    edits[no] = data.frontmatter
  })
}
</script>

<script setup>
import { computed } from 'vue'
import { useNav, useSlideContext } from '@slidev/client'
import DshTalk from '../components/DshTalk.vue'

defineOptions({ inheritAttrs: false })
const { $page, $clicks } = useSlideContext()
const { slides, currentSlideNo, go } = useNav()
const pages = computed(() => slides.value.map(route => edits?.[route.no] ?? route.meta.slide.frontmatter))
</script>

<template>
  <DshTalk
    :pages="pages"
    :page="$page"
    :step="$clicks"
    :active="currentSlideNo === $page"
    @seek="go($page, $event)"
    @jump="go($event)"
  />
</template>
