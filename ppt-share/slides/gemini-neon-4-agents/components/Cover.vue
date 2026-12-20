<script setup>
import info from "../page.json";
import { parts } from "../lib/lessons.js";
defineProps({ embedded: Boolean });
defineEmits(["jump"]);
const points = [
  [250, 56],
  [419, 148],
  [419, 342],
  [250, 434],
  [81, 342],
  [81, 148],
];
</script>

<template>
  <div v-if="embedded" class="thumbnail" data-preview-ready>
    <div>中文翻译与图解　 /　 智能体工程</div>
    <h1>使用 Gemini Neon 4<br />构建可靠的 AI 智能体</h1>
    <span>架构选择　　工具与控制流　　评测与上线</span>
    <svg viewBox="0 0 500 490" aria-hidden="true">
      <path
        d="M250 56 419 148 419 342 250 434 81 342 81 148Z"
        fill="none"
        stroke="#b3bbff"
        stroke-width="5"
      />
      <g v-for="([x, y], i) in points" :key="x + '-' + y">
        <path
          :d="'M250 245L' + x + ' ' + y"
          stroke="#b3bbff"
          stroke-width="5"
        />
        <circle :cx="x" :cy="y" r="24" :fill="i % 2 ? '#86efce' : '#fff'" />
      </g>
      <circle cx="250" cy="245" r="60" fill="white" />
    </svg>
  </div>
  <section v-else class="intro">
    <div class="opening">
      <p class="kicker">图解</p>
      <h1>基于 <span>Gemini Neon 4</span><br />构建可靠的 AI 智能体</h1>
      <p class="lead">智能体架构指南</p>
      <div class="start">
        <button class="go next" @click="$emit('jump', 2)">
          从Agent系统的组成开始 ↓</button
        ><button class="go" @click="$emit('jump', 8)">直接看案例</button>
      </div>
      <div class="credit">
        英文原文<br /><a
          :href="info.sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ info.originalTitle }} ↗</a
        >
      </div>
      <p class="note">
        注: Gemini Neon 4 只是模型名称，换成Deepseek/GLM/Qwen也行
      </p>
    </div>
    <div class="orbit">
      <svg viewBox="0 0 500 490" aria-hidden="true">
        <circle
          cx="250"
          cy="245"
          r="190"
          stroke="#ccd3ed"
          stroke-dasharray="4 6"
          fill="none"
        />
        <circle cx="250" cy="245" r="113" stroke="#e3e4fe" fill="#f1f2ff" />
        <g v-for="([x, y], i) in points" :key="i">
          <path
            :d="'M250 245L' + x + ' ' + y"
            stroke="#bac0eb"
            stroke-width="2.4"
          />
          <circle
            :cx="250 + (x - 250) * 0.645"
            :cy="245 + (y - 245) * 0.645"
            r="4"
            :fill="i % 2 ? '#12a38b' : '#6254e7'"
          />
        </g>
        <circle cx="250" cy="245" r="88" fill="#433ac2" />
        <text
          x="250"
          y="241"
          text-anchor="middle"
          font-weight="700"
          fill="white"
          font-size="22"
        >
          智能体系统
        </text>
        <text
          x="250"
          y="267"
          text-anchor="middle"
          fill="#dfdcff"
          font-size="15"
        >
          Agent system
        </text>
      </svg>
      <button
        v-for="([x, y], i) in points"
        :key="i"
        :style="{ left: x / 5 + '%', top: y / 4.9 + '%' }"
        @click="$emit('jump', 2, i)"
      >
        <b>{{ parts[i][0] }}</b
        ><small>{{ parts[i][1] }}</small>
      </button>
    </div>
  </section>
</template>
<style scoped>
.thumbnail {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding-left: 6vw;
  background: linear-gradient(120deg, #28256e, #4742ca);
  color: white;
  overflow: hidden;
  position: relative;
}
.thumbnail h1 {
  font-size: 6vw;
  line-height: 1.38;
  margin: 3.6vw 0 5vw;
  letter-spacing: -0.18vw;
}
.thumbnail div,
.thumbnail span {
  font-size: 3.15vw;
  color: #d1d8ff;
}
.thumbnail svg {
  position: absolute;
  width: 32%;
  right: 2vw;
  top: 20%;
}
.intro {
  display: grid;
  grid-template-columns: 1.18fr 1fr;
  align-items: center;
  gap: 40px;
  padding: 27px 14px 27px 6px;
  min-height: min(73vh, 725px);
}
.opening h1 {
  font-size: clamp(37px, 4.1vw, 58px);
  font-weight: 750;
  letter-spacing: -1.5px;
  line-height: 1.32;
  margin: 14px 0 24px;
}
.opening h1 span {
  color: var(--blue);
}
.lead {
  font-size: clamp(18px, 1.6vw, 23px);
  line-height: 1.8;
  color: #394965;
}
.start {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}
@media (max-width: 550px) {
  .start .go {
    font-size: 14px;
    padding: 9px 11px;
  }
}
.credit {
  font-size: 15px;
  color: var(--sub);
  margin-top: 28px;
}
.credit a {
  color: var(--blue);
  text-decoration: underline;
  text-underline-offset: 4px;
  font-size: 16px;
  font-weight: 600;
}
.opening .note {
  font-size: 14px;
  margin-top: 14px;
  max-width: 555px;
}
.orbit {
  width: 100%;
  max-width: min(520px, 66vh);
  margin: auto;
  position: relative;
  aspect-ratio: 500/490;
  container-type: inline-size;
}
.orbit svg {
  display: block;
  width: 100%;
  height: 100%;
}
.orbit button {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 29%;
  height: 16%;
  display: grid;
  place-content: center;
  gap: 0.4cqw;
  background: white;
  border: 1px solid #d4d9eb;
  border-radius: 2.7cqw;
  box-shadow: 0 6px 15px #30366d09;
}
.orbit b {
  font-size: 4.05cqw;
}
.orbit small {
  color: var(--sub);
  font-size: 3cqw;
}
.orbit button:hover {
  border-color: var(--blue);
  color: var(--blue);
  box-shadow: 0 6px 20px #5343de18;
}
@media (max-width: 870px) {
  .intro {
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 22px 0;
  }
  .orbit {
    max-width: 400px;
  }
  .credit {
    margin-top: 20px;
  }
  .lead br {
    display: none;
  }
  .opening h1 {
    font-size: clamp(29px, 6vw, 40px);
  }
}
</style>
