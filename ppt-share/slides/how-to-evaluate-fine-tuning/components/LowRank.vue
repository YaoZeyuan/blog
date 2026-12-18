<script setup>
import {ref,watch,computed} from 'vue'
import MatrixCells from './MatrixCells.vue'
import {independent,firstRow,shared,rowVector,column} from '../lib/experiment.mjs'
import {useRoom} from '../lib/room.js'
const props=defineProps({page:Number,step:Number})
const updateImage=import.meta.env.BASE_URL+'update.jpg'
const original=[[3,1,0,2],[0,1,2,1],[1,2,0,1],[2,3,1,0]]
const target=independent(4)
const rank=ref(1)
watch(()=>props.step,s=>{rank.value=s===4?4:1},{immediate:true})
const {relay}=useRoom(props,v=>{if([1,2,3,4].includes(v))rank.value=v})
function change(v){rank.value=v;relay(v)}
const approximation=computed(()=>independent(rank.value))
</script>

<template>
  <div v-if="page===4 && step===0" class="stage">
    <p class="sub">第一讲的最后一步，优化器根据梯度更新权重。</p>
    <div class="fill"><div class="recap">
      <img :src="updateImage" width="856" height="388" alt="上一讲的神经网络参数更新画面">
      <div><h2>训练目标怎么选？</h2>
        <p>有示范回答，可以做 <b class="gold">SFT</b>。</p>
        <p>有一对回答和胜负标签，可以考虑 <b class="gold">DPO</b>。</p></div>
    </div></div>
    <p class="caption">这次用 SFT 学示范回答。接下来还得选，哪些参数可以改？</p>
  </div>
  <div v-else-if="page===4" class="stage">
    <p class="sub">{{step===1?'全量微调允许更新模型的全部权重。放大其中一层，看看它的权重矩阵 W。':'LoRA 冻结原矩阵 W，在选中的层旁边加两块可训练的小矩阵 B 和 A。'}}</p>
    <div class="fill">
      <div class="formula">
        <figure><MatrixCells label="原权重" :cells="original" :frozen="step>1"/><figcaption :class="step>1?'muted':'sky'">{{step===1?'W 可更新':'W 冻结'}}</figcaption></figure>
        <template v-if="step>1">
          <span class="sign">+</span>
          <figure><MatrixCells label="列向量 B" :cells="column"/><figcaption class="sky">B</figcaption></figure>
          <span class="sign">×</span>
          <figure><MatrixCells label="行向量 A" :cells="rowVector"/><figcaption class="sky">A</figcaption></figure>
        </template>
        <div class="explain">
          <template v-if="step===1"><h2 class="sky">这层有 16 个权重</h2><p>每个格子都可以单独调整。</p></template>
          <template v-else-if="step===2"><h2 class="sky">只更新 8 个数</h2><p>一列乘一行，得到调整量。</p></template>
          <template v-else><h2 class="gold">同一个输入 x</h2><p>原分支算 Wx，新增分支算 B(Ax)。两项相加得到输出。</p></template>
        </div>
      </div>
    </div>
    <p class="caption">{{['','每层都这样训练时，需要为大量参数保存梯度和优化器状态。','冻结 W 可以省下它的参数梯度和优化器状态。原模型和中间计算仍然占显存。','梯度仍沿相关计算路径回传，优化器只更新 A 和 B。这里省略了缩放系数。'][step]}}</p>
  </div>
  <div v-else-if="step<3" class="stage">
    <p class="sub">{{['先只改第一行。用 4 × 4 的表记录这次想给每个原权重加多少。','第二行把第一行放大两倍，第三行反过来，第四行保持不动。','每行只要记住一个倍数，就能复用同一行变化。'][step]}}</p>
    <div class="fill">
      <div v-if="step<2" class="row-study">
        <MatrixCells label="目标调整量" :cells="step?shared:firstRow" :size="61"/>
        <div><h2>{{step?'四行只用了一种变化方向':'第一行的调整量'}}</h2>
          <p class="large sky">{{step?'1 倍、2 倍、−1 倍、0 倍':'1，−1，2，0'}}</p>
        </div>
      </div>
      <div v-else class="formula reveal">
        <figure><MatrixCells label="行系数" :cells="column"/><figcaption>4 个倍数</figcaption></figure>
        <span class="sign">×</span>
        <figure><MatrixCells label="变化方向" :cells="rowVector"/><figcaption>1 个方向</figcaption></figure>
        <span class="sign">=</span>
        <figure><MatrixCells label="调整矩阵" :cells="shared"/><figcaption>16 格调整量</figcaption></figure>
        <div class="explain"><h2 class="gold">4 + 4 = 8</h2><p>这个例子中，一个方向就够了。这样的矩阵秩为 1。</p></div>
      </div>
    </div>
    <p class="caption">{{['蓝色代表增加，黄色代表减少。其他三行暂时不变。','这 16 格的变化，需要分别记住 16 个数吗？','如果训练需要的改动能用少数方向近似，LoRA 就有可能用更少的参数完成任务。'][step]}}</p>
  </div>
  <div v-else class="stage">
    <p class="sub">换个目标，每行各改一个不同的位置。这里需要四个独立方向。</p>
    <div class="fill">
      <div class="rank-study">
        <figure><MatrixCells label="四个独立方向" :cells="target"/><figcaption>目标调整量</figcaption></figure>
        <figure><MatrixCells label="当前能表示的调整量" :cells="approximation" :target="target"/><figcaption>保留前 {{rank}} 个方向</figcaption></figure>
        <div>
          <div class="kicker"><h2>LoRA 的秩 r</h2><b class="number gold">{{rank}}</b></div>
          <div class="rank-slider" @click.stop>
            <span>1</span><input type="range" aria-label="LoRA 的秩" min="1" max="4" step="1" :value="rank" @input="change(Number($event.target.value))" @change="$event.target.blur()"><span>4</span>
          </div>
          <p>两块矩阵共需 <b class="gold">{{8*rank}}</b> 个可训练参数</p>
          <p class="hint">{{rank===4?'能完整表示，但已经超过原矩阵的 16 个参数。':'红色虚线标出这个近似还缺的 '+(4-rank)+' 格。'}}</p>
        </div>
      </div>
    </div>
    <p class="caption">增大 r 会放宽限制，也会增加参数。实际任务要用验证集比较不同秩和全量微调的效果。</p>
  </div>
</template>
<style scoped>
.recap {display:grid;grid-template-columns:610px 1fr;align-items:center;gap:55px}
.recap img {display:block;width:610px;height:auto}
.recap p,.explain p,.row-study p {margin-top:17px}
.formula,.rank-study,.row-study {display:flex;align-items:center;justify-content:center;gap:35px}
figure {display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0}
figcaption {font-size:23px;margin-top:15px;white-space:nowrap}
.sign {font-size:45px;color:var(--muted);margin-bottom:52px}
.explain {width:352px;margin-left:23px}
.explain p {font-size:25px}
.row-study {gap:104px}
.rank-study {display:grid;grid-template-columns:255px 255px 1fr;gap:65px}
.rank-study p {margin:10px 0}
.rank-slider {display:flex;align-items:center;gap:18px;margin:13px 0 28px;color:var(--muted);font-size:21px}
.rank-slider input {width:100%}
</style>
