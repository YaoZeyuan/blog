<script setup>
import {computed} from 'vue'
const props=defineProps({step:Number,n:Number,mode:String})
const emit=defineEmits(['choose'])
const k=computed(()=>props.n?props.n-5:[1,0,-2,0][props.step])
const two=computed(()=>props.step===3)
const template=[1,-1,2,0]
const factors=computed(()=>props.step===2?[1,2,-1,3]:[1,2,-1,0])
</script>
<template>
 <div class="stage" v-if="mode==='rows'">
   <p class="sub">一个列向量乘一个行向量。左边的每个倍数乘右边一整行。</p>
   <div class="fill">
     <div class="demo-block">
      <div class="matrix-grid vertical"><span class="sky" v-for="w in factors" :key="w">{{w}}</span></div>×
      <div class="matrix-grid four"><span class="gold" v-for="v in template" :key="v">{{v}}</span></div>=
      <div class="matrix-grid four">
        <template v-for="(w,i) in factors" :key="w"><span v-for="v in template" :key="v" :class="{'green':v*w!==0}">{{step===0 && i>0 ? '·':w*v}}</span></template>
      </div>
     </div>
   </div>
   <p class="caption">{{['第一行照抄模板。第二行、第三行分别会是什么？','8 个数就能写出 16 格。所有行都沿用同一个方向，这个调整量的秩是 1。','最后一行的倍数由 0 换成 3。若模板也没有零，秩为 1 就能改到全部 16 格。'][step]}}</p>
 </div>
 <div v-else class="stage">
   <p class="sub">第一行保持 [1, 0]。第二行要得到 [0, 1]，可以选多大的倍数？</p>
   <div class="fill">
    <div v-if="!two" class="lab-slider" style="justify-content:center;margin-bottom:44px">
     <label for="factor">倍数 k</label><span>−3</span>
     <input id="factor" type="range" min="-3" max="3" step=".5" :value="k" @input="emit('choose',Number($event.target.value)+5)" @click.stop @change="$event.target.blur()"/>
     <span>3</span>
    </div>
    <div class="demo-block">
      <b class="sky">{{k}}</b> × [1, 0] <template v-if="two"><b class="gold">+ 1 × [0, 1]</b></template> =
      <b :class="two?'green':'coral'">[{{k}}, {{two?1:0}}]</b>
      <span class="muted">目标 [0, 1]</span>
    </div>
    <div class="foot-test">{{two?'两个模板能分别控制两个位置。':'无论 k 取什么值，第二个数都是 k × 0。'}}</div>
   </div>
   <p class="caption">{{['拖动滑块。只用同一行的倍数，你能把 1 从左边挪到右边吗？','乘以 0 能让第一格归零，第二格仍然是 0。','负数能反转方向，却不能得到一个独立的新方向。','增加第二个独立模板就能做到。生成全部行所需的最少独立模板数，叫作秩。'][step]}}</p>
 </div>
</template>
<style scoped>
.lecture .four{grid-template-columns:repeat(4,70px)}
.lecture .matrix-grid span{height:63px}
</style>
