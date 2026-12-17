<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import info from './page.json'
import { chapters } from './lib/guide.js'
import { lessons, pad } from './lib/lessons.js'
import Cover from './components/Cover.vue'
import SystemDesign from './components/SystemDesign.vue'
import Architecture from './components/Architecture.vue'
import Production from './components/Production.vue'
import RefundLab from './components/RefundLab.vue'
import LimitsLab from './components/LimitsLab.vue'
import FieldGuide from './components/FieldGuide.vue'
import GuideReader from './components/GuideReader.vue'

const steps = ref(lessons.map(() => 0))
const visible = ref(1)
const modal = ref(null)
const contents = ref(null)
const progress = ref(0)
const views = [null, SystemDesign, SystemDesign, Architecture, Architecture, Production, Production, RefundLab, LimitsLab, FieldGuide, FieldGuide, FieldGuide, FieldGuide, LimitsLab, FieldGuide, FieldGuide]

function binding(n) {
  if(n===9 || n===14) return {mode:n===9?'loop':'gate'}
  if(n===8) return {step:steps.value[n-1]}
  return {page:n,step:steps.value[n-1]}
}
function open(mode,chapter=0) { modal.value={mode,chapter} }
function jump(n,s) {
  contents.value?.close()
  if(s!==undefined) steps.value[n-1]=s
  const id = '#section-'+n
  if(location.hash!==id) location.hash=id
  document.querySelector(id)?.scrollIntoView()
}
function keys(e) {
  if(modal.value||contents.value?.open||e.isComposing) return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') {e.preventDefault();open('search')}
}
function measure() {
  const height = document.documentElement.scrollHeight - innerHeight
  progress.value = Math.min(1, Math.max(0, scrollY / (height || 1)))
  const near = [...document.querySelectorAll('main > article')].filter(node=>node.getBoundingClientRect().top < innerHeight*.42)
  visible.value = progress.value>=.999 ? lessons.length : near.length || 1
}
onMounted(()=>{
  if(/^#section-\d+$/.test(location.hash)) document.querySelector(location.hash)?.scrollIntoView()
  measure()
  window.addEventListener('keydown',keys)
  window.addEventListener('scroll',measure,{passive:true})
  window.addEventListener('resize',measure)
})
onBeforeUnmount(()=>{
  window.removeEventListener('keydown',keys)
  window.removeEventListener('scroll',measure)
  window.removeEventListener('resize',measure)
})
</script>
<template>
  <div class="handbook">
    <header class="top">
      <div class="container nav">
        <button class="brand" @click="jump(1)">
          <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#4c46d6"/><path d="M10 12h6l9 16h5M10 28h6l9-16h5" stroke="#fff" stroke-width="2.8" stroke-linejoin="round"/><circle cx="10" cy="12" r="3" fill="white"/><circle cx="10" cy="28" r="3" fill="#b2fff0"/><circle cx="30" cy="12" r="3" fill="white"/><circle cx="30" cy="28" r="3" fill="#b2fff0"/></svg>
          智能体工程手册
        </button>
        <nav aria-label="内容"><button class="nav-active" @click="contents.showModal()">章节目录</button><button @click="open('read')">中文译文</button><button @click="open('check')">上线自查</button></nav>
        <div class="tools"><button @click="open('search')" aria-label="搜索全文"><svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>搜索 <kbd>Ctrl K</kbd></button>
        <a :href="info.sourceUrl" target="_blank" rel="noopener noreferrer">英文原文 ↗</a></div>
      </div>
      <div class="reading" :style="{transform:'scaleX('+progress+')'}"></div>
    </header>
    <main class="container">
      <article id="section-1"><Cover @jump="jump" /></article>
      <article v-for="l in lessons.slice(1)" :key="l.number" :id="'section-'+l.number" class="topic">
        <div class="pagehead">
          <div><p class="kicker">{{pad(l.number-1)}}　{{l.unit}}</p><h2>{{l.title}}</h2></div>
          <div class="sources">
            <button v-if="l.number===8" class="read-source" @click="open('read',4)">§4 工具设计 ↗</button>
            <button class="read-source" @click="open('read',l.chapter)">译文 §{{l.chapter}}　{{chapters[l.chapter-1]}} ↗</button>
          </div>
        </div>
        <component :is="views[l.number-1]" v-bind="binding(l.number)" @seek="steps[l.number-1]=$event" @open="open" @jump="jump"/>
      </article>
    </main>
    <footer class="container row spread">
      <span>中文翻译与图解　·　示例均为本地模拟</span>
      <button class="go" @click="jump(1)">回到顶部 ↑</button>
    </footer>
    <dialog ref="contents" class="directory">
      <div class="row spread"><h2>章节目录</h2><button class="go" @click="contents.close()">关闭</button></div>
      <div class="chapters"><button v-for="l in lessons" :key="l.number" :aria-current="visible===l.number?'page':undefined" @click="jump(l.number)"><i>{{l.number===1?'序':pad(l.number-1)}}</i>{{l.title}}</button></div>
      <p class="note">图解按学习顺序编排。中文译文保留英文指南的 20 章结构，示例均为本地模拟。</p>
    </dialog>
    <GuideReader v-if="modal" :mode="modal.mode" :chapter="modal.chapter" @close="modal=null"/>
  </div>
</template>
