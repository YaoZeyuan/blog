---
theme: default
title: '[Draft] 大模型从训练到上线　第六讲　一次 70 ms 的停顿，值得把两张 GPU 分工吗？'
description: 接上次的值班记录。E 的平均间隔看起来正常，第三项和第四项之间却停了 70 ms。F 恰好在那时到达，值得为此改两张卡的部署吗？
date: '2026-12-18'
aspectRatio: 16/9
canvasWidth: 1280
colorSchema: dark
favicon: 'data:,'
routerMode: hash
transition: none
download: false
drawings:
  persist: false
fonts:
  webfonts: []
  sans: Microsoft YaHei
  mono: Consolas
layout: none
clicks: 0
unit: 开场
scene: Intro
---

<SeriesFrame :page="1" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　00:00–01:00**

- 接上次的值班记录。E 的平均间隔看起来正常，第三项和第四项之间却停了 70 ms。F 恰好在那时到达，值得为此改两张卡的部署吗？
-->

---
title: F 到达时 E 停了，能认定两者有关吗？
layout: none
clicks: 3
unit: 停顿回放
scene: ProofLab
experiment: evidence
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–04:00**

- 让观众点名先看哪列。可以直接点击按钮按任意顺序展开，或用方向键依次揭晓。
- [click] 同卡只证明有资源竞争的可能。
- [click] 调度记录给出实际执行时段，区别收到请求与真正上卡。
- [click] 服务端也有长间隔，排除只在客户端合并消息的解释。下一步需要对照。


**资料**

