<script setup>
import { ref, watch, computed } from 'vue'
import { preference } from '../lib/training.mjs'
import { useLessonControls } from '../lib/controls.js'
const props = defineProps({page:Number,step:Number})
const k = ref(2)
const chosen = ref('A')
watch(() => props.step, () => { k.value=2; chosen.value='A' })
const share = useLessonControls(props, v => {
  if (props.page===13 && v?.ratio>=1 && v.ratio<=4 && ['A','B'].includes(v.vote)) {
    k.value=Number(v.ratio)
    chosen.value=v.vote
  }
})
function change(ratio, vote) {
  k.value=ratio
  chosen.value=vote
  share({ratio,vote})
}
const prediction = computed(() => preference(k.value,chosen.value))
const answers = ['北京','中国的首都是北京。']
const tokens = [['北京','结束'],['中国','的','首都','是','北京','。','结束']]
const percent = v => +(100*v).toFixed(1)+'%'
</script>
<template>
  <div v-if="page===12" class="stage">
    <p class="sub">中国的首都是哪里？<b class="gold">请只回答城市名。</b></p>
    <div class="fill">
      <div v-for="(a,i) in answers" :key="a" class="answer" :class="{picked:step>0 && !i}">
        <span>{{ i ? 'B' : 'A' }}</span><b>{{a}}</b><span>{{step===0?'':step===1?(i?'未保留':'作为示范'):(i?'未选中':'标注者选择')}}</span>
      </div>
    </div>
    <p class="caption">{{['两条回答的事实都对。哪一条更符合要求？','用 A 做监督微调，可以示范怎样回答。只留下 A，还能知道它胜过谁吗？','直接偏好优化（DPO）保留这次比较，用同一个问题下 A 胜过 B 的信息训练模型。'][step]}}</p>
  </div>
  <div v-else-if="page===13 && step===0" class="stage">
    <p class="sub">同一个问题下，分别算出两条完整回答的生成概率。</p>
    <div class="fill">
      <div v-for="(row,i) in tokens" :key="i" class="completion"><b>{{i?'B':'A'}}</b><span v-for="(word,j) in row" :key="j" :class="{end:j===row.length-1}">{{word}}</span></div>
      <p class="tiny muted">每个片段的概率都取决于问题和它前面的文字。这里把结束标记也计入回答。</p>
    </div>
    <p class="caption">把每个 token 的条件概率相乘，就得到整条回答的概率。取对数后，逐项相加就行。</p>
  </div>
  <div v-else-if="page===13 && step<3" class="stage">
    <p class="sub">比较生成 A 和 B 的概率比。训练起点的模型作为参照，参数保持冻结。</p>
    <div class="fill">
      <div class="dpo-grid">
        <div>
          <div class="ratio"><span>参考模型　A ∶ B</span><b>1 ∶ 3</b></div>
          <div class="ratio"><span>当前模型　A ∶ B</span><b class="gold">1 ∶ {{+k.toFixed(1)}}</b></div>
          <div v-if="step===2" class="adjust" @click.stop><span>1 ∶ 4</span><input aria-label="当前模型的 A 对 B 概率比" type="range" min="-4" max="-1" step="0.1" :value="-k" @input="change(-Number($event.target.value),chosen)" @change="$event.target.blur()"><span>1 ∶ 1</span><button @click="change(2,'A')">复位</button></div>
        </div>
        <div v-if="step===1" class="reveal">
          <div class="sub">A 相对 B 的概率比提高了</div>
          <div class="metric gold">50%</div>
          <div class="sub">（1/2）÷（1/3）= 1.5</div>
        </div>
        <div v-else class="reveal">
          <div class="sub">预测人选 A 的概率（β = 1）</div>
          <div class="metric gold">{{percent(prediction.pA)}}</div>
          <div class="sub">{{+prediction.lift.toFixed(3)}} ÷（1 + {{+prediction.lift.toFixed(3)}}）</div>
        </div>
      </div>
      <div v-if="step===2" class="ballot" @click.stop>
        <span>实际选票</span><button v-for="letter in ['A','B']" :key="letter" :aria-pressed="chosen===letter" @click="change(k,letter)">选 {{letter}}</button>
        <b>这张选票的损失 = −ln({{percent(chosen==='A'?prediction.pA:1-prediction.pA)}}) ≈ {{prediction.loss.toFixed(3)}}</b>
      </div>
    </div>
    <p class="caption">{{step===1?'当前模型生成 B 仍比 A 常见一倍，但它比起点更倾向于 A 了。':'这里预测的是人会选谁。模型生成 A 的概率是另一个量。'}}</p>
  </div>
  <div v-else-if="page===13" class="stage">
    <p class="sub">回到标注者选择 A 的例子。DPO 把这张选票变成一个可求导的损失。</p>
    <div class="fill">
      <div class="snippet">
        <div class="active">loss = dpo_loss(policy, reference, prompt, A, B)</div>
        <div>loss.backward()</div>
        <div>optimizer.step()</div>
      </div>
      <div class="change"><span class="gold">训练目标变了</span>　让当前模型相对参考模型更倾向于胜出的 A。</div>
    </div>
    <p class="caption">后两行照常求梯度、更新当前模型。参考模型保持冻结。</p>
  </div>
  <div v-else class="stage">
    <p class="sub">两道题都没用来微调。先定好判分规则，再看模型怎么答。</p>
    <div class="fill">
      <div class="exam labels"><span>测试问题</span><span>模型回答</span><span>事实</span><span>格式</span></div>
      <div v-for="i in [0,1]" :key="i" class="exam">
        <span>法国的首都是哪里？<b>{{i?'请用一句完整的话回答。':'只答城市名。'}}</b></span>
        <span>{{step?'巴黎':'？'}}</span>
        <span class="green">{{step===2?'正确':''}}</span>
        <span :class="i?'coral':'green'">{{step===2 ? (i?'不符合':'符合') : ''}}</span>
      </div>
    </div>
    <p class="caption">{{['同一个事实，换个回答要求。怎样区分会遵循指令和只会答两个字？','两次都答「巴黎」。哪一次应该扣分？','两道题能暴露问题。下一讲，我们用一组留出样本比较模型，决定哪个版本值得上线。'][step]}}</p>
  </div>
