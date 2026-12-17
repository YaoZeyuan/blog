---
theme: default
title: 一次训练中的前向与反向传播
layout: none
aspectRatio: 16/9
canvasWidth: 980
colorSchema: dark
routerMode: hash
transition: none
clicks: 4
download: false
fonts:
  webfonts: false
---

<iframe :src="'./training.html#' + $clicks" title="前向、损失、反向、汇总和更新" tabindex="-1" style="display:block;position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;background:#0d141c"></iframe>

<!--
把这张演示页用于第一期第 09 至 11 页的讲解。按左右方向键前进与后退。每一帧都可以停留，原图是通用神经网络示意，旁白与数值取自本期的两位置教学模型。

开场先指黄色部分，问模型凭什么算出下一层的值。当输入和权重已知，每层都有明确的运算，能沿依赖关系逐步计算。图里的许多层是简化画法，不要求观众记住层数。

[click] 原文告诉模型这里是逗号。得出每个位置的交叉熵之后，这次选两个位置取平均。

[click] 红线表示回传的梯度。反向传播不要求每个运算都可逆。即使多个输入能得出同一输出，已知前向时的取值和局部求导规则，仍能逐步求出梯度。

[click] 这里暂停在同一张截图，用教学例子补充原动画没有单独画出的多路径贡献。更大的损失不一定对应更大的梯度。请观众猜现在 w 有没有发生变化。

[click] 绿色阶段才执行 optimizer.step()。本例为普通 SGD。重新计算后，两个位置的损失分别为 0.170 和 0.552。

原画面来自锦恢《AI Infra 软核教程（一）为什么我们需要 AI Infra》“训练 infra 的工程难点”第一段视频，https://kirigaya.cn/blog/article?seq=384#category-9 。截取时间约 5.7、12.1、16.8 和 20.7 秒。图上标注与讲解为本次分享新增。
-->