- [NVIDIA 的延迟指标](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 如果先不让 F 进来呢？
layout: none
clicks: 2
unit: 停顿回放
scene: ScheduleLab
experiment: trace
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　04:00–06:00**

- 把 E 第三项的时刻定为 120 ms。F 的提示计算一直运行到 180 ms。
- [click] 请观众说出取消这 60 ms 等待后，E 的下一项应当几点到。
- [click] E 的下一项提前到 130 ms。对照支持这一次停顿与调度有关，暂缓 F 本身也有代价。


**资料**

- [Sarathi-Serve 的分块 Prefill](https://www.usenix.org/conference/osdi24/presentation/agrawal)
-->

---
title: 为什么输入能一起算，输出却要逐个等？
layout: none
clicks: 2
unit: 推理状态
scene: InsideModel
original: 5
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　06:00–09:00**

- 回到第一讲那句话，暂时把“北京”和句号遮住。输入四个位置都已知，所以同一层可以并行。因果掩码仍然生效，比如“的”看不到后面的“首都”。不同层之间仍有依赖。
- [click] 最后一个输入位置会给出下一 token 的概率分布。假定这次选中了“北京”。首个回答已确定，但还没把“北京”作为新位置送进去算。
- [click] 普通自回归解码把刚选出的 token 送回去，算出下一步的分布，再选出句号。之后继续到结束条件满足。想象前面还有整篇材料，已经算过的部分能复用吗？


**资料**

- [Hugging Face 的 KV 缓存图解](https://huggingface.co/docs/transformers/cache_explanation)
- [DistServe 对 Prefill 和 Decode 的说明](https://arxiv.org/pdf/2401.09670#page=1)
-->

---
title: KV 缓存留下了什么？
layout: none
clicks: 3
unit: 推理状态
scene: InsideModel
original: 6
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　09:00–12:00**

- 放大一层注意力里的一个头。先让大家在表中找到 4 个旧位置。K 用来和查询 Q 算匹配程度，V 提供要加权汇总的信息。常规因果注意力下，追加词不会改写前文的 K、V。
- [click] “北京”到了第 5 个位置。它要算自己的 Q、K、V。用 Q₅ 和五个位置的 K 算分数，归一化成权重，再把五个 V 加权求和。图中把本步 K、V 单列出来，计算时已包含当前位置。
- [click] 把这一组新增的 K、V 也留下来，下一轮可以直接用。这是同一个请求内部的复用。多条请求共享相同前缀的优化今天关闭。
- [click] 回到第一讲 32 层的例子。列号相同代表同一个位置，各层的 K、V 数值分别计算和保存。历史越长，代价会在哪里？


**资料**

- [Hugging Face 的 KV 缓存图解](https://huggingface.co/docs/transformers/cache_explanation)
-->

---
title: 有了 KV 缓存，为什么出字仍会慢？
layout: none
clicks: 1
unit: 推理状态
scene: InsideModel
original: 7
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　12:00–15:00**

- 在模型结构和精度相同的条件下，4,096 个历史位置对应的 K、V 数量是 128 个的 32 倍。每一步还涉及其他运算和数据传输，不能从比例直接推算耗时。
- [click] 先查调度等待和实际执行。如果服务端发得均匀，客户端却成批收到，再比对流式发送、代理缓冲、网络和客户端渲染。时间紧时只保留这道判断题。


**资料**

- [Hugging Face 的 KV 缓存图解](https://huggingface.co/docs/transformers/cache_explanation)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 短请求结束后，空位要等多久？
layout: none
clicks: 2
unit: 连续批处理
scene: BatchLab
experiment: round
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　15:00–20:00**

- 先只看已完成 Prefill 的请求。一列代表一轮解码，列宽不代表真实时长。
- [click] 每一轮都可移走已完成请求，新请求提前三轮开始。长请求的轮数保持不变。
- [click] 把新请求换成 F，它还有没处理完的提示词。能进场不等于能立刻解码。


**资料**

- [Orca 的迭代级调度](https://www.usenix.org/conference/osdi22/presentation/yu)
-->

---
title: 给 F 一个空位，E 就不用等了吗？
layout: none
clicks: 1
unit: 连续批处理
scene: Study
study: {"lead":"假设同一张卡上两段工作串行执行。E 已有缓存，F 刚到达。","headers":["请求","已知状态","下一项工作","用时"],"rows":[["E","已生成 3 个 token","解码一步","~10 ms"],["F","一段长提示词",["？","处理提示并选出首项"],["？","*60 ms"]]],"ask":["现在只能先跑一段。你愿意让谁多等？","连续批处理决定何时补位。还要决定 F 进场后一次占用多久。"]}
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　20:00–24:00**

- 让观众把刚才的解码轮次和毫秒区分开。
- [click] 本例为串行简化，真实调度可能把预填充块和解码混成一个批次。关键问题是每轮安排多少工作。


**资料**

- [Sarathi-Serve 的分块 Prefill](https://www.usenix.org/conference/osdi24/presentation/agrawal)
-->

---
title: 把 F 的 60 ms 拆成三段，谁会受益？
layout: none
clicks: 1
unit: 分块调度
scene: ScheduleLab
experiment: split
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　24:00–28:00**

- 从整段方案开始，E 还差两步，F 等 60 ms 收到首个输出。假设没有额外开销。
- [click] 分三次各 20 ms，E 的两项在 150 和 180 ms 到达。F 在 200 ms 才完成。可用上方按钮反复比较。


**资料**

- [Sarathi-Serve 的分块 Prefill](https://www.usenix.org/conference/osdi24/presentation/agrawal)
-->

---
title: 如果你是 F 的用户，会赞成分块吗？
layout: none
clicks: 1
unit: 分块调度
scene: Study
study: {"lead":"E 在 120 ms 收到第 3 项，F 也在此时到达。先替两位用户各算一次。","headers":["方案","E 第 4 项","E 最长间隔","F 首个输出","F 等待"],"rows":[["整段","190 ms","70 ms","180 ms","60 ms"],["分块","150 ms","30 ms","200 ms","80 ms"],["变化","提前 40 ms",["？","+缩短 40 ms"],"晚 20 ms",["？","!增加 20 ms"]]],"ask":["如果 F 的要求是 70 ms 内开口，哪种会违约？","E 更流畅，F 更晚开口。能把两类工作放到不同的卡上吗？"]}
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　28:00–31:00**

- 各找一位观众替 E、F 评价。此处 70 ms 是临时提出的 F 的要求。
- [click] 两个请求的总计算量没变。拆分、调度和切换开销会影响实际结果。


**资料**

- [Sarathi-Serve 的分块 Prefill](https://www.usenix.org/conference/osdi24/presentation/agrawal)
-->

---
title: 给你两张同型号 GPU，怎样分工？
layout: none
clicks: 1
unit: 两卡分工
scene: Study
study: {"lead":"固定模型、卡数和请求到达序列。混部时每张卡都能独立运行完整模型。","headers":["方案","GPU 0","GPU 1","请求交接"],"rows":[["混部","提示计算与解码","提示计算与解码","同卡继续"],["PD 分离","Prefill","Decode",["？","*跨卡传状态"]]],"ask":["第一张卡已经选出了“北京”。只把“北京”发给第二张卡够吗？","还需要历史各层的 K、V，或付出重新计算的代价。"]}
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　31:00–34:00**

- 同一份两卡预算。为方便说明，先假设模型能装进单卡。
- [click] PD 分离允许两种负载独立调度。提示处理能力与解码能力是否匹配，还取决于流量结构。


**资料**

- [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
-->

---
title: 接手下一步解码，需要带走什么？
layout: none
clicks: 2
unit: 两卡分工
scene: Study
study: {"lead":"先把第一个 token 返回给用户，然后交接。接手的卡已经有相同版本的模型。","rows":[["计算位置","请求标识、已处理长度、新 token 和后续采样所需状态。"],["历史内容","各层的 KV 缓存。示例中需要传输的状态一共 1 GB。"],["下一步","传输完成后，再花 10 ms 解码第二个 token。"]],"ask":["先回忆“是”这个位置存下了什么。","只传一个词，无法恢复整段上下文。","如果没有重叠，用户在第一项和第二项之间要等多久？"]}
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　34:00–36:00**

- 两张卡有相同权重，并没有相同的请求历史。
- [click] 实际缓存量与层数、KV 头数、序列长度和数值精度有关。
- [click] 本例没有排队、传输重叠及其他固定开销。


**资料**

- [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
-->

---
title: 带宽降到五分之一，会多等多久？
layout: none
clicks: 2
unit: 两卡分工
scene: BandwidthLab
experiment: rate
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　36:00–40:00**

- 1 GB 除以 25 GB/s 是 40 ms，加上 10 ms 解码，正好 50 ms。
- [click] 5 GB/s 时变成 200 加 10 ms。注意字节和比特单位。
- [click] 请观众拖回刚好达标的 25 GB/s。若先传部分缓存或与计算重叠，需要按实际关键路径重算。


**资料**

- [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
-->

---
title: 一条请求要过两关，怎样计数？
layout: none
clicks: 1
unit: 上线决策
scene: Study
study: {"lead":"首个输出时间 TTFT ≤ 400 ms，最长间隔 ≤ 50 ms。100 条里至少 95 条同时达标。","headers":["请求","TTFT","最长间隔","联合结果"],"rows":[["甲","400 ms","50 ms",["？","+通过"]],["乙","401 ms","20 ms",["？","!首项太晚"]],["丙","100 ms","70 ms",["？","!中途停顿"]]],"ask":["临界值算不算通过？","每条请求先做一次“且”判断，再数通过的请求。下面换成独立的整批回放。"]}
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　40:00–43:00**

- 本批请求都至少有两个输出。两项口径与第五讲一致。
- [click] 单次传输算例的 1 GB 不是这 100 条请求统一的缓存大小。下面的计数是单独构造的回放数据。


**资料**

- [NVIDIA 的延迟指标](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 两张卡，哪一种部署能达标？
layout: none
clicks: 2
unit: 上线决策
scene: VoteLab
experiment: tight
---

<SeriesFrame :page="15" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　43:00–47:00**

- 点击记录现场代表票。混部整段、混部分块、高带宽分离，哪一组能过线？
- [click] 83、92、97 是重复回放同一批请求得到的教学计数。只有分离达标。
- [click] 分离链路降到 5 GB/s，只有 78 条通过，两种混部不变。请大家重新投票，允许全部落选。


**资料**

- 同一批请求下的独立教学数据。关于不同服务目标下的部署选择，可参见 [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)。
-->

---
title: 只把要求从 95 条降到 90 条呢？
layout: none
clicks: 1
unit: 上线决策
scene: VoteLab
experiment: loose
---

<SeriesFrame :page="16" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　47:00–48:00**

- 保持低带宽和原批次。能否只改目标，复用逐请求记录？
- [click] 只有混部分块通过。若流量改成长输入、短回答，服务时间和缓存量都变了，需要重放。


**资料**

- [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin)
-->

---
title: 两列都通过 95 条，合起来一定有 95 条吗？
layout: none
clicks: 1
unit: 上线决策
scene: Study
study: {"lead":"回到第五讲的事实与格式。今天的首个输出和最长间隔也要用同一种计数方法。","headers":["100 条请求","首项超时","间隔超时","同时达标"],"rows":[["两列错在同一批","第 1–5 条","第 1–5 条",["？","+95 条"]],["两列错在不同批","第 1–5 条","第 6–10 条",["？","*90 条"]]],"ask":["你会先试哪种方案？请同时说出一条会让你改变决定的证据。","要知道能接多少流量，还要逐步增加到达率，观察排队和逐请求达标数。"]}
---

<SeriesFrame :page="17" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　48:00–50:00**

- 先在白板上圈出两组失败的请求 ID，取并集再从 100 里扣除。
- [click] 把模型版本、流量、硬件、目标和结论一起讲出来。回顾从一个 token 的损失、版本评测，到每一条请求的用户体验。

**答疑　50:00–60:00**

- 请听众用一句话提交两卡方案，再给出一条能推翻它的证据。把负载换成长输入、短回答，需要重放哪些数据？若要估算容量上限，还需逐档提高到达率，测量排队和联合达标数。


**资料**

- [NVIDIA 的延迟指标](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->
