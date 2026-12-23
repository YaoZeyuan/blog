<script setup>
import { useNav } from "@slidev/client";

defineProps({ step: { type: Number, default: 2 } });
const { slides, go, isPrintMode, isEmbedded } = useNav();
const tracks = [
  {
    name: "离线建库",
    id: "offline",
    stages: ["解析资料", "切分文本", "embedding编码", "建立索引"],
  },
  {
    name: "在线请求",
    id: "retrieve",
    stages: [
      "问题编码",
      "多路召回",
      "RRF 融合",
      "rerank精排",
      "拼入prompt",
      "回复生成",
    ],
  },
  {
    name: "效果评测",
    id: "evaluate",
    stages: ["公共benchmark", "自有测试集", "特殊bad case", "策略调整/对比"],
  },
];

function jump(id) {
  const target = slides.value.find(
    (route) => route.meta.slide.frontmatter.id === id,
  );
  if (target) go(target.no);
}
</script>

<template>
  <nav class="flow-map" aria-label="RAG 系统构成">
    <div v-for="(track, i) in tracks" :key="track.id" class="track">
      <button type="button" @click.stop="jump(track.id)">
        {{ track.name }}
      </button>
      <div
        v-if="step >= i || isPrintMode || isEmbedded"
        class="stages"
        :style="{ '--step': 100 / track.stages.length + '%' }"
      >
        <span v-for="stage in track.stages" :key="stage">{{ stage }}</span>
        <div aria-hidden="true" class="rail" />
      </div>
    </div>
  </nav>
</template>

<style scoped>
.flow-map {
  display: grid;
  width: 100%;
  max-width: 1664px;
  height: 520px;
  align-content: space-between;
  color: var(--ink);
}
.track {
  display: grid;
  grid-template-columns: 272px 1fr;
  align-items: start;
  height: 148px;
  padding: 20px 58px 0 0;
  --track: var(--teal);
}
.track:nth-child(2) {
  --track: var(--orange);
}
.track button {
  color: var(--teal);
  font-family: inherit;
  font-size: 40px;
  font-weight: 700;
  line-height: 52px;
  text-align: left;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  justify-self: start;
}
.track button:hover,
.track button:focus-visible {
  text-decoration: underline;
  text-underline-offset: 7px;
}
.stages {
  position: relative;
  display: flex;
  font-size: 33px;
  font-weight: 700;
  line-height: 52px;
}
.track:last-child .stages {
  font-size: 30px;
}
.stages span {
  width: var(--step);
  text-align: center;
}
.stages span::after {
  content: "";
  display: block;
  margin: 18px auto 0;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  background: var(--track);
}
.rail {
  position: absolute;
  top: 78px;
  left: calc(var(--step) / 2);
  right: 8px;
  height: 3px;
  background: var(--track);
}
.rail::after {
  content: "";
  position: absolute;
  right: 0;
  top: -7px;
  width: 17px;
  height: 17px;
  border-top: 3px solid var(--track);
  border-right: 3px solid var(--track);
  transform: rotate(45deg);
}
@media screen and (prefers-reduced-motion: no-preference) {
  .stages {
    animation: reveal 0.4s ease-out both;
  }
  .stages::after {
    content: "";
    position: absolute;
    top: 67px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--track);
    animation: travel 0.9s ease-out both;
  }
}
@keyframes reveal {
  from {
    opacity: 0;
  }
}
@keyframes travel {
  from {
    left: calc(var(--step) / 2 - 12px);
  }
  to {
    left: calc(100% - var(--step) / 2 - 12px);
  }
}
</style>
