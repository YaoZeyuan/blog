---
theme: default
title: '[Draft] 大模型从训练到上线　第二讲　一个 Loss，怎么改动这么多参数？'
description: 上一讲的模型两次都答上海。今天先换成三个乘法，看看训练日志里单独一行 loss = 2 能告诉我们多少。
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

- 上一讲的模型两次都答上海。今天先换成三个乘法，看看训练日志里单独一行 loss = 2 能告诉我们多少。
-->

---
title: 损失都是 2，应该往哪边调？
layout: none
clicks: 2
unit: 试拨权重
scene: LossCurve
experiment: curve
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–05:00**

- 先遮住预测值，读一行日志。用半平方损失代替上一讲的交叉熵，便于我们看方向。
- [click] 预测 18 和 22 离目标同样远，分别要往右、往左走。斜率分别为 −2、+2。
- [click] 给每位听众指定一个参数。大家即使知道 22 过大，也要先知道自己负责的是哪次运算。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 同样减去 0.01，哪个权重影响最大？
layout: none
clicks: 4
unit: 试拨权重
scene: GradientLab
experiment: probe
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　05:00–12:00**

- 沿着三个乘法读出 1、2、6、24。目标 20，半平方损失为 8。先投票。
- [click] 第一个乘数变成 1.99，变化被后两次乘法放大了 12 倍。
- [click] 恢复起点，换动第二个乘数。模型输出只少了 0.08。
- [click] 第三个乘数动同样多，输出少了 0.06。
- [click] 三次损失各自下降 0.4728、0.3168、0.2382。除以改变量可近似估算变化率。再缩小拨动幅度会怎样？


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 在一个乘法节点，反向要算哪两个数？
layout: none
clicks: 2
unit: 反向传播
scene: Study
study: {"lead":"最后一个节点把输入 6 乘以权重 4。下游告诉它，输出增加 0.001，损失约增加 0.004。","rows":[["下游传来","预测值减目标值，24 − 20 = 4"],["给自己的权重","权重动一点，输出放大 6 倍。梯度是 4 × 6 = 24"],["回传给前一层","输入动一点，输出放大 4 倍。回传 4 × 4 = 16"]],"ask":["把其他量固定住，想象一次只拨一个数。","权重旁边的 24 是变化率。它的数值碰巧和预测值相同。","一个数留给优化器，一个数送回上游。"]}
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　12:00–15:00**

- 令 y = h × w。输出对输入的偏导是 w，对权重的偏导是 h。先看损失那里传来的导数。
- [click] 对 w 求导，链式法则给出 ∂L/∂w = (∂L/∂y)h。
- [click] 对 h 求导得到 (∂L/∂y)w。请观众分别指出 6 和 4 来自哪一段前向。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 把三次乘法倒着走一遍
layout: none
clicks: 4
unit: 反向传播
scene: GradientLab
experiment: back
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　15:00–20:00**

- 把权重和中间量保留下来，反向时可以直接复用。
- [click] 从损失函数得到 4。
- [click] 第三层算出参数梯度 24，回传 16。
- [click] 第二层收到 16，分别乘以 2 和 3。哪个值要送给第一层？
- [click] 第一层收到 48，乘以输入 1。鼓励大家从右往左念一遍，再把参数梯度按原顺序排列。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 哪三个数要交给优化器？
layout: none
clicks: 1
unit: 反向传播
scene: Study
study: {"lead":"两行数按同一层编号对齐。上面一行从右往左读。","headers":["读数","第 1 层","第 2 层","第 3 层"],"rows":[["下游传来的梯度","~48","~16","~4"],["当前层的输入","1","2","6"],["权重的梯度",["？","*48"],["？","*32"],["？","*24"]]],"ask":["把每列的两个数相乘。","这三个偏导数组成梯度。它们加起来不等于 Loss，也无需相等。"]}
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　20:00–22:00**

- 让观众回忆三次试拨的排序。
- [click] 一次逆向遍历复用了下游算出的结果，大模型也无须为每个参数单独跑一次前向。共享节点需要先累加各路贡献。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 三种改法都能得到 20，你选哪种？
layout: none
clicks: 1
unit: 优化器
scene: Study
study: {"lead":"从 (2, 3, 4) 出发，每个方案只改一个权重。","headers":["方案","w₁","w₂","w₃","预测值","损失"],"rows":[["A","*5/3","3","4",["？","20"],["？","+0"]],["B","2","*2.5","4",["？","20"],["？","+0"]],["C","2","3","*10/3",["？","20"],["？","+0"]]],"ask":["你会把哪个答案写进训练程序？","三种改法对任意输入 x 都会输出 20x。还有别的走法吗？"]}
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　22:00–26:00**

