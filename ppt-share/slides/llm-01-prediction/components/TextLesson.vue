<script setup>
import { computed } from 'vue'
const props = defineProps({page:Number, step:Number})
const tokens = ['中国','的','首都','是','北京','，','北方','最大的']
const choices = [
  [['北京',72],['上海',20],['其他',8]],
  [['逗号',80],['句号',15],['其他',5]]
]
const stages = ['预训练','监督微调（SFT）','偏好学习','评估与上线']
const colors = ['gold','sky','green']
const active = i => props.step === 2 || i === props.step + 3
const shown = computed(() => props.step < 3 ? 4 : props.step === 3 ? 5 : 6)
</script>

<template>
  <div v-if="page === 1" class="opening">
    <div class="series">大模型从训练到上线　<span class="gold">第一讲</span></div>
    <h1>大模型怎样学会回答问题？</h1>
    <div class="sentence">中国的首都是<span v-if="step" class="gold reveal">北京</span><span v-else class="blanks" aria-label="请补充两个字"><i/><i/></span></div>
    <p class="question" :key="step">{{ step ? '把遮挡的位置向右移，下一道题的答案在哪里？' : '没人给这本书出题，模型怎么学？' }}</p>
  </div>
  <div v-else-if="page === 2" class="stage">
    <p class="sub">模型把文字切成小片段，每个片段叫一个 <strong class="gold">token</strong>。实际切法取决于分词器。</p>
    <div class="fill generation">
      <div v-if="!step" class="large">中国的首都是北京，北方最大的城市是哪座？</div>
      <div v-else>
        <div class="token-row">
          <span v-for="(t,i) in tokens" :key="t" :class="{'known':step===1 || i<shown, 'fresh':step>=3 && i===shown-1}">{{ step > 1 && i >= shown ? (i === shown ? '？' : '') : t }}</span>
        </div>
        <div v-if="step===1" class="word-note">同一个 token 可以是一个词，也可以是一个标点。</div>
        <div v-else-if="step<4" class="gen-body">
          <div><div class="sub">下一个 token 的概率</div><h2 class="gold">选中「{{ step===2 ? '北京' : '，' }}」</h2></div>
          <div><div v-for="([name,p],i) in choices[step-2]" :key="i" :class="['probrow',colors[i]]"><span>{{ name }}</span><span class="bar"><i :style="{width:p+'%'}"/></span><b>{{ p }}%</b></div></div>
        </div>
        <p v-else class="word-note reveal">模型把刚生成的「北京」和逗号也读了进去。</p>
      </div>
    </div>
    <p class="caption">{{ step===4 ? '权重是模型内部参与计算的数。普通推理时，上下文在变，权重保持不变。' : step>1 ? '这里用示意概率，每次选概率最高的一个，再把它接到末尾。' : '这句话，模型一次能续写多少？' }}</p>
  </div>
  <div v-else-if="page === 3" class="stage">
    <p class="sub">中国的首都是北京，北方最大的城市是哪座？</p>
    <div class="fill">
      <div class="alignment">
        <div><small>位置</small><span>读到</span><b>预测目标</b></div>
        <div v-for="(t,i) in tokens.slice(0,7)" :key="i" :class="{lit:active(i)}">
          <small>{{ i+1 }}</small><span>{{ t }}</span><b>{{ active(i) ? tokens[i+1] : '·' }}</b>
        </div>
      </div>
    </div>
    <p class="caption" :key="step">
      <template v-if="step<2">读到「中国的首都是{{ step===1?'北京':'' }}」，原文的下一个 token 是 <b class="gold">{{ step ? '逗号' : '北京' }}</b>。</template>
      <template v-else><b class="gold">预训练</b>可以直接用原文出题。把目标向左错开一格，这里就有了七道题。</template>
    </p>
  </div>
  <div v-else class="stage">
    <div class="phases"><div v-for="(label,i) in stages" :key="label" :class="{here:i===step}">{{ label }}</div></div>
    <div class="fill reveal" :key="step">
      <template v-if="step===0"><p class="sub">书中的一句话</p><div class="large">中国的首都是<span class="gold">北京</span></div></template>
      <template v-if="step===1"><p class="sub">用户问“中国的首都是哪里？请只回答城市名。”</p><div class="large">示范回答　<span class="gold">北京</span></div></template>
      <template v-if="step===2"><p class="sub">同一个问题，标注者选了 A</p><div class="large"><span class="gold">A　北京</span>　　<span class="muted">B　中国的首都是北京。</span></div></template>
      <template v-if="step===3"><p class="sub">换一道没有用来微调的题</p><div class="large">法国的首都是哪里？<span class="gold">请只回答城市名。</span></div></template>
    </div>
    <p class="caption">{{ ['用大量原文练习续写，得到一个能预测下一个 token 的基础模型。','问题提供上下文。本例只给助手的示范回答计分。','把问题、两条回答和人的选择一起存下来。第四讲再看这张选票。','拿新题比较模型版本，选出要上线的权重。普通评估和线上回答都不更新权重。'][step] }}</p>
  </div>
</template>

<style scoped>
.opening {position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.series {font-size:21px;color:var(--muted);letter-spacing:2px}
.opening h1 {font-size:44px;margin:15px 0 58px}
.sentence {font-size:106px;letter-spacing:6px;font-weight:700;line-height:1.3}
.blanks {display:inline-flex;gap:14px;margin-left:10px;vertical-align:baseline}
.blanks i {width:96px;height:96px;border:3px dashed var(--gold);transform:translateY(8px)}
.opening .question {font-size:29px;margin-top:52px;color:var(--muted)}
.generation {text-align:center}
.token-row {display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
.token-row span {font-size:32px;padding:8px 0;border-bottom:2px solid var(--line);color:var(--muted);white-space:nowrap}
.token-row .known {color:var(--paper);border-bottom-color:var(--sky)}
.token-row .fresh {color:var(--gold);border-bottom-color:currentColor}
.word-note {font-size:29px;margin-top:54px;color:var(--muted)}
.gen-body {display:grid;grid-template-columns:40% 60%;align-items:center;margin-top:24px;text-align:left}
.gen-body h2 {margin-top:7px}
.alignment {display:grid;grid-template-columns:1.3fr repeat(7,1fr);gap:6px}
.alignment>div {display:grid;grid-template-rows:46px 86px 86px;text-align:center;align-items:center;color:#91a4b6;font-size:30px}
.alignment>div:first-child {text-align:left;font-size:25px;color:var(--muted)}
.alignment small {font-size:19px}
.alignment span {border-bottom:1px solid var(--line);line-height:84px}
.alignment .lit {color:var(--paper);background:#172631}
.alignment .lit b {color:var(--gold)}
.phases {display:grid;grid-template-columns:1fr 1.32fr 1fr 1fr;gap:10px;margin-top:22px}
.phases div {color:var(--muted);border-bottom:3px solid var(--line);padding-bottom:12px}
.phases .here {color:var(--gold);border-color:currentColor;font-weight:600}
.stage>.fill>.large {margin-top:14px}
</style>
