---
theme: default
title: '[Draft] 大模型从训练到上线　第五讲　第 4 轮损失最低，为什么让第 2 轮上线试跑？'
description: 这次要做两次判断。先给同样答“巴黎”的两条记录打分，选出能试跑的版本。再接过三条总耗时相同的请求，决定各查哪里。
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

- 这次要做两次判断。先给同样答“巴黎”的两条记录打分，选出能试跑的版本。再接过三条总耗时相同的请求，决定各查哪里。
-->

---
title: 两个“巴黎”都能交付吗？
layout: none
clicks: 3
unit: 评分规则
scene: Grading
original: 1
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–04:00**

- 延续第四讲。请大家担任城市问答服务的上线评审人。先别看分数，这两个“巴黎”都能交付吗？
- [click] 事实相同，任务不同。下游程序只接收城市名，另一个用户要读完整的一句话，合格答案就不一样。
- [click] 先看错误成因。在开发样例上改提示，若能稳定达标，就省下微调费用。资料过时就先查材料。本例假定改过提示仍有格式错误。
- [click] 保留改过提示的原模型。和它比较的三个版本来自同一条训练轨迹。训练损失降了，新题能不能交付还不知道。


**资料**

- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 一份回答，为什么要判两次？
layout: none
clicks: 2
unit: 评分规则
scene: Grading
original: 2
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　04:00–06:00**

- 这次要求只给城市名。暂时忽略长度，先点出哪两条答对了首都。
- [click] 格式检查只问是不是一个城市名。里昂符合格式，完整句里的巴黎虽然正确，却不符合格式。
- [click] 请大家先认可规则，再看成绩。在同一份题集上先守住原模型的事实正确数，再比较同时通过的题数。通过数要逐题取交集。


**资料**

- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 换个问法，就算一道新题吗？
layout: none
clicks: 2
unit: 版本评审
scene: Grading
original: 3
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　06:00–09:00**

- 请观众指出问题。简答题练了法国，完整句又考法国，测不出迁移到本轮未训练国家的能力。可把法国完整句拖到左边，点击按钮或按右方向键也行。
- [click] 按国家把同一国家的两种题捆在一起。法国留作训练侧示例，原模型改提示也只用开发侧数据。日本仅示意另一个分组。真实划分在微调、生成教师示范之前完成。
- [click] 验证集选首都归属清楚的 50 个国家，每国两题，测试集用另外 50 个国家。都不用于训练或生成教师示范。先测原模型，再测各个快照。旧能力也要另做回归测试。


**资料**

