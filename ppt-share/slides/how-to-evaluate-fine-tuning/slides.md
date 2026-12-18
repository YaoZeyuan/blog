---
theme: default
title: 微调后，怎么知道模型真的变好了？
description: 以城市问答的上线评审为例，比较微调快照，试调 LoRA 的秩，判断教师蒸馏是否值得。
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
clicks: 3
---

<ReviewLesson :page="1" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　00:00–01:30**

- 延续第一讲。请大家担任城市问答服务的上线评审人。先别看分数，这两个“巴黎”都能交付吗？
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
---

<ReviewLesson :page="2" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　01:30–03:30**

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
---

<ReviewLesson :page="3" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　03:30–06:00**

- 请观众指出问题。简答题练了法国，完整句又考法国，测不出迁移到本轮未训练国家的能力。可把法国完整句拖到左边，点击按钮或按右方向键也行。
- [click] 按国家把同一国家的两种题捆在一起。法国留作训练侧示例，原模型改提示也只用开发侧数据。日本仅示意另一个分组。真实划分在微调、生成教师示范之前完成。
- [click] 验证集选首都归属清楚的 50 个国家，每国两题，测试集用另外 50 个国家。都不用于训练或生成教师示范。先测原模型，再测各个快照。旧能力也要另做回归测试。


**资料**

