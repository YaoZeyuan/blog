<script setup>
import { ref, computed, watch } from 'vue'
import { A, B, D, request, ms, overhead } from '../lib/timing.mjs'
import { useRoom, useLive } from '../lib/room'
import TimeChart from './TimeChart.vue'
import Replay from './Replay.vue'

const props = defineProps({ page:Number, step:Number })
const live = useLive()
const wait = ref(A.queue)
watch([live,()=>props.step],()=>{wait.value = props.step===1 ? D.queue : A.queue},{immediate:true})
const trial = computed(()=>request('A',{queue:wait.value}))
const firstOnly = computed(()=>[{ ...trial.value, segments:trial.value.segments.slice(0,4) }])
const relay = useRoom(props,live,v=>{if(v>=A.queue && v<=D.queue) wait.value=v})
function change(v) {
  wait.value=v
  relay(v)
}
const input = ['中国','的','首都','是']
const output = ['北京','。']
const phases = ['请求传输与分词','等待调度','处理提示词并选出首个 token','传回客户端','客户端收到首个 token']
function current(t) {
  return phases[[overhead.before,overhead.before+A.queue,A.ttft-overhead.after,A.ttft,Infinity].findIndex(end=>t<end)]
}
</script>
<template>
  <div v-if="page===4" class="stage">
    <template v-if="!step">
      <Replay :page="page" :step="step" :end="A.ttft" :factor="50">
        <template #heading>放大 A 的前 100 毫秒</template>
        <template #default="{now}">
          <div class="fill">
            <div class="keyline">
              <span><i class="seg-other"/>传输与分词共 20</span>
              <span><i class="seg-wait"/>排队 10</span>
              <span><i class="seg-prompt"/>Prefill 70，含首次选词</span>
            </div>
            <div style="margin:25px 0"><TimeChart :rows="firstOnly" :end="A.ttft" :cutoff="now" /></div>
            <p class="emphasis" aria-live="polite">{{current(now)}}</p>
          </div>
        </template>
      </Replay>
      <p class="caption">如果模型处理提示词仍用 70 ms，首个 token 能晚 300 ms 才到吗？</p>
    </template>
    <template v-else>
      <div class="kicker">
        <div class="control-line">
          <span>排队时间</span>
          <input type="range" aria-label="排队时间" :min="A.queue" :max="D.queue" step="10" :value="wait" @input="change(Number($event.target.value))" @click.stop>
          <b class="coral">{{wait}} ms</b>
          <button @click.stop="change(A.queue)">复位</button>
          <button @click.stop="change(D.queue)">多等 300 ms</button>
        </div>
        <span class="hint">只改变排队时间</span>
      </div>
      <div class="fill">
        <div class="keyline">
          <span><i class="seg-other"/>传输与分词共 20</span>
          <span><i class="seg-wait"/>排队 {{wait}}</span>
          <span><i class="seg-prompt"/>Prefill 70</span>
        </div>
        <div style="margin:23px 0 32px">
          <TimeChart :rows="firstOnly" :end="D.ttft" :divisions="4"/>
        </div>
        <p class="emphasis">TTFT = 10 + <span class="coral">{{wait}}</span> + <span class="sky">70</span> + 10 = <span class="gold">{{trial.ttft}} ms</span></p>
      </div>
      <p class="caption">本例中，模型的计算时间没变。每多排队 1 ms，用户就多等 1 ms。</p>
    </template>
  </div>

  <div v-else-if="page===5" class="stage">
    <p class="sub">回到第一讲的句子。模型已经知道哪些词？</p>
    <div class="fill">
      <div class="sentence">
        <div>
          <div class="hint">已知的输入</div>
          <div class="token-run sky"><span v-for="w in input" :key="w">{{w}}</span></div>
        </div>
        <span class="arrow muted">→</span>
        <div>
          <div class="hint">要生成的回答</div>
          <div class="token-run"><span v-for="(w,i) in output" :key="w" :class="i<step?'green':'unknown'">{{i<step?w:'?'}}</span></div>
        </div>
      </div>
      <div class="explain">
        <div v-if="step===0"><b class="sky">Prefill</b>　同一层可以并行处理这 4 个位置，每个位置只能看自己和前文。</div>
        <div v-else-if="step===1" class="reveal"><b class="sky">Prefill</b>　用“是”这个位置算出的概率分布，选出首个 token <b class="green">“北京”</b>。</div>
        <div v-else class="reveal"><b class="green">Decode</b>　把“北京”接回上下文，再预测下一个 token <b class="green">“。”</b></div>
      </div>
    </div>
    <p class="caption">{{['如果还不知道第一个输出，第二步拿什么作为输入？','此刻“北京”刚被选中。接下来要处理哪个新位置？','如果前面有 4,096 个 token，每生成一步都要重算整篇材料吗？'][step]}}</p>
  </div>

  <div v-else-if="page===6 && step===3" class="stage">
    <p class="sub">把同一个位置沿着网络向上追踪。每一层用自己的权重计算 K 和 V。</p>
    <div class="fill">
      <table class="values compact">
        <thead><tr><th>注意力层</th><th v-for="w in [...input,'北京']" :key="w">{{w}}</th></tr></thead>
        <tbody>
          <tr v-for="layer in [1,2,32]" :key="layer">
            <td>{{layer===32?'… 第 32 层':'第 '+layer+' 层'}}</td>
            <td v-for="j in 5" :key="j" :class="j===5?'gold':'sky'">K{{j}}、V{{j}}</td>
          </tr>
        </tbody>
      </table>
      <p class="foot-test">蓝色来自该层的历史缓存。黄色是“北京”在各层新写入的键和值。</p>
    </div>
    <p class="caption">每行的 K、V 都不同。如果要把下一步交给另一张卡，只带走最后一层够吗？</p>
  </div>

  <div v-else-if="page===6" class="stage">
    <p class="sub">只看一层注意力。K 用来匹配查询，V 存放这个位置能提供的信息。</p>
    <div class="cache-grid fill">
      <table class="values compact cache-table">
        <thead><tr><th>位置</th><th class="sky">K　键</th><th class="green">V　值</th></tr></thead>
        <tbody><tr v-for="(w,i) in [...input,'北京']" :key="w" :class="{'new-pos':i===4,hiddenrow:i===4 && step<2}">
          <td>{{w}}</td><td class="sky">K<sub>{{i+1}}</sub></td><td class="green">V<sub>{{i+1}}</sub></td>
        </tr></tbody>
      </table>
      <div>
        <template v-if="step===0">
          <h2 class="sky">先存下 4 组 K、V</h2>
          <p style="margin-top:20px">再往后生成时，前面 4 个位置看到的上下文没有变。</p>
        </template>
        <template v-else>
          <h2 class="gold">新位置“北京”</h2>
          <p style="margin:18px 0">计算 Q₅、K₅、V₅</p>
          <p>用 Q₅ 匹配 K₁ 到 K₅，按权重汇总 V₁ 到 V₅。</p>
          <p v-if="step===2" class="green reveal" style="margin-top:18px">把 K₅、V₅ 追加到缓存，留给下一步。</p>
        </template>
        <p v-if="step" class="hint" style="margin-top:18px"><span class="cross">重新计算旧 K、V</span>　　 <b class="sky">仍要读取旧 K、V</b></p>
      </div>
    </div>
    <p class="caption">{{['处理新位置时，旧位置的 K 和 V 会变吗？','旧位置直接读缓存。新位置还会用到自己的 K 和 V。','缓存省下了重复计算。为什么不一直保留所有请求的历史？'][step]}}</p>
  </div>

  <div v-else class="stage">
    <p class="sub">常规全注意力下，两条请求都只处理一个新位置。</p>
    <div class="fill">
      <div v-for="r in [A,B]" :key="r.id" class="memory-line">
        <span>{{ms(r.input)}} 个历史 token</span>
        <div class="bar"><i class="sky" :style="{width:r.input/B.input*100+'%'}"/></div>
        <b class="green">+ 1</b>
      </div>
      <p class="hint" style="margin-top:12px">蓝条表示要读取的历史 K、V 数量。历史越长，占用的显存也越多。</p>
      <div v-if="step" class="route reveal">
        <span class="coral">等待下一轮调度</span><span>→</span>
        <span class="sky">读取缓存并计算</span><span>→</span>
        <span class="green">把结果发给客户端</span>
      </div>
    </div>
    <p class="caption">{{step?'服务端发得均匀，客户端却成批收到。你会先查哪一段？':'历史数据多了 32 倍，每一步就一定慢 32 倍吗？'}}</p>
  </div>
</template>
<style scoped>
.sentence {display:flex;align-items:flex-end;justify-content:center;gap:65px;margin:0 0 63px}
.sentence .hint {margin-bottom:12px}
.arrow {font-size:42px}
.explain {text-align:center;font-size:28px;min-height:55px}
.cache-grid.fill {display:grid;grid-template-columns:43% 1fr;gap:89px;align-items:center}
.cache-table.values.compact td,.cache-table.values.compact th {padding-top:7px;padding-bottom:7px}
.cache-table td:nth-child(n+2) {font:27px Consolas,monospace}
.cache-table .new-pos td {color:var(--gold);font-weight:600}
.hiddenrow {visibility:hidden}
.memory-line {display:grid;grid-template-columns:265px 1fr 80px;gap:23px;align-items:center;padding:17px 0}
.memory-line .bar {height:29px}
.route {display:flex;justify-content:space-between;align-items:center;font-size:28px;padding:25px 0 0;border-top:1px solid var(--line);margin-top:35px}
</style>
