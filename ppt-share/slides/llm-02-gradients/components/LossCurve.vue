<script setup>
defineProps({step:Number,mode:String,n:Number})
</script>
<template>
  <div class="stage">
    <p class="sub">目标值为 20，损失 L = (预测值 − 20)² ÷ 2</p>
    <svg viewBox="0 0 1080 340" style="width:100%;height:334px;font-size:24px">
      <path d="M100 274H976 M100 175H976" fill="none" stroke="#587184" stroke-dasharray="6 6"/>
      <path d="M156 49 Q540 499 924 49" fill="none" stroke="#81c9ff" stroke-width="4"/>
      <g fill="#abbccc"><text x="27" y="182">L=2</text><text x="27" y="282">L=0</text>
      <text x="960" y="318">预测值</text></g>
      <g v-for="(x,i) in [284,540,796]" :key="x" fill="#f3f6fa" text-anchor="middle">
        <circle :cx="x" :cy="i===1 ? 274 : 174" r="9" :fill="i===1?'#a4e5ae':'#ffe278'"/>
        <text :x="x" y="318">{{18+2*i}}</text>
        <path :d="'M'+x+' 187 V282'" v-if="i!==1" stroke="#abbccc" stroke-dasharray="3 6"/>
        <text v-if="step && i!==1" :x="x" y="123" fill="#ffe278" font-size="32">{{i===0?'向右增大 →':'← 向左减小'}}</text>
      </g>
    </svg>
    <p class="caption">{{['日志只写了 loss = 2。应该调高预测值，还是调低？','同一个损失值，下降方向恰好相反。还需要知道预测值落在哪一侧。','要进一步找到权重的调整方向，还得知道输入和权重是怎样算出预测值的。'][step]}}</p>
  </div>
</template>
