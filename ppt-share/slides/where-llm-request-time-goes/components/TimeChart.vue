<script setup>
import { computed } from 'vue'
import { pct, budget } from '../lib/timing.mjs'
const props = defineProps({
  rows:Array, end:{type:Number,default:budget}, start:{type:Number,default:0},
  mode:{type:String,default:'stages'}, marks:Boolean, compact:Boolean,
  cutoff:{type:Number,default:Infinity}, divisions:{type:Number,default:5},
})
const axis = computed(()=>Array.from({length:props.divisions+1},(_,i)=>props.start+(props.end-props.start)*i/props.divisions))
const x = t => pct(t,props.end,props.start)
function parts(r) {
  if(props.mode==='first') return [['first',r.ttft],['stream',r.span]]
  if(props.mode==='gaps') return r.gaps.map(t=>[t>r.mean?'wait':'stream',t])
  return r.segments
}
</script>
<template>
  <div class="timechart" :class="{shorter:compact}">
    <div class="chart-row chart-scale">
      <span class="hint">ms</span>
      <div class="chart-lane">
        <span v-for="v in axis" :key="v" :style="{left:x(v)}">{{v}}</span>
      </div>
    </div>
    <div v-for="r in rows" :key="r.id" class="chart-row">
      <b>{{r.id}}</b>
      <div class="chart-lane">
        <i class="gridline" v-for="v in axis" :key="v" :style="{left:x(v)}"/>
        <div class="paint" :style="{clipPath: cutoff<end ? 'inset(0 '+(100-parseFloat(x(cutoff)))+'% 0 0)' : 'none'}">
          <div v-for="([kind,span],idx) in parts(r)" :key="idx" :class="'seg-'+kind" :style="{width:pct(span,end-start)}">
            <b v-if="!compact && (mode==='gaps'||(!marks&&span/(end-start)>=0.09))">{{span}}</b>
          </div>
        </div>
        <template v-if="marks">
          <i v-for="t in r.tokens.filter(t=>t<=cutoff)" :key="t" class="tick" :style="{left:x(t)}"/>
        </template>
      </div>
    </div>
  </div>
</template>
<style scoped>
.timechart {margin-right:23px}
.chart-row {display:grid;grid-template-columns:64px 1fr;align-items:center;height:72px}
.chart-row>b {font-size:27px}
.chart-lane {position:relative;height:38px;background:#182633}
.chart-scale {height:37px}
.chart-scale .chart-lane {height:28px;background:none}
.chart-scale .chart-lane span {position:absolute;font-size:19px;color:var(--muted);transform:translateX(-50%)}
.gridline,.tick {position:absolute;top:-10px;bottom:-10px;width:1px;background:var(--line)}
.tick {top:-5px;bottom:-5px;width:4px;margin-left:-2px;background:var(--paper);box-shadow:0 0 0 1px var(--base)}
.paint {display:flex;width:100%;height:100%;position:relative;color:var(--ink);text-align:center;font-size:23px;line-height:38px}
.paint > div {flex-shrink:0}
.shorter .chart-row {height:31px}
.shorter .chart-row>b {font-size:21px}
.shorter .chart-lane {height:15px}
.shorter .gridline {top:-7px;bottom:-7px}
.shorter .chart-scale .chart-lane {height:27px}
.shorter .tick {width:3px;top:-3px;bottom:-3px}
</style>
