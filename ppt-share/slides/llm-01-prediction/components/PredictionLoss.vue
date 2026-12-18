<script setup>
defineProps({page:Number, step:Number})
const examples = [40,45]
</script>
<template>
  <div class="stage">
    <p v-if="page===5" class="sub">中国的首都是哪里？　只考虑北京和上海，每次选概率更高的城市。</p>
    <p v-else class="sub">损失函数给预测打分。对指定目标，交叉熵损失 <b class="gold">loss = −ln（目标 token 的概率）</b>。</p>
    <div class="fill">
      <div class="attempt labels"><span/><span>实际输出</span><span>{{ page===5 && step===0 ? '是否答对' : '两个候选的概率' }}</span><span>{{ page===6 ? '损失值' : '' }}</span></div>
      <div class="attempt" v-for="(p,i) in examples" :key="i">
        <span class="muted">{{ i?'第二次':'第一次' }}</span><b>上海</b>
        <span v-if="page===5&&!step" class="coral">答错了</span>
        <div v-else class="pair reveal"><span :style="{width:p+'%'}">北京 {{ p }}%</span><span>上海 {{ 100-p }}%</span></div>
        <strong v-if="page===6" :class="{gold:step===1,reveal:true}">{{ (-Math.log(p/100)).toFixed(3) }}</strong>
      </div>
    </div>
    <p v-if="page===5" class="caption">{{ step ? '两次都答错了，但第二次给正确答案「北京」的概率提高了 5 个百分点。' : '只看输出，两次都是零分。模型真的没有进步吗？' }}</p>
    <p v-else class="caption">{{ step ? '目标概率越高，损失越小。这道题进步了，换一道新题还能答好吗？' : '一条评分规则，把预测和目标之间的差距算成一个数。' }}</p>
  </div>
</template>
<style scoped>
.attempt {display:grid;grid-template-columns:150px 170px 1fr 150px;align-items:center;min-height:105px;border-bottom:1px solid var(--line);font-size:31px}
.attempt strong,.attempt>span:last-child {text-align:right}
.attempt.labels {min-height:58px;font-size:21px;color:var(--muted)}
.attempt strong {font-size:37px}
.pair {display:flex;font-size:24px;text-align:center;line-height:57px;gap:3px;font-weight:600;color:#0d141c}
.pair span:first-child {background:var(--gold)}
.pair span:last-child {flex:1;background:var(--sky)}
</style>
