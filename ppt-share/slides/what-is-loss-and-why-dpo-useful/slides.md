---
theme: default
title: 大模型怎样学会回答问题？
description: 用一段原文、两个预测位置和一张选票，讲清预训练、监督微调、损失、反向传播和 DPO。
date: '2026-12-17'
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

<LessonPage :page="1" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　00:00–01:00**

- 先请大家补上空白。今天只追踪这句话怎样变成训练材料，不用手算。我们还会看到训练了一步，其中一个词反而猜得更差了。
- [click] 让观众说出北京，再揭开原文。书里本来就有答案。挡住后半句，前半句自然成了题目。把手往右移，还能再出一道题。
-->

---
title: 模型一次生成多少文字？
layout: none
clicks: 4
---

<LessonPage :page="2" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　01:00–03:00**

- 先读这句原文。普通自回归生成每一步先预测一个片段，屏幕上流出来的文字有时会合在一起显示。
- [click] 这里人为把“最大的”也当成一项，方便看清每一步。真实分词器可能会把它切开。
- [click] 在“是”之后，看北京、上海和其他候选的概率。这次每步取概率最大的候选，实际也可以按概率采样。
- [click] 选中的北京接回末尾。第二步已经能看到北京，所以接下来标点很有可能出现。
- [click] 追问大家，模型多读了两个片段，参数也改了吗？权重参与每一层计算，普通推理时保持固定。


**资料**