- [Google 机器学习速成课，训练集、验证集和测试集](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
- [scikit-learn，按组划分数据](https://scikit-learn.org/stable/modules/cross_validation.html#group-k-fold)
-->

---
title: 训练一轮究竟发生了什么？
layout: none
clicks: 4
unit: 版本评审
scene: Checkpoints
original: 6
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　09:00–12:00**

- 这里单独用 8 条样本说明计数。每批两条，刚读完第一批，优化器就已经更新了一次。这个小例子用来解释轮次，不代表后面实验的数据规模。
- [click] 第二批结束，已经看过一半样本。问大家现在是第几轮。
- [click] 第三批结束，更新了三次。梯度累积会改变更新次数，这里先关闭它。
- [click] 第四批结束，正好遍历一次训练集，称为一个 epoch。重复训练旧样本本身无法证明对新题有用。
- [click] 换回固定的 SFT + LoRA 训练。请举手初选，包括“证据不足”。讲者点选现场代表票，下一页会记住。先别公布验证集结果。


**资料**

- [PyTorch，训练轮次、批大小与优化循环](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 验证成绩揭晓后，你会改票吗？
layout: none
clicks: 4
unit: 版本评审
scene: Checkpoints
original: 7
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　12:00–17:00**

- 原模型和各轮都在同一训练集按同一方式计算损失。此时只看到训练结果，投第 4 轮的理由是什么？
- [click] 先亮事实列。验证集原模型答对 96 题，所以 93 题的第 4 轮已经出局。第 1 轮打平，第 2 轮多对一题。
- [click] 揭开同时通过列，请复投一次。可点选代表票，尚未标出入选结果。哪一列让你改变了选择？
- [click] 第 2 轮在达到门槛的版本里同时通过数最高。这里选的是最后要测试的候选，独立测试集仍然封存。
- [click] 训练损失继续下降，验证同时通过数却从 92 降到 89，值得排查过拟合。定期验证并保留快照，连续若干次没有改善可以早停。别把第 2 轮当通用答案。


**资料**

- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
- [Keras，早停及恢复最佳权重](https://keras.io/api/callbacks/early_stopping/)
-->

---
title: 如果继续训练到第 8 轮，你还想看什么？
layout: none
clicks: 1
unit: 版本评审
scene: Study
study: {"lead":"同一条 SFT + LoRA 训练轨迹。验证集上，原模型的事实正确数是 96。","headers":["快照","训练损失","事实正确","同时通过","留下吗"],"rows":[["第 2 轮","0.46","97","92",["？","+保留"]],["第 4 轮","0.25","93","89",["？","!排除"]],["教师实验","另一组实验","未揭晓","未揭晓",["？","不参与排名"]]],"ask":["从第 2 轮到第 4 轮，三列读数分别往哪边走？","定期保存快照，按验证表现选候选。连续多次没有改善时可以早停。"]}
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　17:00–20:00**

- 训练集分数与留出表现背离是过拟合线索。请听众说出还要检查的数据覆盖和评分误差。
- [click] 把第 2 轮交给下一关。教师实验是另一组对照，没有验证结果，不用它来填补证据。


**资料**

- 数值来自本讲 lib/experiment.mjs 的同一次教学训练。
-->

---
title: 哪个版本进入最后测试？
layout: none
clicks: 3
unit: 版本评审
scene: Rollout
original: 11
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　20:00–23:00**

- 让观众宣布候选，并说出选择依据。教师对照没有结果，不能因此给哪个版本加分。
- [click] 先锁定第 2 轮，再打开一次独立测试集。只测原模型和已经选定的一个版本。
- [click] 这批题里，事实门槛随原模型变为 95。只在同一批题内比较 90 和 68。不能用验证集的 92 和测试集的 90 直接判断退步。
- [click] 本例允许进入小流量验证。只差一两道题时先回看差异，扩大样本复验。若根据测试结果再改模型，需要新的独立检查。还要确认原有能力没有退步。


**资料**

- [Google 机器学习速成课，训练集、验证集和测试集](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 这份证据够不够直接全量上线？
layout: none
clicks: 2
unit: 版本评审
scene: Study
study: {"lead":"独立测试集上，事实正确数从 95 到 96，同时通过数从 68 到 90。","rows":[["逐题复查","新增的正确题，可能掩盖了原来会答、现在答错的题。"],["小流量试跑","锁定第 2 轮权重，复测旧能力，保留可回退的原版本。"],["接到反馈","三个用户各等了 500 ms，慢在同一个环节吗？"]],"ask":["只看净增 1 题，能确定没有退步的题吗？","上线后还要看谁在等、等了多久。","下面换到值班视角，先把计时起点和终点标清楚。"]}
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　23:00–25:00**

- 总数没有告诉我们哪些题发生了变化。100 题的微弱差异不足以证明普遍提升。
- [click] 决定只做小流量验证，暂不改变模型版本。
- [click] 把白板上的两列质量指标换成时间轴。
-->

---
title: 三条请求都用 500 ms，先查哪条？
layout: none
clicks: 1
unit: 请求计时
scene: Stopwatch
original: 1
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　25:00–28:00**

- 刚才选好了第 2 轮权重。现在你接手这个城市问答服务，收到三条“慢”的反馈。你准备先查哪条？等大家提一个希望补记的字段。所有数据都是教学用的假设。
- [click] 先留出 6 秒。B 和 D 大半程没有字，C 一早就开始写。问大家，哪种情况更容易让你重复点击提交？需要时点重播或拖回 200 ms。


**资料**

- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->

---
title: 等到第一个字，花了多久？
layout: none
clicks: 1
unit: 请求计时
scene: Stopwatch
original: 2
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　28:00–30:00**

- 请观众说出三个时刻。浏览器发出请求、收到首个有效输出 token、收到末个输出 token。跳过空事件和元数据。我们先忽略渲染、连接关闭与收尾消息的延迟。色块在这一步只表示顺序。
- [click] 蓝段是 TTFT，绿段是首个到末个。C 只等了 100 毫秒便有内容，先把它单独放到一边。B 和 D 虽然一样晚开口，原因尚不清楚。说“字”是为了便于交流，一个 token 可以对应多个字，也可以只占一个字的一部分。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 5 个 token 之间有几个间隔？
layout: none
clicks: 2
unit: 请求计时
scene: Stopwatch
original: 3
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　30:00–32:00**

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
unit: 分段排查
scene: InsideModel
original: 4
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　32:00–35:00**

- 看 5 秒慢放。前 10 毫秒包含去程和分词，随后排队 10 毫秒。轮到执行后，Prefill 处理提示词并选出首个 token，用时 70 毫秒。最后 10 毫秒传回客户端。这里假定各段串行。
- [click] 只改排队。先显示多等 300 毫秒的情况。排队占了大半根条，蓝色阶段仍是 70 毫秒。可以拖动滑块，请观众预报 TTFT，再点复位。真实系统有时会把首次选词单独计时，要按实际埋点分段。


**资料**

- [DistServe 对 Prefill 和 Decode 的说明](https://arxiv.org/pdf/2401.09670#page=1)
- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 首个 token 到得晚，先查哪一段？
layout: none
clicks: 4
unit: 分段排查
scene: OnCall
original: 8
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　35:00–38:00**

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
unit: 分段排查
scene: OnCall
original: 9
---

<SeriesFrame :page="15" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　38:00–41:00**

- 顺着白线数一数。首个到末个的时间从 100 增到 400 毫秒，整条请求从 200 增到 500 毫秒。四倍只指绿色这段。
- [click] C 用了另一条等长的提示，要求附上理由。这次多出的 12 个间隔，每个 25 毫秒，加起来正好 300 毫秒。白线记录客户端到达，单步执行耗时另查。
- [click] 请听众任选一个长度。滑块假设间隔不变，只演示算术。实际对照要固定输入、解码设置和目标输出长度，再比较间隔与执行耗时。检查是否重复续写，若要删理由，按刚才的规则复测事实和任务要求。


**资料**

- [NVIDIA NIM 的 TTFT、请求延迟与间隔定义](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 值班时该把哪些记录拼起来？
layout: none
clicks: 5
unit: 分段排查
scene: OnCall
original: 10
---

<SeriesFrame :page="16" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　41:00–44:00**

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
title: 为什么同一条 B 请求会有两个首字时间？
layout: none
clicks: 1
unit: 分段排查
scene: Study
study: {"lead":"先串行检索 80 ms，再请求模型。检索得到的材料已经算在模型输入里。","headers":["计时视角","从哪里开始","首个有效内容","耗时"],"rows":[["模型接口","发出模型请求","收到首个内容","~400 ms"],["用户侧","提交问题","看到首个内容",["？","*480 ms"]]],"ask":["能直接拿客户端时刻减去服务端时刻吗？","用请求 ID 串起记录。两端各自算时长，再核对先后关系和重叠区间。"]}
---

<SeriesFrame :page="17" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　44:00–46:00**

- 本例忽略额外渲染开销，假设两个阶段严格串行。
- [click] 计算 80 + 400。材料处理已包含在 400 内，不能再加一次。跨机器未同步的时钟不能直接相减。


**资料**

- [NVIDIA 的延迟指标](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
-->

---
title: 哪条回答在中途停了一下？
layout: none
clicks: 2
unit: 停顿线索
scene: PauseCase
original: 11
---

<SeriesFrame :page="18" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　46:00–48:00**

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
unit: 停顿线索
scene: PauseCase
original: 12
---

<SeriesFrame :page="19" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　48:00–50:00**

- 把 F 的到达记录对齐到 E 的时间轴。这里假设已校准时钟。F 在第 120 毫秒到达，正好和 E 的长间隔起点重合。让观众说说，有没有其他解释？
- [click] 仅凭同时发生无法判断因果。要看是否在同一执行设备上、F 真正开始 Prefill 的时刻、E 下一轮得到调度的时刻，以及服务端是不是也停了。第六讲再补齐记录，做对照回放。用最后十分钟收集大家想查的记录。

**答疑　50:00–60:00**

- 请听众点名下一讲要补看的字段。设备号、实际执行区间、服务端发送时间各能排除什么解释？只知道 F 到达时间，还无法判断它造成了停顿。


**资料**

- [DistServe 对 Prefill 和 Decode 的说明](https://arxiv.org/pdf/2401.09670#page=1)
- [LLM Infra 工程实战的监控指标](https://inferloop.dev/llm-infra/observability-cost/)
-->
