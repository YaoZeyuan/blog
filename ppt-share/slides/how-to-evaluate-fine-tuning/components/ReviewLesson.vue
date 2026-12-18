<script setup>
import {computed} from 'vue'
import Grading from './Grading.vue'
import LowRank from './LowRank.vue'
import Checkpoints from './Checkpoints.vue'
import TeacherStudy from './TeacherStudy.vue'
import Rollout from './Rollout.vue'

const props = defineProps({page:Number,step:Number,total:Number,title:String})
const section = computed(() => props.page<4 ? '评测规则' : props.page<8 ? '微调与选型' : props.page<11 ? '教师模型与蒸馏' : '上线评审')
const scene = computed(() => props.page<4 ? Grading : props.page<6 ? LowRank : props.page<8 ? Checkpoints : props.page<11 ? TeacherStudy : Rollout)
const n = computed(() => Math.min(props.total, Math.max(0,props.step || 0)))
function release(event) {
  event.target.closest('button,input[type=range]')?.blur()
}
</script>
<template>
  <article class="lecture" :data-page="page" :data-step="n" @click.capture="release">
    <header class="mast">
      <span>大模型从训练到上线　<span class="gold">第二讲</span></span>
      <span>{{page===1?'城市问答服务':section}}</span>
    </header>
    <h1>{{title}}</h1>
    <component :is="scene" :page="page" :step="n" />
    <footer class="rail">
      <div class="beats" aria-hidden="true"><i v-for="j in total+1" :key="j" :class="{lit:j<=n+1}"/></div>
      <span class="source">{{page===4 && n===0?'画面取自锦恢《为什么我们需要 AI Infra》':'教学示例'}}</span>
      <span>{{String(page).padStart(2,'0')}} <em>/ 12</em></span>
    </footer>
  </article>
</template>
