---
theme: default
title: '[Draft] 大模型从训练到上线　第四讲　一条示范、一张选票、一位老师，分别能教什么？'
description: 把第一讲的两条北京回答放回同一个问题下，锁住第三讲的 LoRA 位置。今天只换训练材料和评分方式。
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

- 把第一讲的两条北京回答放回同一个问题下，锁住第三讲的 LoRA 位置。今天只换训练材料和评分方式。
-->

---
title: 两条回答都正确，怎样教模型选？
layout: none
clicks: 2
unit: 示范与选票
scene: PreferenceLesson
original: 12
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–04:00**

- 第 20 分半，打开前面留下的选票。请大家为 A 或 B 举手。两条都事实正确，哪条更符合格式要求？
- [click] 假如只把 A 作为监督微调的示范，能否知道它当时胜过谁？
- [click] DPO 保留问题、胜负两条回答和选择结果。人的理由没有写在这一张选票里，还要看其他例子。


**资料**

- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 同一个问题，训练数据多记了什么？
layout: none
clicks: 2
unit: 示范与选票
scene: Study
study: {"lead":"中国的首都是哪里？请只回答城市名。","rows":[["示范记录","问题与示范 A“北京”。"],["偏好记录","同一问题下还有 B“中国的首都是北京。”，A 胜过 B。"],["保持不变","仍然训练选定位置的 LoRA 参数，原始权重冻结。"]],"ask":["只留 A，能知道标注者见过哪条替代回答吗？","要训练这次比较，先得留住输掉的回答。","现在把 B 暂时拿走，只用 A 做一次监督微调。"]}
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　04:00–07:00**

- 用数据库字段的方式描述这两种样本。选票里比较的是指令遵循能力。
- [click] 点踩记录可能缺少可比的优选回答，不能任意配对。
- [click] LoRA 控制哪些参数可训练。用 SFT 还是 DPO 取决于希望怎样计分。


**资料**

