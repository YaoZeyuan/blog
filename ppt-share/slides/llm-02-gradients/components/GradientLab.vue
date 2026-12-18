<script setup>
import { computed } from 'vue'

const props = defineProps({mode: String, step: Number, n: Number})
const emit = defineEmits(['choose'])
// Both keyboard navigation and manual replay select a complete, independent frame.
const frame = computed(() => props.n >= 1 && props.n <= 5 ? props.n - 1 : Math.min(4, props.step || 0))
const options = {
  probe: ['原始值', '拨动 w₁', '拨动 w₂', '拨动 w₃', '比较三次'],
  back: ['前向', '损失', '第 3 层', '第 2 层', '第 1 层'],
  update: ['起点', 'backward()', '小步更新', '大步更新', '只改 w₃'],
}
const target = 20
const start = [2, 3, 4]
const names = ['w₁', 'w₂', 'w₃']
const fmt = (v, digits = 3) => Number(v.toFixed(digits))
function forward(weights) {
  const h = [1]
  for (const w of weights) h.push(h[h.length-1]*w)
  return {weights, h, loss: (h[3]-target)**2 / 2}
}
const base = forward(start)
const returned = [0, 0, base.h[3]-target]
const grads = []
for (let i = 2; i >= 0; --i) {
  grads[i] = returned[i] * base.h[i]
  if (i) returned[i-1] = returned[i] * start[i]
}
const trials = start.map((_, i) => forward(start.map((w,j) => i===j ? w-0.01 : w)))
const drops = trials.map(t => base.loss - t.loss)
const rate = computed(() => frame.value === 3 ? 0.01 : 0.001)
const isFrozen = i => props.mode==='update' && frame.value===4 && i<2
const current = computed(() => {
  if (props.mode==='probe') return trials[frame.value-1] || base
  if (props.mode!=='update' || frame.value<2) return base
  return forward(start.map((w,i) => isFrozen(i) ? w : w - rate.value*grads[i]))
})
const captions = {
  probe: [
    '每次只把一个权重减小 0.01。你觉得哪次会让损失降得最多？',
    '第一个权重只动了一点，后面两次乘法都会放大这次变化。',
    '先恢复第一个权重，再改第二个。预测值比原来少了多少？',
    '同样减小 0.01，第三个权重对这次预测的影响最小。',
    '只拨动一个权重，观察损失随它变化的快慢。把步长缩到接近零，就能估计偏导数。',
  ],
  back: [
    '沿用前向算出的中间值。从最右侧开始，预测值动一点，损失会怎么变？',
    '半平方损失对预测值的导数等于预测值减目标值。先把 4 传给第三层。',
    '乘上这层的输入 6，得到权重梯度。乘上权重 4，得到回传给第二层的梯度。',
    '第二层收到 16。它的输入是 2，权重是 3。这两条计算分别交给谁？',
    '一次反向传播得到三个偏导数。哪个权重最敏感？和刚才试拨的结果一致吗？',
  ],
  update: [
    '从同一组旧权重出发。我们能直接知道应该选哪个零损失方案吗？',
    'backward() 算出了梯度。看看上面三个权重，哪一个已经变了？',
    'step() 按同一个旧点的梯度同时更新三个权重。重新预测后，损失下降了。',
    '从起点重来，学习率放大十倍。预测值越过 20，离目标更远了。',
    '再次回到起点，只开放第三个权重。哪些数字保留了原值？',
  ],
}
</script>

