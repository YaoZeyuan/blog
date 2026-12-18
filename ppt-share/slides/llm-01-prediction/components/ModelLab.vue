<script setup>
import {computed} from 'vue'
const p=defineProps({mode:String,step:Number,n:Number})
const emit=defineEmits(['choose'])
const x=computed(()=>p.n?p.n-5:[2,-1,1][p.step]??1)
const norm=computed(()=>p.n?p.n===2:p.step===2)
const weights=[[.1,.1,.7,.1],[.5,.2,.2,.1]]
const labels=['中国','的','首都','是']
const query=computed(()=>p.n?p.n-1:p.step===2?1:0)
const bill=[['每块的注意力投影',41943040,4],['每块的前馈投影',176160768,3]]
</script>
<template>
 <div v-if="mode==='matrix'" class="stage">
   <div class="kicker"><p class="sub">输入固定为 (2, 4)，每一行系数算出一个输出。</p>
   <div class="choices" v-if="step"><button @click="emit('choose',1)" :aria-pressed="!norm">原权重</button><button @click="emit('choose',2)" :aria-pressed="norm">行化简后</button></div></div>
   <div class="fill">
    <div class="demo-block" v-if="!step"><div>第一行　<span class="sky">2 × 2 + 0 × 4</span></div><div>第二行　<span class="green">0 × 2 + 0.5 × 4</span></div></div>
    <div class="demo-block" v-else>
     <div class="matrix-grid"><span class="sky">{{norm?1:2}}</span><span>0</span><span>0</span><span class="green">{{norm?1:0.5}}</span></div>
     <b>×</b><div class="matrix-grid vertical"><span>2</span><span>4</span></div>
     <b>=</b><div class="matrix-grid vertical"><span class="sky">{{norm?2:4}}</span><span class="green">{{norm?4:2}}</span></div>
    </div>
    <div v-if="step" class="foot-test">{{norm?'第一行除以 2，第二行乘以 2。两个输出都变了。':'第一行把输入放大两倍，第二行把输入减半。'}}</div>
   </div>
   <p class="caption">{{['把系数收集成一张表，你会怎么排？','如果把主对角线都化成 1，再输入同一对数字呢？','解方程时等号右边也跟着变。直接替换模型权重，会改变输出。'][step]}}</p>
 </div>
 <div v-else-if="mode==='focus'" class="stage">
   <div class="kicker"><p class="sub">把“是”这个位置的查询 Q 与四个位置的键 K 逐一匹配。</p>
   <div v-if="step" class="choices"><button v-for="(t,i) in ['查询一','查询二']" :key="i" :aria-pressed="query===i" @click="emit('choose',i+1)">{{t}}</button></div></div>
   <div class="fill">
    <div v-for="(t,i) in labels" :key="i" class="match-line">
      <b>{{t}}</b><span class="muted">K{{i+1}}</span>
      <div class="step-bar"><i class="sky" :style="{width:(step?weights[query][i]*100:0)+'%'}"/></div>
      <b>{{step?weights[query][i]*100+'%':'？'}}</b><span class="green">V{{i+1}}</span>
    </div>
   </div>
   <p class="caption">{{!step?'每个位置还提供一份内容 V。最后一行能用到哪几份？':'注意力把匹配分数变成权重，再按这些权重混合四份 V。蓝条是本次计算的示例权重。'}}</p>
 </div>
 <div v-else-if="mode==='relu'" class="stage">
  <div class="lab-slider"><label for="sx">输入 x　<b class="gold">{{x}}</b></label><input aria-label="输入 x" id="sx" type="range" min="-4" max="4" :value="x" @input="emit('choose',5+Number($event.target.value))"><span class="hint">ReLU 将负数置零，保留非负数。</span></div>
  <div class="fill">
    <table class="values"><thead><tr><th>运算</th><th>第一步</th><th>中间结果</th><th>输出</th></tr></thead><tbody>
      <tr><td>两次相乘</td><td>2 × {{x}}</td><td>{{2*x}}</td><td class="sky">3 × {{2*x}} = {{6*x}}</td></tr>
      <tr><td>中间插入 ReLU</td><td>2 × {{x}}</td><td>ReLU({{2*x}}) = {{Math.max(0,2*x)}}</td><td class="gold">3 × {{Math.max(0,2*x)}} = {{Math.max(0,6*x)}}</td></tr>
    </tbody></table>
    <p class="foot-test">{{x<0?'负输入时，一条路径输出负数，另一条输出 0。':'只看非负输入，两条路径恰好相同。'}}</p>
  </div>
  <p class="caption">{{step===2?'一个固定乘数，能让 1 变成 6，同时让 −1 变成 0 吗？':'第一条路径可以合并为 6x。第二条路径也能合并吗？'}}</p>
 </div>
 <div v-else class="stage">
   <p class="sub">Llama 3.1 8B 有 32 个 Transformer 块。这里按逻辑投影统计主要权重。</p>
   <div class="fill">
    <table class="values compact"><thead><tr><th>统计范围</th><th>主要矩阵数</th><th>参数量</th></tr></thead>
    <tbody><tr v-for="[name,v,k] in bill" :key="name"><td>{{name}}</td><td>{{k}}</td><td>{{v.toLocaleString('en-US')}}</td></tr>
    <tr v-if="step"><td>32 个块的投影合计</td><td>32 × 7 = 224</td><td>约 69.8 亿</td></tr>
    <tr v-if="step>1"><td>词嵌入、输出投影和归一化</td><td>另有 2 张矩阵和若干向量</td><td>约 10.5 亿</td></tr>
    <tr v-if="step>1" class="total"><td>全模型</td><td>226 张主要矩阵</td><td>约 80.3 亿</td></tr></tbody></table>
   </div>
   <p class="caption">{{['一块含七张主要矩阵。这里面哪一部分的参数更多？','三个投影可以读取同一份输入，224 张矩阵要按顺序执行 224 层吗？','1T 表示一万亿个参数。仅凭总数无法推断模型有多少层。'][step]}}</p>
 </div>
</template>
<style scoped>
.match-line{display:grid;align-items:center;grid-template-columns:100px 90px 1fr 88px 60px;gap:24px;min-height:73px}
</style>