- [DPO 论文公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 一问一答里，哪些位置算入损失？
layout: none
clicks: 1
unit: 监督微调
scene: Study
study: {"lead":"本次 SFT 只给助手回答计分，结束标记也算一个目标。","headers":["已经看见的文字","预测目标","计分"],"rows":[["问题的一部分","问题中的下一项",["？","不计"]],["完整问题和助手标记","北京",["？","+计入"]],["完整问题和“北京”","结束标记",["？","+计入"]]],"ask":["如果问题本身不计分，还要把它送入模型吗？","需要。问题会影响后续的条件概率。"]}
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　07:00–10:00**

- 模型仍读取问题。屏蔽提示部分的标签只改变目标汇总。
- [click] 可以对有效回答位置的负对数概率取平均。下一页换回原文例子，看如何给这些位置提供前缀。


**资料**

- [Transformer 论文第 3 节](https://arxiv.org/pdf/1706.03762#page=3)
-->

---
title: 训练时，上一个位置答错了怎么办？
layout: none
clicks: 3
unit: 监督微调
scene: VisibleContext
original: 7
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　10:00–13:00**

- 第 5 列只看得到北京为止。目标列是训练程序拿来核对的答案。
- [click] 假设模型刚才猜了句号。第 7 列依然用原文的逗号和北方。拿真实前缀做题干叫 teacher forcing。
- [click] 把两行叠起来看。因果掩码限制每个位置能用的上下文。Transformer 同一层里的各位置可以并行算，不必分别跑每个前缀。层与层仍有依赖。
- [click] 自由生成没有现成的下文。模型真选了句号，下一步读到的就是句号。这解释了训练与逐步生成的差别。


**资料**

- [Transformer 论文，第 3 节](https://arxiv.org/pdf/1706.03762#page=3)
- [PyTorch，teacher forcing](https://docs.pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html)
-->

---
title: 什么时候才需要另一位“老师”？
layout: none
clicks: 1
unit: 监督微调
scene: VisibleContext
original: 8
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　13:00–15:00**

- 把前缀固定在北方。书里已经写了“最大的”，拿这个目标训练时无需另一个模型。
- [click] 教师可以提供候选的分布，也可以生成整段示范。前缀来自哪里和学习信号由谁提供是两个问题。时间紧时只讲这一句。下一页切回学生预测。


**资料**

- [PyTorch，知识蒸馏的软目标](https://docs.pytorch.org/tutorials/beginner/knowledge_distillation_tutorial.html)
- 70%、20% 和 10% 为示意分布。
-->

---
title: 怎样给整条回答算一个概率？
layout: none
clicks: 2
unit: 偏好优化
scene: Study
study: {"lead":"A 只有两项。第一项是“北京”，第二项是结束标记。先用参考模型计算。","headers":["位置","给定的内容","条件概率","自然对数"],"rows":[["北京","问题","0.40",["？","−0.916"]],["结束","问题和“北京”","0.25",["？","−1.386"]],["完整回答 A","问题",["？","？","*0.10"],["？","？","*−2.303"]]],"ask":["两项要按顺序都出现，概率应该怎么合并？","取对数后，乘法可以写成加法。","0.40 × 0.25 = 0.10。计算时保留原精度，再把结果四舍五入。"]}
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　15:00–19:00**

- 结束概率是在已经看到北京之后读出的，不要求两项独立。
- [click] 对数把连乘改为求和，避免直接连乘大量很小的数。
- [click] ln P(A|x) = Σ ln P(aₜ|x,a＜ₜ)。第二讲取平均是为了给位置分配权重。此处若取平均，指数还原会得到几何平均数。


**资料**

- [DPO 论文公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 两条回答为什么要读四个数？
layout: none
clicks: 2
unit: 偏好优化
scene: Study
study: {"lead":"把 A、B 分别接在同一个问题后。每格都按上一页的方法算完整回答的概率。","headers":["计分模型","A　北京","B　完整句","A 与 B 的概率比"],"rows":[["冻结的参考模型","10%","30%",["？","~1 ∶ 3"]],["正在训练的模型",["？","12%"],["？","24%"],["？","？","*1 ∶ 2"]]],"ask":["先读参考模型。两项加起来为什么不到 100%？","其余概率留给别的回答。现在换同一训练过程中的当前模型。","B 仍更常见。相对参考模型，A 的机会变大了多少？"]}
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　19:00–23:00**

- 把参考模型视作起点的冻结副本。固定候选，给它们打分，无需采样。
- [click] 两张模型快照 × 两条回答。参考模型可预先计分。
- [click] (0.12/0.24) ÷ (0.10/0.30) = 1.5。胜者的绝对概率也可能下降，只要与败者之比上升。


**资料**

- [DPO 论文公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 生成 B 更常见，为什么还预测 A 会赢？
layout: none
clicks: 3
unit: 偏好优化
scene: PreferenceLesson
original: 13
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　23:00–30:00**

- 把 A 和 B 分别接在同一问题后面，用真实前缀并行计分。只把回答部分的条件对数概率相加。这里算整条回答的概率，前面取平均则是规定训练时各位置的权重。
- [click] 参考模型在起点冻结。先只看生成 A 与 B 的概率比，从三分之一到二分之一，相对提高了 50%。B 仍然更常见。
- [click] β 设为 1，相对比值 1.5 对应人选 A 的预测概率 60%。标注者选了 A，就给 60% 取负对数。可试着改选 B，或把当前比值调回 1 比 3。继续前可点复位。
- [click] 第一行换成两条回答的偏好损失。模型越偏离这张选票的判断，损失越大。沿计算图求导并更新当前模型，参考模型不动。


**资料**

- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
- 本例 β = 1，令 r 为当前 A/B 与参考 A/B 的比值。预测选 A 的概率为 r/(1+r)。伪代码中 A 是胜者。
-->

---
title: 同样四个数，换张选票会怎样？
layout: none
clicks: 1
unit: 偏好优化
scene: Study
study: {"lead":"β = 1，A 与 B 的概率比相对起点提高到 1.5 倍。","headers":["读数","含义","用来算什么"],"rows":[["12%","当前模型生成 A 的概率","完整序列评分"],["60%","预测标注者选择 A 的概率",["？","*选 A 的损失 0.511"]],["40%","预测标注者选择 B 的概率",["？","~选 B 的损失 0.916"]]],"ask":["预测人选 A 的 60% 是怎么算的？","1.5 ÷ (1 + 1.5) = 60%。如果概率比回到起点，两张选票的损失都约为 0.693。"]}
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　30:00–33:00**

- 公式为 z = β[(log π(A) − log π(B)) − (log πref(A) − log πref(B))]。DPO 对胜者 A 的损失是 −log σ(z)，交换胜负后用 −z。
- [click] 对 z 的梯度是 σ(z) − 1。两条回答都参与当前模型的反传，参考模型不更新。


**资料**

- [DPO 论文公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 同一个正确答案，能提供多少信息？
layout: none
clicks: 2
unit: 教师信号
scene: TeacherStudy
original: 8
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　33:00–38:00**

- 只看回答开头的第一个 token。表里的 100% 代表这条示范指定的目标。第一讲的 teacher forcing 指给学生喂入真实前缀，和教师提供学习信号可以同时用。
- [click] 教师给法国 55%，巴黎 42%，其余合计 3%。从巴黎开始也可以接成完整句。这里只看第一步，不能据此断言整句一定合格。
- [click] 切到只答城市名，请大家猜方向。这里没有新的教师概率，所以不沿用旧分布。只有文本接口时仍能收集示范，做分布蒸馏则要有对应的概率信息。


**资料**

- [Hinton、Vinyals、Dean，知识蒸馏中的软目标](https://arxiv.org/pdf/1503.02531#page=2)
- 本讲为城市问答教学案例。训练、评测数据和教师分布均为示意，数据源在 lib/experiment.mjs。
-->

---
title: 只拿到老师写的句子，还能知道 42% 吗？
layout: none
clicks: 2
unit: 教师信号
scene: Study
study: {"lead":"同一位置可以从“法国”或“巴黎”起笔，最后都能写成正确的完整句。","headers":["拿到的材料","能用来做什么","缺少什么"],"rows":[["一句生成文本",["？","做示范，给实际出现的词计分"],["？","未选候选的概率"]],["同位置完整分布",["？","？","学习不同候选的相对概率"],["？","？","需要词表和位置对齐"]]],"ask":["先分别补完“法国……”和“巴黎……”。","一个生成结果无法唯一确定背后的分布。","本例让学生同时学习标准示范和教师分布，接下来要设计一个公平的对照。"]}
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　38:00–42:00**

- 可补成法国的首都是巴黎，巴黎是法国的首都。
- [click] 只拿到教师文本也可以做序列级蒸馏，不代表能还原每个位置的分布。
- [click] 简化为相同词表、相同前缀和温度 1，软目标的交叉熵为 −Σ q教师 log p学生。


**资料**

- [知识蒸馏论文](https://arxiv.org/abs/1503.02531)
-->

---
title: 怎么排除“只是多练了几遍”？
layout: none
clicks: 2
unit: 实验对照
scene: TeacherStudy
original: 9
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　42:00–46:00**

- 让大家挑错。A 训练 4 步，B 训练 8 步。即便 B 表现更好，教师信息和额外练习这两个因素也混在了一起。
- [click] 把 B 也改成 4 步，固定学生起点和训练、评测条件。B 在同一示范前缀上额外对齐教师的分布。实验只用训练侧的输入取得教师信息。
- [click] 对齐更新次数不等于对齐成本。列出额外推理、存储和训练时长。只有文本时可以做示范数据的对照，并记录数据量。今天没有 A、B 实测结果。


**资料**

- [Hinton、Vinyals、Dean，知识蒸馏中的软目标](https://arxiv.org/pdf/1503.02531#page=2)
- 4 步和 8 步用于演示对照设计，与后续的快照实验相互独立。
-->

---
title: 如果老师很爱解释呢？
layout: none
clicks: 2
unit: 实验对照
scene: TeacherStudy
original: 10
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　46:00–48:00**

- 这是开发侧的排错案例。用户只要城市名。教师给了正确城市，又加了一段介绍。先问这种示范能不能直接使用。
- [click] 学生也多写了内容。按题型分别统计事实和格式，再找出两者共同出错的题逐条比较。这里可以切换题型。
- [click] 完整句题上两种开头都合格。共同错误是排查线索，单凭一条错例不能断定教师造成了退步。先清理示范、复核教师，再做对照。


**资料**

- 法国的两种回答为刻意构造的开发样例，不是独立测试数据。
-->

---
title: 同样答“巴黎”，两次都算对吗？
layout: none
clicks: 2
unit: 实验对照
scene: PreferenceLesson
original: 14
---

<SeriesFrame :page="15" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　48:00–50:00**

- 换到独立于蒸馏对照的评测案例。这里展示的两个输出只用于讨论判分。
- [click] 请一半听众只判事实，另一半只判格式。
- [click] 两条都答对事实，只有一条满足格式要求。下一讲会在留出题上同时检查这两列。

**答疑　50:00–60:00**

- 拿到一批点赞和点踩，能直接训练 DPO 吗？先核对同一问题、候选文本、胜负关系及标注质量。请观众再指出切换损失函数时，哪几行训练代码可以保留。


**资料**

- 回答为构造的测试案例。
-->
