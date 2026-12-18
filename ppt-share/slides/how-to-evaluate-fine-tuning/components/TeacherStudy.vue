<script setup>
import {computed,ref,watch} from 'vue'
import {soft} from '../lib/experiment.mjs'
import {useRoom} from '../lib/room.js'
const props=defineProps({page:Number,step:Number})
const short=ref(false)
const {relay}=useRoom(props,v=>{if(typeof v==='boolean')short.value=v})
function switchTask(v){short.value=v;relay(v)}
watch(()=>props.step,s=>{
  short.value=props.page===8?s===2:s!==2
},{immediate:true})
const instruction=computed(()=>short.value?'只回答城市名。':'请用完整句子回答。')
const teacher=computed(()=>short.value?'巴黎。它是法国的首都，也是一座历史名城。':'法国的首都是巴黎。')
const student=computed(()=>short.value?'巴黎，法国的首都。':'巴黎是法国的首都。')
const showTeacher=computed(()=>props.step>0 && !short.value)
</script>

<template>
  <div v-if="page===8" class="stage">
    <div class="kicker">
      <p class="sub">法国的首都是哪里？<strong>{{instruction}}</strong></p>
      <div v-if="step>=2" class="choices" @click.stop>
        <button :aria-pressed="!short" @click="switchTask(false)">完整句</button>
        <button :aria-pressed="short" @click="switchTask(true)">城市名</button>
      </div>
    </div>
    <div class="fill">
      <div class="distribution">
        <span>首个 token</span><span>示范文本的目标</span><span>教师给出的概率</span>
        <template v-for="(r,i) in soft" :key="r.name">
          <b>{{r.name}}</b>
          <div class="prob hard"><span class="bar"><i :style="{width:(short?(i===1?100:0):r.hard)+'%'}"/></span><b>{{short?(i===1?100:0):r.hard}}%</b></div>
          <div v-if="showTeacher" class="prob sky reveal"><span class="bar"><i :style="{width:r.teacher+'%'}"/></span><b>{{r.teacher}}%</b></div>
          <div v-else class="hint">{{short?'待重新测量':'？'}}</div>
        </template>
      </div>
      <p v-if="!short" class="hint">示范写的是「<b class="gold">法国</b>的首都是巴黎」。{{showTeacher?'「巴黎是法国的首都」也符合要求。':''}}</p>
      <p v-else class="hint">这次示范只有「巴黎」。换了指令，教师也要重新预测。</p>
    </div>
    <p class="caption">{{step===0?'只有这一句示范，能看出还有哪些合理的开头吗？':short?'哪个开头的概率应该变大？只有教师生成的文本，无法还原它给各候选的概率。':'分布蒸馏让学生也去学习教师对其他候选的判断。这里的百分比只描述第一个 token。'}}</p>
  </div>
  <div v-else-if="page===9" class="stage">
    <p class="sub">{{step===0?'两个实验都从同一份学生模型出发。下面的比较能看出教师有用吗？':'学生起点、训练题、示范前缀、可训练参数、更新步数、评测题和解码设置都相同。'}}</p>
    <div class="fill">
      <table class="values ctrl">
        <thead><tr><th>实验</th><th>学生学习什么</th><th>学生更新次数</th></tr></thead>
        <tbody>
          <tr><td><b class="gold">A</b>　标准回答</td><td>拟合示范文本</td><td>4 次</td></tr>
          <tr><td><b class="sky">B</b>　加入教师</td><td>拟合示范文本，同时对齐教师分布</td><td :class="step?'green':'coral'">{{step?'4 次':'8 次'}}</td></tr>
        </tbody>
      </table>
      <p class="hint budget" v-if="step===2">另记教师推理费用、概率数据存储量和实际训练时长。只拿得到文本时，改做示范数据对照。</p>
    </div>
    <p class="caption">{{['B 组多练了一倍。即使表现更好，能把进步归给老师吗？','这次只改变训练信号。拿相同的验证题比较，才能判断额外的教师信息有没有帮助。','更新次数相同，成本仍可能不同。两组的验证成绩还没出来，先不下结论。'][step]}}</p>
  </div>
  <div v-else class="stage">
    <div class="kicker">
      <p class="sub">法国的首都是哪里？<strong>{{instruction}}</strong></p>
      <div class="choices" v-if="step>=1" @click.stop>
        <button :aria-pressed="short" @click="switchTask(true)">城市名</button>
        <button :aria-pressed="!short" @click="switchTask(false)">完整句</button>
      </div>
    </div>
    <div class="fill">
      <div v-for="(answer,i) in [teacher,student]" :key="i" class="mistake muted-line">
        <b :class="i?'gold':'sky'">{{i?'学生':'教师'}}</b>
        <span>{{step===0&&i?'学生会怎样回答？':answer}}</span>
        <b v-if="step>0 || i===0" :class="short?'coral':'green'">{{short?'多写了内容':'符合要求'}}</b>
      </div>
      <p class="hint audit" v-if="step>=1">开发样例回放　{{short?'同一道题，两者都多写了解释。':'这次两种开头都写成了完整的句子。'}}</p>
    </div>
    <p class="caption">{{['如果把这样的回答当作示范，学生可能学到什么习惯？','先把简答题和完整句题分开统计，再检查教师和学生是否经常在同一题上犯错。','一条共同错例只能提示排查方向。复查训练材料和教师质量，再判断是否继续训练。'][step]}}</p>
  </div>
</template>
<style scoped>
.distribution {display:grid;grid-template-columns:178px 1fr 1fr;align-items:center;gap:22px 54px;margin-bottom:31px}
.distribution>span {font-size:21px;color:var(--muted);padding-bottom:15px;border-bottom:1px solid var(--line)}
.prob {display:grid;grid-template-columns:1fr 86px;align-items:center;gap:15px;text-align:right}
.hard {color:var(--gold)}
.ctrl th:nth-child(2),.ctrl td:nth-child(2) {text-align:left}
.ctrl td {padding-top:25px;padding-bottom:25px}
.budget,.audit {margin-top:25px}
.mistake {height:104px;display:grid;grid-template-columns:135px 1fr 185px;align-items:center;font-size:27px}
.mistake b:last-child {text-align:right;font-size:23px}
</style>
