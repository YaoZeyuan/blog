<script setup>
import {snapshots} from '../lib/experiment.mjs'
const pts = snapshots.map(r => ({...r, x:78+r.epoch*151, y:227-r.loss*154}))
</script>

<template>
  <figure class="trend">
    <figcaption>同一训练集上的平均损失</figcaption>
    <svg viewBox="0 0 750 290" role="img" aria-label="训练集平均损失从原模型的 1.10 降到第 4 轮的 0.25">
      <g v-for="v in [0,0.5,1]" :key="v" :transform="'translate(0,'+(227-v*154)+')'">
        <path d="M47 0 H725" stroke="#334252" stroke-width="1"/>
        <text x="31" y="7" text-anchor="end" fill="#abbccc" style="font-size:19px">{{v}}</text>
      </g>
      <polyline :points="pts.map(r=>r.x+','+r.y).join(' ')" fill="none" stroke="#ffe278" stroke-width="4" stroke-linejoin="round"/>
      <g v-for="p in pts" :key="p.name">
        <circle :cx="p.x" :cy="p.y" r="7" fill="#ffe278" stroke="#0d141c" stroke-width="2"/>
        <text :x="p.x" :y="p.y-18" text-anchor="middle" fill="#ffe278" style="font-size:26px;font-weight:700">{{p.loss.toFixed(2)}}</text>
        <text :x="p.x" y="266" text-anchor="middle" fill="#e4ebf0" style="font-size:22px">{{p.name}}</text>
      </g>
    </svg>
  </figure>
</template>

<style scoped>
.trend {margin:0}
.trend figcaption {font-size:23px;color:var(--muted)}
.trend svg {width:100%;display:block;margin-top:8px}
</style>