- [Transformer 论文，第 3 节](https://arxiv.org/pdf/1706.03762#page=3)
- 分词与概率均为教学示意。
-->

---
title: 一行原文能出多少道题？
layout: none
clicks: 2
---

<LessonPage :page="3" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　03:00–05:00**

- 先指第 4 列。表格上面写的是前缀的最后一项。读到“是”时，前面的“中国的首都”也能看到。
- [click] 向右走一列。北京刚才还是答案，现在成了已知条件，轮到预测逗号。
- [click] 把目标行左移一格就得到整排训练题。预训练可以利用大量原文。整行都交给模型会不会偷看答案？先记住这个问题。


**资料**

- [Hugging Face TRL，SFT 的标签错位、掩码与交叉熵](https://huggingface.co/docs/trl/sft_trainer)
-->

---
title: 会续写之后，怎样学会按要求回答？
layout: none
clicks: 3
---

<LessonPage :page="4" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　05:00–06:30**

- 这里讲一种常见的训练顺序。把每一阶段对应的数据讲清楚就够了。预训练先让基础模型学续写。
- [click] SFT 的样本里有指令和示范。问题提供上下文，这个例子只给助手的回答计分。
- [click] 再放入两条回答和一张选票。标注者选了 A，稍后回来看怎样利用这个比较。
- [click] 用留出的新题比较版本，再选择上线的权重。过渡到下一页，期待它答北京，怎样衡量离目标还有多远？


**资料**

- [Hugging Face TRL，SFT 的标签错位、掩码与交叉熵](https://huggingface.co/docs/trl/sft_trainer)
- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 两次都答上海，哪次更好？
layout: none
clicks: 1
---

<LessonPage :page="5" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　06:30–08:30**

- 回到中国首都这个问题。两次输出都错了。只看答对率，能分辨这两个版本吗？先等大家表态。
- [click] 这个二选一例子里，正确答案的概率从 40% 升到了 45%，还未超过上海。需要一个能看出这种变化的分数。


**资料**

- 两次预测为独立教学示例，与后面的共享权重实验分开。
-->

---
title: 怎样把预测变成一个损失值？
layout: none
clicks: 1
---

<LessonPage :page="6" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　08:30–10:00**

- 损失函数就是评分规则。原文指定的目标是北京，所以把北京的概率代进去。用自然对数。观众只要判断变大还是变小。
- [click] 0.916 降到了 0.799。如果有人问为什么取对数，可以先说生成整段文字要连乘各步概率，取对数就能逐项相加。一整句需要等前面答对吗？


**资料**

- [Hugging Face TRL，SFT 的标签错位、掩码与交叉熵](https://huggingface.co/docs/trl/sft_trainer)
- −ln(0.4) ≈ 0.916，−ln(0.45) ≈ 0.799。
-->

---
title: 把整句交给模型，它会偷看答案吗？
layout: none
clicks: 3
---

<LessonPage :page="7" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　10:00–12:30**

- 第 10 分钟应到这里。第 5 列只看得到北京为止。目标列是训练程序拿来核对的答案。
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
---

<LessonPage :page="8" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　12:30–14:00**

- 把前缀固定在北方。书里已经写了“最大的”，拿这个目标训练时无需另一个模型。
- [click] 教师可以提供候选的分布，也可以生成整段示范。前缀来自哪里和学习信号由谁提供是两个问题。时间紧时只讲这一句。下一页切回学生预测。


**资料**

- [PyTorch，知识蒸馏的软目标](https://docs.pytorch.org/tutorials/beginner/knowledge_distillation_tutorial.html)
- 70%、20% 和 10% 为示意分布。
-->

---
title: 每个位置都有损失，一次训练用哪个？
layout: none
clicks: 4
---

<LessonPage :page="9" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　14:00–16:00**

- 第 14 分钟。可选“连播四帧”看一次训练全貌，播完点“回到前向传播”。图是通用网络示意。按依赖关系逐层计算，输入和权重已知，才能继续往前算。
- [click] 拿预测和目标算损失。请大家留意，只有知道模型给目标的概率，才能算这个位置的交叉熵。
- [click] 回到刚才两道题。本例只让这两个位置参与计分，暂时忽略其余位置。
- [click] 学生在两个位置给出 80% 和 60%，分别算损失。它们来自两个不同前缀，无需相加等于 100%。
- [click] 两个位置等权，所以取平均。扩展到一批样本也可以按有效 token 取平均。投票，第二处损失大就一定该听它的吗？


**资料**

- [画面取自锦恢《AI Infra 软核教程（一）为什么我们需要 AI Infra》](https://kirigaya.cn/blog/article?seq=384#category-9)，约 5.7、12.1、16.8、20.7 秒。
- 数值来自本讲的二分类教学模型，计算见 lib/training.mjs。
-->

---
title: 只看 0.367，怎么知道 w 该往哪边改？
layout: none
clicks: 4
---

<LessonPage :page="10" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　16:00–18:30**

- 只动这一个共享权重，其他量固定。先猜两处变化方向。可拖动滑杆，或直接按下一步。这里的试拨不会写入模型。
- [click] 把 w 从 0 暂时调到 0.01。两处损失分别约减 0.006、增 0.004。差商只给出近似斜率。按左键可复位，继续时自动回到起点。
- [click] 前向留下了计算关系。反向沿图逐层问，输入动一点，最终损失会变多少？这一步无需求逆，也无需给每个参数分一份损失。
- [click] 沿一条路径把局部变化率相乘。两条路径里的上下文系数分别是 3 和 −1。只动 w 时，损失的变化率叫它对 w 的偏导数。
- [click] 流回共享参数的贡献相加。这里先给两条路径各乘一半，所以梯度为 −0.1。损失更大的位置没占上风。答疑可把滑杆拉到 0.30，看平均损失反升。


**资料**

- [PyTorch，自动求导与计算图](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)
- [画面取自锦恢《AI Infra 软核教程（一）为什么我们需要 AI Infra》](https://kirigaya.cn/blog/article?seq=384#category-9)，约 16.8 秒。
- 数值来自本讲的二分类教学模型，计算见 lib/training.mjs。
- 两个目标的分数分别是 ln(4) + 3w 和 ln(1.5) − w。目标概率为 sigmoid(分数)，起点导数是 −0.6、+0.4。
-->

---
title: 更新之后，有一处更差了
layout: none
clicks: 4
---

<LessonPage :page="11" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　18:30–20:30**

- 这三行是训练程序的核心片段。演示从旧梯度已清空时开始。第一行计算本次目标。
- [click] 第二行根据前向时的计算图求梯度。假如两处恰好完全抵消，本例中 w 就不动，其他权重仍可能更新。
- [click] 第三行才改变权重。取学习率 1，不用动量和权重衰减。请大家预测哪一行会变差。
- [click] 观察绿色画面。真实模型会一起更新许多权重，得到梯度无需逐个试拨。现在还需要重新预测。
- [click] 逗号改善得多一些，两处的平均损失降低。这只说明本次教学目标改善，换题后表现要另测。


**资料**

- [画面取自锦恢《AI Infra 软核教程（一）为什么我们需要 AI Infra》](https://kirigaya.cn/blog/article?seq=384#category-9)，约 20.7 秒。
- [PyTorch，自动求导与计算图](https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html)
- 数值来自本讲的二分类教学模型，计算见 lib/training.mjs。
-->

---
title: 两条回答都正确，怎样教模型选？
layout: none
clicks: 2
---

<LessonPage :page="12" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　20:30–22:00**

- 第 20 分半，打开前面留下的选票。请大家为 A 或 B 举手。两条都事实正确，哪条更符合格式要求？
- [click] 假如只把 A 作为监督微调的示范，能否知道它当时胜过谁？
- [click] DPO 保留问题、胜负两条回答和选择结果。人的理由没有写在这一张选票里，还要看其他例子。


**资料**

- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: DPO 改了训练程序的哪一行？
layout: none
clicks: 3
---

<LessonPage :page="13" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　22:00–24:00**

- 把 A 和 B 分别接在同一问题后面，用真实前缀并行计分。只把回答部分的条件对数概率相加。这里算整条回答的概率，前面取平均则是规定训练时各位置的权重。
- [click] 参考模型在起点冻结。先只看生成 A 与 B 的概率比，从三分之一到二分之一，相对提高了 50%。B 仍然更常见。
- [click] β 设为 1，相对比值 1.5 对应人选 A 的预测概率 60%。标注者选了 A，就给 60% 取负对数。可试着改选 B，或把当前比值调回 1 比 3。继续前可点复位。
- [click] 第一行换成两条回答的偏好损失。模型越偏离这张选票的判断，损失越大。沿计算图求导并更新当前模型，参考模型不动。


**资料**

- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
- 本例 β = 1，令 r 为当前 A/B 与参考 A/B 的比值。预测选 A 的概率为 r/(1+r)。伪代码中 A 是胜者。
-->

---
title: 模型学会遵循要求，还是只会答两个字？
layout: none
clicks: 2
---

<LessonPage :page="14" :step="$clicks" :total="$frontmatter.clicks" :title="$frontmatter.title" />

<!--
**讲解　24:00–25:00**

- 回到没拿来微调的新题。让听众先定判分规则。除了事实，还要看格式。
- [click] 假设两个回答都是巴黎，哪一次该扣分？
- [click] 第二题没有按要求说完整的一句话。训练损失下降还不够，下一讲用留出样本比较模型版本。正文到这里结束，预留 5 分钟答疑。可以回放第 10 页或第 13 页。


**资料**

- 回答为构造的测试案例。
-->
