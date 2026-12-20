---
theme: default
title: '[Draft] 大模型从训练到上线　第一讲　一个 8B 模型怎样接出“北京”？'
description: 先请大家补完“中国的首都是……”。这次跟着一个位置，看看权重怎样把一段输入变成下一项的概率。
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

- 先请大家补完“中国的首都是……”。这次跟着一个位置，看看权重怎样把一段输入变成下一项的概率。
-->

---
title: 模型一次生成多少文字？
layout: none
clicks: 4
unit: 续写
scene: TextLesson
original: 2
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–06:00**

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
unit: 训练全景
scene: TextLesson
original: 3
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　06:00–09:00**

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
unit: 训练全景
scene: TextLesson
original: 4
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　09:00–13:00**

- 这里讲一种常见的训练顺序。把每一阶段对应的数据讲清楚就够了。预训练先让基础模型学续写。
- [click] SFT 的样本里有指令和示范。问题提供上下文，这个例子只给助手的回答计分。
- [click] 再放入两条回答和一张选票。标注者选了 A，第四讲回来看怎样利用这个比较。
- [click] 用留出的新题比较版本，再选择上线的权重。过渡到下一页，期待它答北京，怎样衡量离目标还有多远？


**资料**

- [Hugging Face TRL，SFT 的标签错位、掩码与交叉熵](https://huggingface.co/docs/trl/sft_trainer)
- [DPO 原论文第 4 节，公式（7）](https://arxiv.org/pdf/2305.18290v2#page=4)
-->

---
title: 把两行代码写成矩阵，会丢掉什么？
layout: none
clicks: 2
unit: 矩阵与输出
scene: ModelLab
experiment: matrix
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　13:00–18:00**

- 先只看乘法。把第一组系数排成一行，第二组排成另一行。
- [click] 请观众读出 4 和 2。把两行分别缩放，让主元都变成 1。
- [click] 同样的输入现在得到 2 和 4。切回原权重，提醒大家化简改变了具体映射。
-->

---
title: 行变换保留了哪一个答案？
layout: none
clicks: 2
unit: 矩阵与输出
scene: Study
study: {"lead":"同一组方程，分别看左边的系数和右边的常数。","headers":["操作","第一行","第二行","方程的解"],"rows":[["原方程","2x = 4","0.5y = 2","(2, 4)"],["两边一起缩放",["·","x = 2"],["·","y = 4"],["·","+(2, 4)"]],["只改左边",["·","·","x = 4"],["·","·","y = 2"],["·","·","!(4, 2)"]]],"ask":["先把两行左边的系数都化成 1。右边怎么办？","方程的解保住了。如果右边不跟着变呢？","权重的小数决定放大和缩小的倍数。只留下单位阵就丢了这些倍数。"]}
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　18:00–21:00**

- 请大家从两个等式中读出原解。
- [click] 第一行两边除以 2，第二行两边乘 2。
- [click] 故意只变左边。可逆方阵能这样化简，奇异方阵的行最简形仍可能带小数。
-->

---
title: “是”进入模型后变成了什么？
layout: none
clicks: 2
unit: 模型内部
scene: Study
study: {"lead":"中国　的　首都　是","rows":[["分词器","每个片段得到一个词表编号。"],["词嵌入表","按编号取出一行。8B 示例中这一行有 4,096 个数。"],["上下文表示","每一层都能结合前文更新这组数。"]],"ask":["编号大一倍，意思也强一倍吗？","查到的一行是起点。换个句子，“是”的前文也会变。","要让“是”用到前文，先看一层注意力怎样读信息。"]}
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　21:00–24:00**

- 把编号看成查表的键。
- [click] 词表的每一行是训练过的向量。
- [click] 对比“中国的首都是”和“这本书是”，相同的词可以有不同的上下文表示。


**资料**

- [Meta 论文表 3](https://arxiv.org/pdf/2407.21783#page=7)、[Llama 模型实现](https://github.com/meta-llama/llama-models/blob/main/models/llama3/model.py)
-->

---
title: 一个位置怎样读到前文？
layout: none
clicks: 2
unit: 模型内部
scene: ModelLab
experiment: focus
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　24:00–28:00**

- 演示一个注意力头。当前位置也可见，未来位置不可见。
- [click] 给定查询一的示意结果，四个权重之和为一。高权重意味着这一头更多地取用了相应的值。
- [click] 只切换查询，键和值保持固定。投影权重是模型参数，图中匹配权重随输入改变。


**资料**

- [Transformer 论文第 3 节](https://arxiv.org/pdf/1706.03762#page=3)
-->

---
title: 一层算完，为什么还能接下一层？
layout: none
clicks: 3
unit: 模型内部
scene: Study
study: {"lead":"每个位置在块的入口和出口都是 4,096 维。以下按计算顺序展开。","rows":[["注意力","归一化后算 Q、K、V。各头的结果合并后再投影。"],["残差连接","把注意力的输出加回原输入。"],["前馈网络","再归一化。两条投影扩到 14,336 维，门控后投回原宽。"],["下一个块","加回残差后交给下一块。末层归一化后给词表打分。"]],"ask":["Wk 和这次算出的 K 能互换吗？","两路相加时，对应位置的向量宽度要相同。","中间可以变宽，出口为什么要回到 4,096 维？","最后用 Softmax 把词表分数转换为概率。"]}
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　28:00–32:00**

- Wk 是学到的权重，K 是本次计算结果。
- [click] 残差保留原来的路径。
- [click] Llama 使用 SiLU 和逐元素乘法构成门控。
- [click] 输出投影给每个候选一个分数，下一步是按策略选择 token。


**资料**

- [Meta 论文表 3](https://arxiv.org/pdf/2407.21783#page=7)、[Llama 模型实现](https://github.com/meta-llama/llama-models/blob/main/models/llama3/model.py)
-->

---
title: 这么多层能提前乘成一张矩阵吗？
layout: none
clicks: 2
unit: 模型内部
scene: ModelLab
experiment: relu
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　32:00–36:00**

- 两次乘法可以结合。先给正数，看看插入一个操作后有没有区别。
- [click] 换成负数。ReLU 在这里把结果截到零。
- [click] 回到正一，要求同一乘数同时解释两次。真实模型还有随上下文变化的注意力和门控。


**资料**

- [Meta 论文表 3](https://arxiv.org/pdf/2407.21783#page=7)、[Llama 模型实现](https://github.com/meta-llama/llama-models/blob/main/models/llama3/model.py)
-->

---
title: 80 亿个参数都在哪里？
layout: none
clicks: 2
unit: 模型内部
scene: ModelLab
experiment: bill
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　36:00–40:00**

- 注意力两张 4096×4096 和两张 1024×4096。前馈三张各有 4096×14336 个数。只看数量级。
- [click] 相加再乘 32。逻辑投影可在实现中合并存储。
- [click] 两张词表相关的大矩阵之外还要计入归一化权重。即使能把 1T 排成百万乘百万的方阵，也推不出结构。


**资料**

- [Meta 论文表 3](https://arxiv.org/pdf/2407.21783#page=7)、[Llama 模型实现](https://github.com/meta-llama/llama-models/blob/main/models/llama3/model.py)
-->

---
title: 把整句交给模型，它会偷看答案吗？
layout: none
clicks: 3
unit: 训练与预测
scene: VisibleContext
original: 7
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　40:00–46:00**

- 第 5 列只看得到北京为止。目标列是训练程序拿来核对的答案。
- [click] 假设模型刚才猜了句号。第 7 列依然用原文的逗号和北方。拿真实前缀做题干叫 teacher forcing。
- [click] 把两行叠起来看。因果掩码限制每个位置能用的上下文。Transformer 同一层里的各位置可以并行算，不必分别跑每个前缀。层与层仍有依赖。
- [click] 自由生成没有现成的下文。模型真选了句号，下一步读到的就是句号。这解释了训练与逐步生成的差别。


**资料**

- [Transformer 论文，第 3 节](https://arxiv.org/pdf/1706.03762#page=3)
- [PyTorch，teacher forcing](https://docs.pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html)
-->

---
title: 两次都答上海，哪次更好？
layout: none
clicks: 1
unit: 训练与预测
scene: PredictionLoss
original: 5
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　46:00–48:00**

- 回到中国首都这个问题。两次输出都错了。只看答对率，能分辨这两个版本吗？先等大家表态。
- [click] 这个二选一例子里，正确答案的概率从 40% 升到了 45%，还未超过上海。需要一个能看出这种变化的分数。


**资料**

- 两次预测为独立教学示例，与后面的共享权重实验分开。
-->

---
title: 怎样把预测变成一个损失值？
layout: none
clicks: 1
unit: 训练与预测
scene: PredictionLoss
original: 6
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　48:00–49:00**

- 损失函数就是评分规则。原文指定的目标是北京，所以把北京的概率代进去。用自然对数。观众只要判断变大还是变小。
- [click] 0.916 降到了 0.799。如果有人问为什么取对数，可以先说生成整段文字要连乘各步概率，取对数就能逐项相加。一整句需要等前面答对吗？


**资料**

- [Hugging Face TRL，SFT 的标签错位、掩码与交叉熵](https://huggingface.co/docs/trl/sft_trainer)
- −ln(0.4) ≈ 0.916，−ln(0.45) ≈ 0.799。
-->

---
title: 两次都答上海，能下什么结论？
layout: none
clicks: 1
unit: 训练与预测
scene: Study
study: {"lead":"目标是北京，两次都取概率最高的候选。","rows":[["同一道题","北京从 40% 到 45%，损失从 0.916 降至 0.799。"],["换一组新题","能否答对、是否遵循格式，要另拿没用来调参的题验证。"]],"ask":["如果同事说这一步白练了，你会指给他看哪一个数？","下一讲，只拿到一个 Loss，程序怎么知道每个权重该往哪边调？"]}
---

<SeriesFrame :page="15" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　49:00–50:00**

- 让观众分别从评分和生成两个角度回答。
- [click] 本题的分数更好并不保证新题进步。请同事说一条还需要的证据。

**答疑　50:00–60:00**

- 请大家给出一个能区分“概率提高”和“能答对新题”的测试。需要时回到单位阵或负输入实验。
-->
