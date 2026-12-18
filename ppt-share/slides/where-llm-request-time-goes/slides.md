---
theme: default
title: 一次请求的时间花在哪里？
description: 同样是 500 毫秒，慢在排队、提示词计算，还是输出？用一组请求回放讲清 TTFT、Prefill、Decode 和 KV 缓存。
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
clicks: 1
---

<TimingLesson :page="1" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　00:00–01:30**

- 第二讲选好了第 2 轮权重。今天你接手这个城市问答服务，收到三条“慢”的反馈。你准备先查哪条？等大家提一个希望补记的字段。所有数据都是教学用的假设。
- [click] 先留出 6 秒。B 和 D 大半程没有字，C 一早就开始写。问大家，哪种情况更容易让你重复点击提交？需要时点重播或拖回 200 ms。


**资料**

- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 等到第一个字，花了多久？
layout: none
clicks: 1
---

<TimingLesson :page="2" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　01:30–03:00**

- 请观众说出三个时刻。浏览器发出请求、收到首个有效输出 token、收到末个输出 token。跳过空事件和元数据。我们先忽略渲染、连接关闭与收尾消息的延迟。色块在这一步只表示顺序。
- [click] 蓝段是 TTFT，绿段是首个到末个。C 只等了 100 毫秒便有内容，先把它单独放到一边。B 和 D 虽然一样晚开口，原因尚不清楚。说“字”是为了便于交流，一个 token 可以对应多个字，也可以只占一个字的一部分。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 5 个 token 之间有几个间隔？
layout: none
clicks: 2
---

<TimingLesson :page="3" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　03:00–05:00**

- 加入对照 A。沿着这五次到达指过去。请大家算一算，100 毫秒应该除以 4 还是 5？这里用示意切词，每个 token 到达就显示。
- [click] 从第二个 token 开始，才有与上一个 token 的时间差。这里把单个间隔叫作 ITL。有些工具会把整条请求的平均值也称为 ITL 或 TPOT，读报表前先核对定义。
- [click] 把首末时间差除以输出数减一。只有一个 token 时，平均间隔记作无数据。线上一条消息可能带回多个 token，客户端看到的只是消息间隔。要查模型有没有停下来，还需要服务端的记录。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 首个 token 出现前，服务器做了什么？
layout: none
clicks: 1
---

<TimingLesson :page="4" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　05:00–07:30**

- 看 5 秒慢放。前 10 毫秒包含去程和分词，随后排队 10 毫秒。轮到执行后，Prefill 处理提示词并选出首个 token，用时 70 毫秒。最后 10 毫秒传回客户端。这里假定各段串行。
- [click] 只改排队。先显示多等 300 毫秒的情况。排队占了大半根条，蓝色阶段仍是 70 毫秒。可以拖动滑块，请观众预报 TTFT，再点复位。真实系统有时会把首次选词单独计时，要按实际埋点分段。


**资料**