</template>
<style scoped>
.answer,.exam {display:grid;align-items:center;border-bottom:1px solid var(--line);min-height:103px}
.answer {grid-template-columns:85px 1fr 210px;font-size:38px}
.answer span:last-child {font-size:24px;text-align:right}
.answer.picked {color:var(--gold)}
.completion {display:flex;align-items:center;gap:15px;margin-bottom:32px;font-size:31px}
.completion b {color:var(--gold);width:68px}
.completion span {padding:5px 21px;border-bottom:3px solid var(--sky)}
.completion .end {font-size:22px;color:var(--muted);border-bottom:0}
.dpo-grid {display:grid;grid-template-columns:1fr 1fr;gap:100px;align-items:center}
.ratio,.adjust,.ballot {display:flex;align-items:center;justify-content:space-between}
.ratio {height:76px;border-bottom:1px solid var(--line)}
.ratio b {font-size:35px}
.metric {font-size:72px;line-height:1.34;font-weight:700}
.adjust {gap:13px;margin-top:12px;font-size:20px;color:var(--muted)}
.adjust input {flex:1;min-width:120px}
.ballot {justify-content:flex-start;gap:14px;margin:26px 0 0;font-size:24px}
.ballot b {margin-left:32px;color:var(--gold)}
.stage .snippet {font-size:32px;line-height:1.9}
.change {margin-top:28px}
.exam {grid-template-columns:1fr 160px 125px 125px;font-size:26px}
.exam span:not(:first-child) {text-align:right}
.exam.labels {min-height:56px;font-size:21px;color:var(--muted)}
</style>