- 每组选一项，说明是否考虑了可训练范围和改动大小。
- [click] 这个例子有无穷多组解，而且三项连乘满足 20 后，对任意 x 映射都一样。若讨论泛化，另比较 20x 与恒为 20 的输出。
-->

---
title: 普通梯度下降会同时改三项
layout: none
clicks: 1
unit: 优化器
scene: Study
study: {"lead":"学习率取 0.001。新权重 = 旧权重 − 学习率 × 该权重的梯度。","headers":["参数","旧权重","梯度","减去","新权重"],"rows":[["w₁","2","48","0.048",["？","*1.952"]],["w₂","3","32","0.032",["？","*2.968"]],["w₃","4","24","0.024",["？","*3.976"]]],"ask":["先算第一行。下一行要用更新前的梯度，还是重新求一次？","三项都按原位置的梯度更新。重新相乘得 23.035，损失约为 4.606。"]}
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　26:00–30:00**

- 方向来自当前点的梯度，步幅取决于学习率。在欧氏距离相同的微小步长下，负梯度方向的一阶下降最快。
- [click] 普通梯度下降没有在 A、B、C 中投票。三项新权重一起写回，离目标还差一些。下一步要重新前向。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 学习率放大十倍，损失会降得更快吗？
layout: none
clicks: 4
unit: 优化器
scene: GradientLab
experiment: update
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　30:00–35:00**

- 复位三项，先猜哪一次调用实际写回权重。
- [click] backward() 只产生梯度。
- [click] step() 用 0.001 走一步，验证刚才的手算。
- [click] 复位，用 0.01，跨过了最低点。原来算的局部方向没错，步子太大也会走远。
- [click] 再次复位，冻结前两项，只让第三项按 0.001 更新。请指出前向仍然参与的两个权重。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 拿到梯度后，还要知道哪些设置？
layout: none
clicks: 2
unit: 优化器
scene: Study
study: {"lead":"两次训练从相同权重出发，梯度也相同。","rows":[["参数范围","冻结前两项，只有 w₃ 可以改动。"],["学习率","同一梯度乘上不同步长，会到达不同位置。"],["优化器状态","Adam 还会参考梯度及其平方的历史移动平均。"]],"ask":["先查哪些参数在优化器里。","再核对实际步长。","下一题回到文本，多处预测共用一个参数。"]}
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　35:00–37:00**

- 让观众指出上一屏最后一次改了哪一项。
- [click] 同一损失和梯度并不保证同一次更新。
- [click] 介绍 Adam 的两个历史量即可。接下来清空状态，回到普通梯度下降。


**资料**

- [Adam 论文算法 1](https://arxiv.org/abs/1412.6980)
-->

---
title: 每个位置都有损失，一次训练用哪个？
layout: none
clicks: 4
unit: 共享权重
scene: TrainStep
original: 9
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　37:00–40:00**

- 可选“连播四帧”看一次训练全貌，播完点“回到前向传播”。图是通用网络示意。按依赖关系逐层计算，输入和权重已知，才能继续往前算。
- [click] 拿预测和目标算损失。请大家留意，只有知道模型给目标的概率，才能算这个位置的交叉熵。
- [click] 回到第一讲的句子，预测“北京”后的逗号和“北方”后的“最大的”。本例只让这两个位置参与计分，暂时忽略其余位置。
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
unit: 共享权重
scene: TrainStep
original: 10
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　40:00–44:00**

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
unit: 共享权重
scene: TrainStep
original: 11
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　44:00–47:00**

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
title: 两条路径抵消了，模型会停下来吗？
layout: none
clicks: 1
unit: 共享权重
scene: Study
study: {"lead":"两处损失取平均。换一组局部导数，用普通梯度下降，不加动量和权重衰减。","headers":["参数","位置甲","位置乙","平均梯度","更新方向"],"rows":[["w","−0.6","+0.6",["？","*0"],["？","不动"]],["v","+0.4","+0.2",["？","~+0.3"],["？","+减小"]]],"ask":["哪个位置的损失更大，能决定谁赢吗？","每个参数分别合并各路梯度。下次如果有的分支根本没走呢？"]}
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　47:00–50:00**

- 把上一题里较大的损失与较大的导数区分开。先让观众选整个模型停下、单个参数停下或无法判断。
- [click] w 恰好抵消，v 仍在更新。再问如果拿到一份只有损失和学习率的训练日志，能否重放这一步。

**答疑　50:00–60:00**

- 请听众列出重放一次参数更新所需的记录。至少要有原权重、梯度或重算梯度所需的输入和执行条件、优化器配置与相关状态。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->