- [DistServe 对 Prefill 和 Decode 的说明](https://arxiv.org/pdf/2401.09670#page=1)
- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 为什么输入能一起算，输出却要逐个等？
layout: none
clicks: 2
---

<TimingLesson :page="5" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　07:30–09:00**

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
clicks: 2
---

<TimingLesson :page="6" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　09:00–11:30**

- 放大一层注意力里的一个头。先让大家在表中找到 4 个旧位置。K 用来和查询 Q 算匹配程度，V 提供要加权汇总的信息。常规因果注意力下，追加词不会改写前文的 K、V。
- [click] “北京”到了第 5 个位置。它要算自己的 Q、K、V。用 Q₅ 和五个位置的 K 算分数，归一化成权重，再把五个 V 加权求和。图中把本步 K、V 单列出来，计算时已包含当前位置。
- [click] 把这一组新增的 K、V 也留下来，下一轮可以直接用。各层分别保存自己的缓存。这是同一个请求内部的复用。多条请求共用相同前缀的优化今天关闭。问大家，历史越长，代价会在哪里？


**资料**

- [Hugging Face 的 KV 缓存图解](https://huggingface.co/docs/transformers/cache_explanation)
-->

---
title: 有了 KV 缓存，为什么出字仍会慢？
layout: none
clicks: 1
---

<TimingLesson :page="7" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　11:30–13:00**

- 在模型结构和精度相同的条件下，4,096 个历史位置对应的 K、V 数量是 128 个的 32 倍。每一步还涉及其他运算和数据传输，不能从比例直接推算耗时。
- [click] 先查调度等待和实际执行。如果服务端发得均匀，客户端却成批收到，再比对流式发送、代理缓冲、网络和客户端渲染。时间紧时只保留这道判断题。


**资料**

- [Hugging Face 的 KV 缓存图解](https://huggingface.co/docs/transformers/cache_explanation)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 首个 token 到得晚，先查哪一段？
layout: none
clicks: 4
---

<TimingLesson :page="8" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　13:00–16:00**

- 回到值班现场。A 是对照，B、C、D 各多用 300 毫秒。这里固定模型、硬件和生成方式，关闭跨请求前缀复用。其他开销固定为 20 毫秒。
- [click] 看首个到达和末个到达。C 写得久，B 和 D 开始得晚。先只盯住 B 和 D。
- [click] 看输入。B 多了材料，一共 4,096 个 token。D 与 A 等长，先别急着给所有请求都删材料。
- [click] 看排队。请观众心算 D 比 A 多排了几毫秒。再问，B 的排队只有 10，剩下的时间花在哪儿？
- [click] 沿同一条横轴逐行比较。B 的蓝段从 70 增到 370，D 的橙段从 10 增到 310。B 可做精简材料的对照实验并复评质量，D 要结合调度记录查排队。表里是分段观测值，不能把长度比例当成耗时比例。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 输出阶段用时翻了四倍，每步也慢了吗？
layout: none
clicks: 2
---

<TimingLesson :page="9" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　16:00–18:00**

- 顺着白线数一数。首个到末个的时间从 100 增到 400 毫秒，整条请求从 200 增到 500 毫秒。四倍只指绿色这段。
- [click] C 用了另一条等长的提示，要求附上理由。这次多出的 12 个间隔，每个 25 毫秒，加起来正好 300 毫秒。白线记录客户端到达，单步执行耗时另查。
- [click] 请听众任选一个长度。滑块假设间隔不变，只演示算术。实际对照要固定输入、解码设置和目标输出长度，再比较间隔与执行耗时。检查是否重复续写，若要删理由，回到第二讲复测事实和任务要求。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 值班时该把哪些记录拼起来？
layout: none
clicks: 5
---

<TimingLesson :page="10" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　18:00–21:00**

- 让大家扮演值班同事。只给请求 ID 和总耗时，想要什么字段就向下一步要什么证据。下面按同一请求 ID 关联记录。
- [click] 客户端用发出请求作零点。首个内容在第 400 毫秒到达，末个在第 500 毫秒到达。这能把问题缩小到首段。
- [click] 服务端另用入队作零点。10 毫秒后得到调度，再用 370 毫秒让首个 token 就绪。各端在本地求时间差。没有校准的两台机器，不能直接相减时间戳。
- [click] 实际复用的前缀长度为零。输入全要处理。若复用很多，同样长度的提示词也可能只需要补算后半段。
- [click] 补一条示意记录。每步实际执行 20 毫秒，发送和接收的相邻间隔都为 25 毫秒。剩余 5 毫秒的归属还要查调度、同步和发送等记录，单凭差值无法确定。
- [click] 现在在 B 前面串行加上检索和排序。让观众分别算首个和末个。模型接口的 TTFT 仍是 400，用户侧变成 480。检索到的材料已算入输入，别再加一次处理时间。若步骤有重叠，就按实际时间线算。


**资料**

- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
- [LLM Infra 工程实战的检索流程](https://inferloop.dev/llm-infra/rag-infra/)
-->

---
title: 哪条回答在中途停了一下？
layout: none
clicks: 2
---

<TimingLesson :page="11" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　21:00–23:30**

- 只看字幕。从首个 token 同时慢放，5 秒走完。先投票，没看清可以点重播。问大家，哪一个词之前停得最久？
- [click] E 在“是”之后停下来，第 3 个 token 在 120 毫秒时收到，第 4 个在 190 毫秒时收到。这段空白有 70 毫秒。现在请大家分别算平均数。
- [click] 两边总共都是 100 毫秒、4 个间隔，平均都是 25 毫秒。调查单次投诉时，要能调出这条请求的逐段间隔。看全局报表时还可以看分布和尾部，注意区分逐 token 与逐请求的统计口径。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 长请求刚好在这时到达，能说明什么？
layout: none
clicks: 1
---

<TimingLesson :page="12" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　23:30–25:00**

- 把 F 的到达记录对齐到 E 的时间轴。这里假设已校准时钟。F 在第 120 毫秒到达，正好和 E 的长间隔起点重合。让观众说说，有没有其他解释？
- [click] 仅凭同时发生无法判断因果。要看是否在同一执行设备上、F 真正开始 Prefill 的时刻、E 下一轮得到调度的时刻，以及服务端是不是也停了。第四讲再补齐记录，做对照回放。现在留 5 分钟答疑。


**资料**

- [DistServe 对 Prefill 和 Decode 的说明](https://arxiv.org/pdf/2401.09670#page=1)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->
