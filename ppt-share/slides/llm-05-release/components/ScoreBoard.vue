<script setup>
import { snapshots,candidate } from '../lib/experiment.mjs'
defineProps({level:Number})
</script>
<template>
  <table class="values compact scores">
    <thead><tr><th>版本</th><th>训练集平均损失</th><th>事实正确 / 100</th><th>同时通过 / 100</th><th>评审结论</th></tr></thead>
    <tbody>
      <tr v-for="r in snapshots" :key="r.epoch" :class="{winner:level>=3&&r===candidate}">
        <td>{{r.name}}</td><td>{{r.loss.toFixed(2)}}</td>
        <td :class="{'coral':level>=1&&r.facts<snapshots[0].facts}"><span v-if="level>=1" class="reveal">{{r.facts}}</span><span v-else class="muted">？</span></td>
        <td><span v-if="level>=2" class="reveal">{{r.both}}</span><span v-else class="muted">？</span></td>
        <td v-if="level<1" class="muted">待评</td>
        <td v-else-if="r.epoch===0" class="muted">事实门槛</td>
        <td v-else-if="r.facts<snapshots[0].facts" class="coral">事实退步</td>
        <td v-else-if="level<3" class="sky">达到门槛</td>
        <td v-else>{{r===candidate?'入选':'未入选'}}</td>
      </tr>
    </tbody>
  </table>
</template>
<style scoped>
.scores {table-layout:fixed}
.scores th:first-child {width:16%}
.scores .winner {color:var(--gold);background:#282819;font-weight:700}
.scores .winner td:first-child {padding-left:8px}
.scores .winner td:last-child {padding-right:8px}
</style>