<template>
  <div class="stage chain-lab">
    <div class="chain-top">
      <span v-if="mode==='probe'" class="sub">每次从 <b>（2，3，4）</b> 开始</span>
      <span v-else-if="mode==='back'" class="sub">从损失逐层回传，权重保持原值</span>
      <span v-else class="sub">普通梯度下降　学习率 <b class="gold">{{rate}}</b></span>
      <div class="chain-opts">
        <button v-for="(label,i) in options[mode]" :key="label" :aria-pressed="frame===i"
          @click.stop="emit('choose',i+1)">{{label}}</button>
      </div>
    </div>
    <div class="chain-body">
      <div class="chain-grid chain-main">
        <div><span>输入 x</span><b>1</b></div>
        <div v-for="(w,i) in current.weights" :key="i" class="chain-next">
          <span :class="{gold:w!==start[i]}">乘以 {{names[i]}}（{{fmt(w)}}）</span>
          <b :class="{sky:current.h[i+1]!==base.h[i+1]}">{{fmt(current.h[i+1])}}</b>
        </div>
        <div class="chain-next">
          <span>损失 ½(预测值−20)²</span>
          <b :class="current.loss<base.loss?'green':current.loss>base.loss?'coral':'gold'">{{fmt(current.loss, mode==='probe'?4:3)}}</b>
        </div>
      </div>
      <div v-if="mode==='probe'" class="chain-lower">
        <div v-if="frame!==4" class="chain-diff">
          <span>起始预测　<b>24</b></span>
          <span>当前预测　<b class="sky">{{fmt(current.h[3])}}</b></span>
          <span>损失减少　<b class="green">{{fmt(base.loss-current.loss,4)}}</b></span>
        </div>
        <div v-else class="chain-compare">
          <span v-for="(drop,i) in drops" :key="i">
            {{names[i]}} 减小 0.01
            <i><i :style="{width:drop/0.5*100+'%'}"/></i>
            损失减少 <b class="green">{{fmt(drop,4)}}</b>
          </span>
        </div>
      </div>
      <div v-else-if="mode==='back'" class="chain-lower">
        <div class="chain-grid chain-row sky">
          <span>输出梯度</span>
          <span v-for="(value,i) in returned" :key="i" :class="{'chain-reverse':frame>=3-i}">
            <template v-if="frame>=3-i">{{i===2?'24 − 20':returned[i+1]+' × '+start[i+1]}} = <b>{{value}}</b></template>
            <template v-else>?</template>
          </span>
          <span>从损失往回算</span>
        </div>
        <div class="chain-grid chain-row gold">
          <span>权重梯度</span>
          <span v-for="(value,i) in grads" :key="i">
            <template v-if="frame>=4-i">{{returned[i]}} × {{base.h[i]}} = <b>{{value}}</b></template>
            <template v-else>?</template>
          </span>
          <span>乘本层输入</span>
        </div>
      </div>
      <div v-else class="chain-lower">
        <div class="chain-grid chain-row">
          <span>旧权重</span>
          <b v-for="w in start" :key="w">{{w}}</b>
          <span>原损失 8</span>
        </div>
        <div class="chain-grid chain-row gold">
          <span>{{frame<2?'权重梯度':'减去的量'}}</span>
          <b v-for="(g,i) in grads" :key="i" :class="{muted:isFrozen(i)}">
            {{frame===0?'?':frame===1?g:isFrozen(i)?'冻结':fmt(rate*g)}}
          </b>
          <span>{{frame===0?'等待反传':frame===1?'尚未更新':'学习率 × 梯度'}}</span>
        </div>
      </div>
    </div>
    <p class="caption" aria-live="polite">{{captions[mode][frame]}}</p>
  </div>
</template>

<style scoped>
.chain-top,.chain-opts {display:flex;align-items:center;justify-content:space-between;gap:10px}
.chain-opts button {padding:6px 12px}
.chain-body {flex:1;display:flex;flex-direction:column;justify-content:center;gap:24px}
.chain-grid {display:grid;grid-template-columns:114px repeat(3,1fr) 238px;gap:32px;align-items:center;text-align:center}
.chain-main {padding:0 0 20px;border-bottom:1px solid var(--line)}
.chain-main span {font-size:23px;line-height:1.5;color:var(--muted)}
.chain-main .gold {color:var(--gold)}
.chain-main b {display:block;font-size:43px;line-height:1.45}
.chain-next,.chain-reverse {position:relative}
.chain-next:before,.chain-reverse:before {content:'';position:absolute;height:2px;width:37px;background:currentColor}
.chain-next:after,.chain-reverse:after {content:'';position:absolute;width:11px;height:11px;border:solid currentColor;border-width:2px 2px 0 0}
.chain-next:before {top:68px;left:-36px;color:var(--muted)}
.chain-next:after {top:63.5px;left:-10px;transform:rotate(45deg);color:var(--muted)}
.chain-reverse:before {top:calc(50% - 1px);right:-35px}
.chain-reverse:after {top:calc(50% - 5.5px);right:-10px;transform:rotate(-135deg)}
.chain-lower {height:114px;display:flex;flex-direction:column;justify-content:space-evenly}
.chain-diff,.chain-compare {display:grid;grid-template-columns:repeat(3,1fr);gap:52px;text-align:center;color:var(--muted)}
.chain-diff b {font-size:34px}
.chain-compare {font-size:23px;text-align:left}
.chain-compare i {display:block;height:14px;background:var(--line);margin:7px 0}
.chain-compare i i {background:var(--green)}
.chain-row {font-size:24px;line-height:44px}
.chain-row b {font-size:30px}
.chain-row span:last-child {font-size:22px}
</style>
