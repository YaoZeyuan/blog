<script>
import { slides as routes } from '#slidev/slides'

// Slidev 51.4 首次保存时跳过 frontmatter 热更新。同步同一份路由数据，
// 让页头、章节目录和顶部导航一起更新，保留 slides.md 的默认布局。
if (import.meta.hot) {
  import.meta.hot.on('slidev:update-slide', ({ no, data }) => {
    const meta = routes.value[no - 1]?.meta
    if (!meta) return
    const current = meta.slide.frontmatter
    const updated = { ...routes.value[0].meta.slide.frontmatter.defaults, ...data.frontmatter }
    for (const key of Object.keys(current)) {
      if (!(key in updated)) delete current[key]
    }
    Object.assign(current, updated)
    if (meta.slide.title !== data.title) meta.slide = { ...meta.slide, title: data.title }
  })
}
</script>

<script setup>
import { computed } from 'vue'
import { onSlideEnter, useNav, useDrawings, useSlideContext } from '@slidev/client'

defineOptions({ inheritAttrs: false })
const props = defineProps({ frontmatter: { type: Object, required: true } })
const { $page, $renderContext } = useSlideContext()
const { slides, isEmbedded, isPrintMode, go, next } = useNav()
const { isDrawing } = useDrawings()
const pad = number => String(number).padStart(2, '0')

// Derive the outline and links from Slidev's own routes. Reordering pages in
// slides.md must not break the agenda or require renumbering every footer.
const chapters = computed(() => slides.value
  .filter(route => route.meta.slide.frontmatter.view === 'chapter')
  .map(({ no, meta }, i) => ({ ...meta.slide.frontmatter, no, number: pad(i + 1) })))
const chapter = computed(() => chapters.value.findLast(item => item.no <= $page.value)
  ?? { number: '00', title: '全景' })
const columns = computed(() => Object.fromEntries(
  (props.frontmatter.widths ?? []).map((width, i) => [`--col-${i + 1}`, width + '%']),
))
const playing = computed(() => !isPrintMode.value && !isEmbedded.value
  && ['slide', 'presenter'].includes($renderContext.value))

// 鼠标点选顶部圆点后，方向键继续交给 Slidev。通过 Tab 导航时保留焦点。
onSlideEnter(() => {
  if (!playing.value) return
  const marker = document.activeElement
  if (marker?.matches('.deck-progress__marker:not(:focus-visible)')) marker.blur()
})

function jump(id) {
  const target = slides.value.find(route => route.meta.slide.frontmatter.id === id)
  if (target && playing.value && !isDrawing.value) go(target.no)
}

function turnPage(event) {
  if (!playing.value || isDrawing.value || event.defaultPrevented) return
  if (event.target.closest('a, button, input, [role="link"]') || window.getSelection()?.toString()) return
  next()
}
</script>

<template>
  <section class="rag" :class="[frontmatter.view, frontmatter.tone, frontmatter.density,
    { night: ['cover', 'chapter', 'recap'].includes(frontmatter.view), still: !playing }]"
    :aria-label="frontmatter.title" :style="columns" @click="turnPage">
    <template v-if="frontmatter.view === 'cover'">
      <div class="cover-text">
        <p class="eyebrow">{{ frontmatter.topic }}</p>
        <h1><span>{{ frontmatter.acronym }}</span>{{ frontmatter.subtitle }}</h1>
        <div class="cover-line" />
        <slot />
        <small>{{ frontmatter.english }}</small>
      </div>
      <CoverArt />
    </template>

    <template v-else-if="frontmatter.view === 'chapter'">
      <p class="eyebrow">RAG 落地指南　／　第 {{ chapter.number }} 章</p>
      <div class="chapter-grid">
        <div>
          <div class="chapter-number">{{ chapter.number }}</div>
          <h1>{{ frontmatter.title }}</h1>
          <div class="chapter-intro"><slot /></div>
        </div>
        <nav class="chapter-links">
          <button v-for="entry in frontmatter.links" :key="entry.to" @click="jump(entry.to)">
            <b>{{ entry.label }}</b>
            <span>{{ entry.detail }}</span>
          </button>
        </nav>
      </div>
    </template>

    <template v-else>
      <header>
        <p class="eyebrow">
          <template v-if="frontmatter.view === 'recap'">RAG 落地指南　／　{{ frontmatter.topic }}</template>
          <template v-else>
            {{ chapter.number }}　／　{{ chapter.title }}
            <span v-if="frontmatter.topic && frontmatter.topic !== chapter.title">{{ frontmatter.topic }}</span>
          </template>
        </p>
        <h1>{{ frontmatter.title }}</h1>
        <p v-if="frontmatter.lead" class="lead">{{ frontmatter.lead }}</p>
      </header>
      <nav v-if="frontmatter.view === 'agenda'" class="agenda-links">
        <button v-for="item in chapters" :key="item.id" @click="jump(item.id)">
          <b>{{ item.number }}</b><strong>{{ item.title }}</strong>
          <span>{{ item.summary }}</span><em>{{ pad(item.no) }}</em>
        </button>
      </nav>
      <div v-else class="body-area" :class="{ split: $slots.right }">
        <div class="rag-copy"><slot /></div>
        <div v-if="$slots.right" class="rag-copy"><slot name="right" /></div>
      </div>
      <div v-if="$slots.bottom" class="conclusion"><slot name="bottom" /></div>
    </template>

    <footer v-if="frontmatter.view !== 'cover'">
      <button v-if="['chapter', 'recap'].includes(frontmatter.view)" @click="jump('agenda')">章节目录　↑</button>
      <div v-else class="source"><slot name="source">RAG 落地指南</slot></div>
      <span class="folio">{{ pad($page) }} / {{ slides.length }}</span>
    </footer>
  </section>
</template>
