<script setup>
const props=defineProps({cells:Array, label:String, size:{type:Number,default:51}, target:Array, frozen:Boolean})
function tint(v,i,j) {
  if(props.target && v!==props.target[i][j])return 'miss'
  if(props.frozen)return 'frozen-cell'
  return v===0?'empty':v>0?'positive':'negative'
}
</script>
<template>
  <div class="matrix" :style="{'--side':size+'px'}" role="img" :aria-label="label+' '+cells.map(row=>row.join(' ')).join('，')">
    <div v-for="(row,i) in cells" :key="i" class="mat-row">
      <span v-for="(v,j) in row" :key="j" :class="tint(v,i,j)">{{v<0?'−'+(-v):v}}</span>
    </div>
  </div>
</template>
<style scoped>
.matrix {display:inline-grid;gap:4px;vertical-align:middle;font-weight:600}
.mat-row {display:flex;gap:4px}
.mat-row span {width:var(--side);height:var(--side);display:grid;place-items:center;font-size:calc(var(--side) * .49);transition:background .2s ease}
.frozen-cell {background:#2b3a49;color:#c5d1db}
.positive {background:#234e6b;color:#baebff}
.negative {background:#5c4531;color:var(--gold)}
.empty {background:#182633;color:#95a8b7}
.miss {outline:2px dashed var(--coral);outline-offset:-3px;background:#422925;color:var(--coral)}
</style>
