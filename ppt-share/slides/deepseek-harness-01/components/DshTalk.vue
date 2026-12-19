<script setup>
import { ref, computed, watch, onBeforeUnmount, onMounted, nextTick } from 'vue'
import pages from '../lib/pages.json'
import lines from '../lib/manuscript.json'
import trace from '../lib/trace.json'
import LoopLab from './LoopLab.vue'
import SurfaceLab from './SurfaceLab.vue'
import ToolAtlas from './ToolAtlas.vue'
import TraceReplay from './TraceReplay.vue'
import LessonBody from './LessonBody.vue'
import FlowStage from './FlowStage.vue'
import HistoryStage from './HistoryStage.vue'
import '../style.css'
const props=defineProps({page:Number,step:Number,active:{type:Boolean,default:true}})
const emit=defineEmits(['seek','jump'])
const pageInfo=computed(()=>pages[props.page-1])
const v=computed(()=>pageInfo.value.view)
const n=computed(()=>Math.max(0,Math.min(Number(props.step)||0,pageInfo.value.max)))
const playing=ref(false), overlay=ref(''), zoom=ref(1), sheet=ref(), pic=ref(0)
const base=import.meta.env.BASE_URL
function src(i){return globalThis.__dshFigures?.[i] || base+'figures/'+i+'.png'}
const manuscript=computed(()=>Object.entries(lines).filter(([k])=>+k>=pageInfo.value.start && +k<=pageInfo.value.end).map(([k,t])=>[k,t.split(/(https?:\/\/[^\s]+)/g)]))
const chapters=computed(()=>pages.map((p,i)=>({...p,i})).filter((p,i)=>i===0||p.sec!==pages[i-1].sec||i===1))
const events=['ingest','results','compact'], tools=['tools','plugins','search'], loop=['loop','child','chat']
const flow=['cycle','linear','projection','inject','replace','op','sources','rebuild','toolflow','expand']
const timing={ingest:1150,results:1350,compact:2200,track:1550,cycle:1600,replace:1900,loop:1900,rebuild:1700}
let timer
function pause(){ clearTimeout(timer); playing.value=false }
function seek(i){pause();emit('seek',Math.max(0,Math.min(pageInfo.value.max,Number(i))))}
function schedule(){
  clearTimeout(timer)
  if(!playing.value || !props.active || n.value===pageInfo.value.max){pause();return}
  timer=setTimeout(()=>emit('seek',n.value+1),timing[v.value]||2200)
}
function play(){
  if(playing.value){pause();return}
  playing.value=true
  if(n.value===pageInfo.value.max)emit('seek',0)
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
    <div class="d-series">DeepSeek Harness <span>解析1️⃣</span></div>
    <h1>从回车发送到响应，<br/>中间发生了什么</h1>
    <svg viewBox="0 0 495 530" width="495" height="530" aria-hidden="true">
      <defs><marker id="returnArrow" viewBox="0 0 10 10" refX="4.8" refY="5" markerWidth="2.5" markerHeight="2.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#81c9ff"/></marker></defs>
      <path d="M418 70V298Q418 375 341 375H113" fill="none" stroke="#81c9ff" stroke-width="59" stroke-linejoin="round" marker-end="url(#returnArrow)"/>
      <path d="M418 70V298Q418 375 341 375H113" fill="none" stroke="#d7f4ff" stroke-width="4" stroke-dasharray="27 670" class="pulse"/>
      <g fill="#ffe278"><circle cx="418" cy="49" r="11"/><circle cx="418" cy="14" r="5"/></g>
    </svg>
    <button class="begin" @click.stop="jump(2)">开始分享　→</button>
  </div>
  <template v-else>
   <header class="d-mast"><button @click.stop="show('toc')">DeepSeek Harness 解析1️⃣</button><span>{{pageInfo.sec}}</span></header>
   <h1 class="d-title" :style="{fontSize:pageInfo.title.length>30?'36px':pageInfo.title.length>24?'42px':'47px'}">{{pageInfo.title}}</h1>
   <div class="d-stage" @input="pause" @click="pause">
    <LoopLab v-if="loop.includes(v)" :mode="v" :step="n" :lines="lines" @seek="seek"/>
    <SurfaceLab v-else-if="events.includes(v)" :mode="v" :step="n" :nodes="trace.nodes" @seek="seek"/>
    <ToolAtlas v-else-if="tools.includes(v)" :mode="v" :step="n" :lines="lines" @seek="seek"/>
    <TraceReplay v-else-if="v==='track'" :timeline="trace.timeline" :step="n" @seek="seek"/>
    <HistoryStage v-else-if="['inject','replace','op','sources','rebuild'].includes(v)" :mode="v" :step="n" :lines="lines" @seek="seek"/>
    <FlowStage v-else-if="flow.includes(v)" :mode="v" :step="n" :lines="lines" @seek="seek"/>
    <LessonBody v-else :info="pageInfo" :step="n" :lines="lines" :src="src" @show="show" @seek="seek"/>
   </div>
   <footer class="d-foot" @click.stop>
     <template v-if="pageInfo.max">
      <button class="gold" @click="play" :aria-label="playing?'暂停':n===pageInfo.max?'重播':'播放'">{{playing?'Ⅱ  暂停':n===pageInfo.max?'↻  重播':'▶  播放'}}</button>
      <button class="chev" @click="seek(n-1)" :disabled="n===0" aria-label="上一步">‹</button>
      <input type="range" aria-label="演示进度" min="0" :max="pageInfo.max" :value="n" @input="seek($event.target.value)" @change="$event.target.blur()" @keydown.stop />
      <button class="chev" @click="seek(n+1)" :disabled="n===pageInfo.max" aria-label="下一步">›</button>
      <span>{{n+1}} / {{pageInfo.max+1}}</span>
     </template>
     <button v-else @click="show('toc')">目录</button>
     <span style="flex:1"></span>
     <button v-if="pageInfo.images?.length" @click="show(pageInfo.images[0])">原图</button>
     <button @click="show('notes')">原稿</button>
     <button @click="jump(page-1)" aria-label="上一页">←</button>
     <button @click="show('toc')" aria-label="目录">{{String(page).padStart(2,'0')}} / {{pages.length}}</button>
     <button @click="jump(page+1)" v-if="page<pages.length" aria-label="下一页">→</button>
     <button v-else @click="jump(1)">首页</button>
   </footer>
  </template>
  <aside class="d-overlay" v-if="overlay" ref="sheet" tabindex="-1" @click.stop @wheel.stop @pointerdown.stop>
    <div class="d-actions">
      <strong>{{overlay==='img'?'原图':overlay==='notes'?'原稿':'目录'}}</strong>
      <template v-if="overlay==='img'">
       <button v-for="(it,i) in pageInfo.images" :key="it" :class="{gold:it===pic}" @click="show(it)">图 {{i+1}}</button>
       <button @click="zoom=Math.max(1,zoom-.5)">−</button><button @click="zoom=1">{{zoom*100}}%</button>
       <button @click="zoom=Math.min(zoom+.5,7)">＋</button>
      </template>
      <button class="d-close" @click="overlay=''">关闭　×</button>
    </div>
    <section v-if="overlay==='img'" class="d-picture" :key="pic">
      <img :src="src(pic)" :style="{width:(zoom*100)+'%',height:(zoom*100)+'%'}" @click="zoom=zoom>1?1:2.5"/>
    </section>
    <section v-if="overlay==='toc'" class="d-all">
      <nav><button v-for="s in chapters.slice(1)" @click="jump(s.i+1)" :key="s.i">{{s.sec}}</button></nav>
      <div class="d-list"><button v-for="(s,i) in pages" :key="i" @click="jump(i+1)" :class="{gold:i===page-1}"><span>{{String(i+1).padStart(2,'0')}}</span> {{s.title}}</button></div>
    </section>
    <section class="d-notes" v-if="overlay==='notes'">
     <p v-for="[id,segments] in manuscript" :key="id"><template v-for="(seg,k) in segments" :key="k"><a v-if="k%2" :href="seg" target="_blank" rel="noreferrer">{{seg}}</a><template v-else>{{seg}}</template></template></p>
    </section>
  </aside>
</article>
</template>