- [Google 机器学习速成课，训练集、验证集和测试集](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
- [scikit-learn，按组划分数据](https://scikit-learn.org/stable/modules/cross_validation.html#group-k-fold)
-->

---
title: 微调一定要改全部权重吗？
layout: none
clicks: 3
---

<ReviewLesson :page="4" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　06:00–08:00**

- 第 6 分钟。只回看上次最后一帧。示范或成对偏好帮助我们选训练目标，参数能不能改是另一个决定。本次用 SFT。
- [click] 全量微调时，模型原有权重都能参与更新。只看一个示意层，对照接下来的两种训练方式。
- [click] 让原矩阵保持不变，只训练新增的两块矩阵。例子用一列 B 乘一行 A，共 8 个可训练参数。省下的是冻结部分对应的参数梯度和优化器状态。
- [click] 同一个输入 x 分两路。两边结果相加。反向传播仍要经过相关计算，优化器只改这里开放的 A 和 B。LoRA 还需要基础模型和部分激活值。


**资料**

- [LoRA 原论文，第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
- [DPO 原论文，偏好对与训练目标](https://arxiv.org/pdf/2305.18290v2#page=4)
- [锦恢《为什么我们需要 AI Infra》](https://kirigaya.cn/blog/article?seq=384#category-9) 的训练示意视频，约 20.7 秒，沿用第一讲更新参数的截图。
-->

---
title: 两块小矩阵为什么可能够用？
layout: none
clicks: 4
---

<ReviewLesson :page="5" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　08:00–11:00**

- 强调这一页看的是权重调整量。先看第一行，增加、减少、增加、保持不变。
- [click] 第二行恰好放大两倍，第三行反向，第四行全零。每一行都从同一个方向得到。
- [click] 把每行的倍数单独放成一列。左边 4 个数、右边 4 个数相乘，就能完全还原这 16 个格子。这里变化的秩是 1。
- [click] 换成单位矩阵，每一行都指向不同方向。可以拖动滑杆，展示先保留一到三个方向。这是一种截断示例，实际训练会自己学方向。
- [click] 四个方向都保留才精确匹配。对这个小矩阵，秩 4 的分支需要 32 个数。工程上通常挑低得多的秩，用验证集比较实际效果，不能预先保证 LoRA 一定够用。


**资料**

- [LoRA 原论文，第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
- 4×4 示例忽略缩放。秩上限为 r 时，B 的形状为 4×r，A 为 r×4，分支参数总数为 8r。
-->

---
title: 训练一轮究竟发生了什么？
layout: none
clicks: 4
---

<ReviewLesson :page="6" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　11:00–13:00**

- 这里单独用 8 条样本说明计数。每批两条，刚读完第一批，优化器就已经更新了一次。这个小例子用来解释轮次，不代表后面实验的数据规模。
- [click] 第二批结束，已经看过一半样本。问大家现在是第几轮。
- [click] 第三批结束，更新了三次。梯度累积会改变更新次数，这里先关闭它。
- [click] 第四批结束，正好遍历一次训练集，称为一个 epoch。重复训练旧样本本身无法证明对新题有用。
- [click] 换回固定 LoRA 训练。请举手初选，包括“证据不足”。讲者点选现场代表票，下一页会记住。先别公布验证集结果。


**资料**

- [PyTorch，训练轮次、批大小与优化循环](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 验证成绩揭晓后，你会改票吗？
layout: none
clicks: 4
---

<ReviewLesson :page="7" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　13:00–16:00**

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
title: 同一个正确答案，能提供多少信息？
layout: none
clicks: 2
---

<ReviewLesson :page="8" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　16:00–18:00**

- 第 16 分钟。只看回答开头的第一个 token。表里的 100% 代表这条示范指定的目标。第一讲的 teacher forcing 指给学生喂入真实前缀，和教师提供学习信号可以同时用。
- [click] 教师给法国 55%，巴黎 42%，其余合计 3%。从巴黎开始也可以接成完整句。这里只看第一步，不能据此断言整句一定合格。
- [click] 切到只答城市名，请大家猜方向。这里没有新的教师概率，所以不沿用旧分布。只有文本接口时仍能收集示范，做分布蒸馏则要有对应的概率信息。


**资料**

- [Hinton、Vinyals、Dean，知识蒸馏中的软目标](https://arxiv.org/pdf/1503.02531#page=2)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 怎么排除“只是多练了几遍”？
layout: none
clicks: 2
---

<ReviewLesson :page="9" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　18:00–20:00**

- 让大家挑错。A 训练 4 步，B 训练 8 步。即便 B 表现更好，教师信息和额外练习这两个因素也混在了一起。
- [click] 把 B 也改成 4 步，固定学生起点和训练、评测条件。B 在同一示范前缀上额外对齐教师的分布。实验只用训练侧的输入取得教师信息。
- [click] 对齐更新次数不等于对齐成本。列出额外推理、存储和训练时长。只有文本时可以做示范数据的对照，并记录数据量。今天没有 A、B 实测结果。


**资料**

- [Hinton、Vinyals、Dean，知识蒸馏中的软目标](https://arxiv.org/pdf/1503.02531#page=2)
- 4 步和 8 步用于演示对照设计，与第 7 页快照实验相互独立。
-->

---
title: 如果老师很爱解释呢？
layout: none
clicks: 2
---

<ReviewLesson :page="10" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　20:00–22:00**

- 这是开发侧的排错案例。用户只要城市名。教师给了正确城市，又加了一段介绍。先问这种示范能不能直接使用。
- [click] 学生也多写了内容。按题型分别统计事实和格式，再找出两者共同出错的题逐条比较。这里可以切换题型。
- [click] 完整句题上两种开头都合格。共同错误是排查线索，单凭一条错例不能断定教师造成了退步。先清理示范、复核教师，再做对照。


**资料**

- 法国的两种回答为刻意构造的开发样例，不是独立测试数据。
-->

---
title: 哪个版本进入最后测试？
layout: none
clicks: 3
---

<ReviewLesson :page="11" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　22:00–24:00**

- 第 22 分钟。让观众宣布候选，并说出选择依据。教师对照没有结果，不能因此给哪个版本加分。
- [click] 先锁定第 2 轮，再打开一次独立测试集。只测原模型和已经选定的一个版本。
- [click] 这批题里，事实门槛随原模型变为 95。只在同一批题内比较 90 和 68。不能用验证集的 92 和测试集的 90 直接判断退步。
- [click] 本例允许进入小流量验证。只差一两道题时先回看差异，扩大样本复验。若根据测试结果再改模型，需要新的独立检查。还要确认原有能力没有退步。


**资料**

- [Google 机器学习速成课，训练集、验证集和测试集](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 上线后，用户却说变慢了
layout: none
clicks: 2
---

<ReviewLesson :page="12" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　24:00–25:00**

- 把权重固定在刚选出的版本。三条请求各用了 500 毫秒。请大家先说准备优化哪一条，还缺什么日志。
- [click] B 带长材料，C 的回答更长，D 等在队列里。这些差异只靠总耗时看不出来。
- [click] 收回线索，留下三条等长的请求，作为下一讲开场。第 25 分钟开始答疑，可回到第 5 页调秩，或第 6、7 页重新投票。


**资料**

- B、C、D 的 ID 和耗时沿用第三讲的教学时间线。
-->
