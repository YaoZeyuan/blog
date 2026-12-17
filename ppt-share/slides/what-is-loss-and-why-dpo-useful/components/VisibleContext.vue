<script setup>
import { computed } from 'vue'
const props = defineProps({page:Number, step:Number})
const parts = ['中国','的','首都','是','北京','，','北方','最大的']
const cases = [5,7]
const lines = computed(() => props.step===2 ? cases : [props.step===1 ? 7 : 5])
const soft = [['最大的',70,'gold'],['主要的',20,'sky'],['其他',10,'green']]
</script>
<template>
  <div v-if="page===7" class="stage">
    <p class="sub">{{ step<3 ? '训练原文　中国的首都是北京，北方最大的城市是哪座？' : '自由生成　这一次，模型在「北京」后选中了句号。' }}</p>
    <div class="fill">
      <div class="mrow mheader"><span>{{ step<3?'已读位置':'生成步骤' }}</span><span style="grid-column:2/10">当前位置能看到的文字</span><span>{{step<3?'原文目标':'实际输出'}}</span></div>
      <template v-if="step<3">
        <div v-for="n in lines" :key="n" class="mrow reveal">
          <span>第 {{ n }} 列</span><span v-for="(word,k) in parts" :key="k" :class="k<n?'visible-word':'mask'">{{ k<n ? word : '×' }}</span>
          <b class="gold">{{ n===5?'逗号':'最大的' }}</b>
        </div>
      </template>
      <template v-else>
        <div v-for="n in [5,6]" :key="n" class="mrow reveal">
          <span>第 {{ n-4 }} 步</span><span v-for="(word,k) in parts" :key="k" :class="k<n ? (k===5?'sampled':'visible-word') : 'mask'">{{ k<n ? (k===5 ? '。' : word) : '×' }}</span>
          <b class="coral">{{ n===5?'句号':'待预测' }}</b>
        </div>
      </template>
      <div class="legend tiny muted">× 表示这个位置看不到的内容</div>
    </div>
    <p class="caption" :key="step">{{ ['预测逗号时，只能看到「北京」及之前的文字。','即使上一题猜错，这道题仍拿原文做题干。这叫 teacher forcing。','因果掩码限制每个位置能看见的内容。原文已知，同一层就能并行算这两道题。','普通自回归生成要读到上一步的实际输出，才能接着预测。'][step] }}</p>
  </div>
  <div v-else class="stage">
    <p class="sub">给学生模型相同的前缀　<span class="gold">中国的首都是北京，北方</span></p>
    <div class="fill">
      <div class="teacher">
        <div><h2>{{ step ? '教师模型给出分布' : '原文给出一个目标' }}</h2>
          <p class="sub">{{step?'分布蒸馏还让学生看到教师对其他候选的判断。':'训练数据告诉学生，作者当时接着写了哪个 token。'}}</p></div>
        <div v-if="!step" class="gold word">最大的</div>
        <div v-else class="reveal">
          <div v-for="[name,p,tone] in soft" :key="name" :class="['probrow',tone]"><span>{{name}}</span><span class="bar"><i :style="{width:p+'%'}"/></span><b>{{p}}%</b></div>
          <p class="tiny muted">教师模型的示意分布</p>
        </div>
      </div>
    </div>
    <p class="caption">{{ step?'Teacher forcing 决定喂入哪段前缀，教师模型提供学习信号。两者可以同时用。':'只要有原文，就能用真实前缀训练。还需要另外找一个模型当老师吗？' }}</p>
  </div>
</template>
<style scoped>
.mrow {display:grid;grid-template-columns:1.22fr repeat(8,1fr) 1.33fr;gap:7px;text-align:center;margin-bottom:12px;align-items:center;font-size:27px}
.mrow>span:first-child {text-align:left;color:var(--muted)}
.mheader {font-size:20px;color:var(--muted);padding-bottom:4px}
.visible-word,.mask,.sampled {line-height:72px;background:#19364a;color:#c9eaff}
.mask {background:#18202a;color:#889aac}
.sampled {background:#532d28;color:var(--coral)}
.legend {padding-left:147px;margin-top:4px}
.teacher {display:grid;grid-template-columns:430px 1fr;align-items:center;gap:100px}
.teacher h2 {font-size:36px;margin-bottom:18px}
.word {font-size:82px;text-align:center;font-weight:700}
</style>
