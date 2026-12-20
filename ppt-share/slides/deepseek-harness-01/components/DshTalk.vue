<script setup>
import { SlideText, plainText } from '../lib/paragraphMarkdown.js'
import { ref, computed, watch, onBeforeUnmount, onMounted, nextTick } from 'vue'
import trace from '../lib/trace.json'
import LoopLab from './LoopLab.vue'
import SurfaceLab from './SurfaceLab.vue'
import ToolAtlas from './ToolAtlas.vue'
import TraceReplay from './TraceReplay.vue'
import LessonBody from './LessonBody.vue'
import FlowStage from './FlowStage.vue'
import HistoryStage from './HistoryStage.vue'
import '../style.css'
const props = defineProps({
  pages: { type: Array, required: true },
  page: { type: Number, required: true },
  step: { type: Number, required: true },
  active: { type: Boolean, default: true },
})
const emit=defineEmits(['seek','jump'])
const pageInfo=computed(() => props.pages[props.page - 1])
const v=computed(()=>pageInfo.value.view)
const n=computed(()=>Math.max(0,Math.min(Number(props.step)||0,pageInfo.value.clicks)))
const playing=ref(false), overlay=ref(''), zoom=ref(1), sheet=ref(), pic=ref(0)
const base=import.meta.env.BASE_URL
function src(i){return globalThis.__dshFigures?.[i] || base+'figures/'+i+'.png'}
const pictureTitle = computed(() => pageInfo.value.figures?.find(figure => figure.image === pic.value)?.label || pageInfo.value.title)
const titleLength = computed(() => plainText(pageInfo.value.title).length)
const chapters = computed(() => props.pages.flatMap((item, index) => {
  if (item.view === 'cover') return []
  const previous = props.pages[index - 1]
  if (previous?.view !== 'cover' && previous?.section === item.section) return []
  return [{ section: item.section, page: index + 1 }]
}))
const events=['ingest','results','compact'], tools=['tools','plugins','search'], loop=['loop','child','chat']
const flow=['cycle','linear','projection','toolflow','expand']
const timing={ingest:1150,results:1350,compact:2200,track:1550,cycle:1600,replace:1900,loop:1900,rebuild:1700}
let timer
function pause(){ clearTimeout(timer); playing.value=false }
function seek(i){pause();emit('seek',Math.max(0,Math.min(pageInfo.value.clicks,Number(i))))}
function schedule(){
  clearTimeout(timer)
  if(!playing.value || !props.active || n.value===pageInfo.value.clicks){pause();return}
  timer=setTimeout(()=>emit('seek',n.value+1),timing[v.value]||2200)
}
function play(){
  if(playing.value){pause();return}
  playing.value=true
  if(n.value===pageInfo.value.clicks)emit('seek',0)
  else schedule()
}
function show(id){
  pause();zoom.value=1
  if(typeof id==='number'){pic.value=id;overlay.value='img'}
  else overlay.value=id
  nextTick(()=>sheet.value?.focus({preventScroll:true}))
}
function key(e){
 if(!props.active)return
 if(overlay.value){
   if(e.key==='Escape'){e.preventDefault();overlay.value=''}
   e.stopPropagation()
 }else if(e.key==='Escape'||e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'||e.key==='PageUp') pause()
}
function jump(p){pause();overlay.value='';emit('jump',p)}
watch(n,schedule)
watch(()=>props.active,val=>{if(!val){pause();overlay.value=''}})
onMounted(()=>window.addEventListener('keydown',key,true))
onBeforeUnmount(()=>{pause();window.removeEventListener('keydown',key,true)})
function blur(e){if(e.target.closest('button')) e.target.closest('button').blur()}
</script>
<template>
<article class="dsh" :data-page="page" :data-step="n" @click.capture="blur">
  <div class="d-cover" v-if="v==='cover'">
    <div class="d-series"><SlideText :text="pageInfo.series" /></div>
    <h1><SlideText :text="pageInfo.heading" /></h1>
    <svg viewBox="0 0 495 530" width="495" height="530" aria-hidden="true">
      <defs><marker id="returnArrow" viewBox="0 0 10 10" refX="4.8" refY="5" markerWidth="2.5" markerHeight="2.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#81c9ff"/></marker></defs>
      <path d="M418 70V298Q418 375 341 375H113" fill="none" stroke="#81c9ff" stroke-width="59" stroke-linejoin="round" marker-end="url(#returnArrow)"/>
      <path d="M418 70V298Q418 375 341 375H113" fill="none" stroke="#d7f4ff" stroke-width="4" stroke-dasharray="27 670" class="pulse"/>
      <g fill="#ffe278"><circle cx="418" cy="49" r="11"/><circle cx="418" cy="14" r="5"/></g>
    </svg>
    <button class="begin" @click.stop="jump(2)"><SlideText :text="pageInfo.startLabel" label-only /></button>
  </div>
  <template v-else>
   <header class="d-mast"><button @click.stop="show('toc')"><SlideText :text="pages[0].series" label-only /></button><span v-if="pageInfo.section !== pageInfo.title"><SlideText :text="pageInfo.section" /></span></header>
   <h1 class="d-title" :style="{fontSize:titleLength>30?'36px':titleLength>24?'42px':'47px'}"><SlideText :text="pageInfo.title" /></h1>
   <div class="d-stage" @input="pause" @click="pause">
    <LoopLab v-if="loop.includes(v)" :mode="v" :step="n" :info="pageInfo" @seek="seek"/>
    <SurfaceLab v-else-if="events.includes(v)" :mode="v" :step="n" :info="pageInfo" :nodes="trace.nodes" @seek="seek"/>
    <ToolAtlas v-else-if="tools.includes(v)" :mode="v" :step="n" :info="pageInfo" @seek="seek"/>
    <TraceReplay v-else-if="v==='track'" :info="pageInfo" :timeline="trace.timeline" :step="n" @seek="seek"/>
    <HistoryStage v-else-if="['inject','replace','op','sources','rebuild'].includes(v)" :mode="v" :step="n" :info="pageInfo" @seek="seek"/>
    <FlowStage v-else-if="flow.includes(v)" :mode="v" :step="n" :info="pageInfo" @seek="seek"/>
    <LessonBody v-else :info="pageInfo" :step="n" :src="src" @show="show" @seek="seek"/>
   </div>
   <footer class="d-foot" @click.stop>
     <template v-if="pageInfo.clicks">
      <button class="gold" @click="play" :aria-label="playing?'暂停':n===pageInfo.clicks?'重播':'播放'">{{playing?'Ⅱ  暂停':n===pageInfo.clicks?'↻  重播':'▶  播放'}}</button>
      <button class="chev" @click="seek(n-1)" :disabled="n===0" aria-label="上一步">‹</button>
      <input type="range" aria-label="演示进度" min="0" :max="pageInfo.clicks" :value="n" @input="seek($event.target.value)" @change="$event.target.blur()" @keydown.stop />
      <button class="chev" @click="seek(n+1)" :disabled="n===pageInfo.clicks" aria-label="下一步">›</button>
      <span>{{n+1}} / {{pageInfo.clicks+1}}</span>
     </template>
     <button v-else @click="show('toc')">目录</button>
     <span style="flex:1"></span>
     <a v-if="pageInfo.credit" :href="pageInfo.credit.url" target="_blank" rel="noreferrer"><SlideText :text="pageInfo.credit.name" label-only /> ↗</a>
     <button @click="jump(page-1)" aria-label="上一页">←</button>
     <button @click="show('toc')" aria-label="目录">{{String(page).padStart(2,'0')}} / {{pages.length}}</button>
     <button @click="jump(page+1)" v-if="page<pages.length" aria-label="下一页">→</button>
     <button v-else @click="jump(1)">首页</button>
   </footer>
  </template>
  <aside class="d-overlay" v-if="overlay" ref="sheet" tabindex="-1" @click.stop @wheel.stop @pointerdown.stop>
    <div class="d-actions">
      <strong><SlideText :text="overlay==='img' ? pictureTitle : '目录'" /></strong>
      <template v-if="overlay==='img'">
       <button aria-label="缩小" @click="zoom=Math.max(1,zoom-.5)">−</button><button aria-label="还原大小" @click="zoom=1">{{zoom*100}}%</button>
       <button aria-label="放大" @click="zoom=Math.min(zoom+.5,7)">＋</button>
      </template>
      <button class="d-close" @click="overlay=''">关闭　×</button>
    </div>
    <section v-if="overlay==='img'" class="d-picture" :key="pic">
      <img :src="src(pic)" :alt="plainText(pictureTitle)" :style="{width:(zoom*100)+'%',height:(zoom*100)+'%'}" @click="zoom=zoom>1?1:2.5"/>
    </section>
    <section v-if="overlay==='toc'" class="d-all">
      <nav><button v-for="s in chapters" @click="jump(s.page)" :key="s.page"><SlideText :text="s.section" label-only /></button></nav>
      <div class="d-list"><button v-for="(s,i) in pages" :key="i" @click="jump(i+1)" :class="{gold:i===page-1}"><span>{{String(i+1).padStart(2,'0')}}</span> <SlideText :text="s.title" label-only /></button></div>
    </section>
  </aside>
</article>
</template>
