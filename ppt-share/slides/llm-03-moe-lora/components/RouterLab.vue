<script setup>
import {computed} from 'vue'
const props=defineProps({step:Number,mode:String,n:Number})
const emit=defineEmits(['choose'])
const routing=computed(()=>props.mode==='paths')
const gate=computed(()=>props.mode==='gate')
const a=computed(()=>props.n ? (props.n-1)/100 : (gate.value?[.75,.875,.95][props.step]:.75))
const y=computed(()=>2+8*a.value)
const grad=computed(()=>y.value-9)
const fmt=x=>Number(x.toFixed(4))
</script>
<template>
 <div v-if="routing" class="stage">
   <p class="sub">保留注意力层。把前馈网络换成 4 个专家，每个位置选 2 个。</p>
   <div class="fill">
     <div class="paths" v-for="(token,i) in ['是','北京']" :key="token">
       <b>{{token}}</b><span class="muted">注意力 → 路由</span>
       <span v-for="(letter,j) in 'ABCD'" :key="j" :class="step>i && j%2===i?'selected':'other'">{{letter}}</span>
       <span :class="{'other':step<=i}">→ 加权合并</span>
     </div>
   </div>
   <p class="caption">{{['两个位置都要经过这一层。它们会用到同一批专家吗？','“是”选了 A 和 C。只看这行，能知道 B 这批有没有工作吗？','第二个位置选了 B 和 D。两行合起来，四个专家都参与了。'][step]}}</p>
 </div>
 <div v-else class="stage">
   <div class="kicker">
     <p class="sub">只看“是”这个位置，目标为 9</p>
     <label class="lab-slider" v-if="gate">A 的权重 <input type="range" aria-label="A 的权重" min="50" max="100" step="0.5" :value="a*100" @input="emit('choose',1+Number($event.target.value))" @click.stop @change="$event.target.blur()"/></label>
     <span v-else class="sky">本次路由记录　A、C</span>
   </div>
   <div class="fill">
     <table class="values compact"><thead><tr><th>专家</th><th>输出</th><th>门权重</th><th>加权值</th><th>传给专家输出的梯度</th></tr></thead>
     <tbody><tr v-for="(v,i) in [a,1-a]" :key="i">
       <td>{{i?'C':'A'}}</td><td>{{i?2:10}}</td><td class="sky">{{fmt(v)}}</td><td>{{fmt((i?2:10)*v)}}</td>
       <td class="gold">{{gate || step>=2+i ? fmt(v*grad) : '？'}}</td>
     </tr></tbody></table>
     <div class="kicker results"><span>合并输出　<b class="sky">{{fmt(y)}}</b></span>
     <span>半平方损失　{{fmt(grad*grad/2)}}</span><span>下游梯度　<b class="gold">{{gate||step ? fmt(grad):'？'}}</b></span></div>
   </div>
   <p v-if="gate" class="caption">保持 A、C 不变，A 的权重每增加 0.01，合并输出就增加 0.08。试着让输出等于 9。</p>
   <p v-else class="caption">{{['合并输出比目标少 1。损失对这个输出的梯度是多少？','沿着前向的乘法返回去。专家 A 的输出增大一点，合并值会增大多少？','回传给 A 的梯度是 −1 × 0.75。现在试试 C。','只看这枚 token 的任务损失，B 和 D 没有通过这条路径收到梯度。'][step]}}</p>
 </div>
</template>
<style scoped>
.paths{display:grid;grid-template-columns:110px 200px repeat(4,115px) 1fr;gap:25px;min-height:136px;align-items:center;text-align:center;font-size:27px}
.paths span{padding:12px 0}.selected{border-bottom:3px solid var(--sky);color:var(--sky);background:#193245}
.other{color:#7e93a6;border-bottom:2px dotted #374858}.results{margin-top:36px;font-size:29px}
</style>
