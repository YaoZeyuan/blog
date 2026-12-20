<script>
import { computed } from 'vue'
import { slides } from '#slidev/slides'

const pages = computed(() => slides.value.map(route => route.meta.slide.frontmatter))

// Slidev 51.4 首次保存会跳过 frontmatter 更新。同步路由数据，页面重新挂载后仍能读到新文案。
if (import.meta.hot) {
  import.meta.hot.on('slidev:update-slide', ({ no, data }) => {
    const current = pages.value[no - 1]
    if (!current) return
    for (const key of Object.keys(current)) {
      if (!(key in data.frontmatter)) delete current[key]
    }
    Object.assign(current, data.frontmatter)
  })
}
</script>

<script setup>
import { useNav, useSlideContext } from '@slidev/client'
import DshTalk from '../components/DshTalk.vue'

defineOptions({ inheritAttrs: false })
const { $page, $clicks } = useSlideContext()
const { currentSlideNo, go } = useNav()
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
