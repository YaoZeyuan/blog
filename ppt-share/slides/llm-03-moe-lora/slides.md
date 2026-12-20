---
theme: default
title: '[Draft] 大模型从训练到上线　第三讲　MoE 选了谁，LoRA 又改了谁？'
description: 把第二讲的乘法链换成带分支的网络。今天分别找出哪些运算执行了、梯度传到哪里、哪些参数能改。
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

- 把第二讲的乘法链换成带分支的网络。今天分别找出哪些运算执行了、梯度传到哪里、哪些参数能改。
-->

---
title: 选两个专家，会跳过整个 Transformer 层吗？
layout: none
clicks: 2
unit: 专家路由
scene: RouterLab
experiment: paths
---

<SeriesFrame :page="2" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　01:00–06:00**

- 回到第一讲的层内图，只替换 FFN。实际 Mixtral 一层是八选二，这里简化成四选二。
- [click] 第一枚 token 走 A 和 C。请观众记录这两个索引。
- [click] 第二枚走 B、D。逐位置的稀疏选择和整批的覆盖范围可以很不一样。


**资料**

- [Mixtral 论文第 2 节](https://arxiv.org/pdf/2401.04088#page=2)
-->

---
title: 怎么把一个梯度传回两个专家？
layout: none
clicks: 3
unit: 专家路由
scene: RouterLab
experiment: pass
---

<SeriesFrame :page="3" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　06:00–12:00**

- 先算 10 × 0.75 加 2 × 0.25。目标 9，半平方损失为 0.5。
- [click] 下游传来 8 − 9。回忆上次乘法节点要分别乘谁。
- [click] 把 A 的输出当成变量。它增大一点，合并输出只增加四分之三那么多。
- [click] C 得到 −0.25。这两个数是对专家输出的导数，内部权重还得继续反传。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 反向计算怎样知道前向走过哪条路？
layout: none
clicks: 2
unit: 专家路由
scene: Study
study: {"lead":"只看“是”这个位置。调出前向记录，或用相同条件重新计算。","rows":[["路由索引","A 和 C 的输出进入了加权求和。"],["系数和中间量","用 0.75、0.25 分配梯度，再沿专家内部继续回传。"],["同批其他位置","“北京”经过 B 和 D，它们也有机会收到梯度。"]],"ask":["只留最终损失，能恢复索引吗？","回传时需要用到哪些乘数？","查完执行路径，还要核对哪些参数开放给优化器。"]}
---

<SeriesFrame :page="4" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　12:00–15:00**

- 自动微分按本轮实际发生的张量运算构图。实现可能按批将样本分派给专家。
- [click] 可保留中间值或用检查点重算，路由和随机条件须一致。
- [click] 这里只追任务损失。额外的负载均衡损失、共享参数、优化器状态另算。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 选中了谁，和各占多少，是两件事
layout: none
clicks: 2
unit: 专家路由
scene: RouterLab
experiment: gate
---

<SeriesFrame :page="5" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　15:00–18:00**

- 只在已经选中的 A、C 间调比例。离散索引不直接求普通导数。
- [click] A 权重为 0.875 时恰好预测 9。令 A 权重为 a，输出 = 2 + 8a，因此损失对 a 的导数为 8 乘下游梯度。
- [click] 拖过 0.875，梯度变号。实际模型还能沿归一化权重回传到路由器。


**资料**

- [Mixtral 论文第 2 节](https://arxiv.org/pdf/2401.04088#page=2)
-->

---
title: 执行过，就一定能学到东西吗？
layout: none
clicks: 1
unit: 专家路由
scene: Study
study: {"lead":"假设每个分支的下游梯度均为 1，只追这一枚 token 的任务损失。","headers":["位置","参与前向","传给输入","参数允许更新"],"rows":[["未选中的专家 B","否",["？","本路径无贡献"],"是"],["ReLU 输入为 −2","是",["？","!0"],"无参数"],["冻结的乘法 y = 3x","是",["？","~3"],"否"]],"ask":["哪一行可以把梯度传回去，自己却保持不变？","冻结的乘法仍可把梯度送给上游。接下来用这个性质做微调。"]}
---

<SeriesFrame :page="6" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　18:00–20:00**

- ReLU 在负半轴恒为零。执行过与梯度非零之间没有必然关系。
- [click] 若把整个计算放进 no_grad，行为会不同。这里只冻结参数，仍为需要梯度的输入保留计算关系。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->

---
title: 给一张投影矩阵加一条可训练的支路
layout: none
clicks: 2
unit: 局部微调
scene: Study
study: {"lead":"切回第一讲的稠密模型。输入 x 同时走两条路，暂时省略缩放系数。","rows":[["冻结原权重","x → W → Wx"],["训练两张小矩阵","x → A → Ax → B → B(Ax)"],["把两路相加","Wx + B(Ax) = (W + BA)x"]],"ask":["先保留原模型的输出。","A 先把输入压到 r 维，再由 B 映回输出维度。","两条路在同一个线性投影汇合。为什么整网仍不能合成一张矩阵？"]}
---

<SeriesFrame :page="7" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　20:00–24:00**

- LoRA 的目标是学习这个投影的调整量。只冻结 W 仍需执行其前向。
- [click] 反传时上游可收到 W 转置乘下游梯度以及支路贡献。
- [click] 部署时固定适配器可把增量并入 W。层与层之间仍有非线性和依赖输入的注意力。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 32 层都选 Q、V，一共要挂多少处？
layout: none
clicks: 1
unit: 局部微调
scene: Study
study: {"lead":"每层选两个逻辑投影，每处都有自己的一对 A、B。各处共同优化同一个训练目标。","headers":["范围","原有投影","接入位置","新增小矩阵"],"rows":[["第 1 层","Q、K、V、O 等","Q、V",["？","4"]],["第 2 层","Q、K、V、O 等","Q、V",["？","4"]],["全部 32 层","每层 7 张主要矩阵",["？","*64"],["？","+128"]]],"ask":["先数位置，再数矩阵。","这一套选择只动 64 处的适配器。还可以换位置、换层数。"]}
---

<SeriesFrame :page="8" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　24:00–27:00**

- 举例只选择 Q、V，实际可选别的子集。对分组查询注意力，Q 和 V 的形状也可能不同。
- [click] 每个位置单独维护自己的两张矩阵。拿 128 张小矩阵和 224 张大矩阵比较张数无法得到参数比例。


**资料**

- [Meta 论文表 3](https://arxiv.org/pdf/2407.21783#page=7)、[Llama 模型实现](https://github.com/meta-llama/llama-models/blob/main/models/llama3/model.py)
-->

---
title: 两张小矩阵的尺寸怎么定？
layout: none
clicks: 1
unit: 局部微调
scene: Study
study: {"lead":"目标调整量 ΔW 有 X 行、Y 列。右边的 A 先作用在输入上。","headers":["运算","左边矩阵","右边输入","结果"],"rows":[["Ax","r × Y","Y × 1",["？","~r × 1"]],["B(Ax)","X × r","r × 1",["？","~X × 1"]],["BA","X × r","r × Y",["？","*X × Y"]]],"ask":["一列乘一行，已经能填满整张表，为什么还要 r？","结果的尺寸对了。接下来要看每一格能否按要求填写。"]}
---

<SeriesFrame :page="9" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　27:00–29:00**

- 先把 r 设为 1，此时 B 是列向量，A 是行向量，乘积叫外积。
- [click] 请观众暂时只看某一行。结果的每一行都与 A 成比例。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 一列乘一行，能填出哪 16 个数？
layout: none
clicks: 2
unit: 矩阵的秩
scene: Directions
experiment: rows
---

<SeriesFrame :page="10" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　29:00–33:00**

- 请一位观众读出模板，另一位读出倍数。
- [click] 揭晓第二到四行。8 个参数改了许多格，行之间有固定关系。
- [click] 把末项改成 3。再设想模板末项为 1，所有格都非零，但仍然只用一个方向。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 只调倍数，能把 [1, 0] 变成 [0, 1] 吗？
layout: none
clicks: 3
unit: 矩阵的秩
scene: Directions
experiment: fail
---

<SeriesFrame :page="11" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　33:00–37:00**

- 让观众自己拖动滑块。目标是两行分别为 [1, 0] 和 [0, 1]。
- [click] 取 0，第一格对了，第二格仍错。
- [click] 即使允许负数、分数，第二格始终为零。
- [click] 加上第二个独立模板。对一般矩阵，消成阶梯形后非零行的数目就是秩。这不会保留原线性映射。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 消元后还剩几行？
layout: none
clicks: 1
unit: 矩阵的秩
scene: Study
study: {"lead":"第二行减去第一行的两倍。看右边还剩几个独立方向。","headers":["原第一行","原第二行","新的第二行","秩"],"rows":[["[1, 2]","[2, 4]",["？","[0, 0]"],["？","*1"]],["[1, 2]","[2, 5]",["？","[0, 1]"],["？","+2"]]],"ask":["右下角只差 1，结果会变吗？","秩只数独立方向。同秩的矩阵仍可能把同一个输入变成不同输出。"]}
---

<SeriesFrame :page="12" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　37:00–39:00**

- 让观众指出哪一组可由一个模板构造。
- [click] 回忆第一讲的单位阵反例。奇异方阵仅靠行变换也未必能化成全是 0 和 1，例如第一行 [1, 2]、第二行全零。
-->

---
title: 把秩上限从 1 拖到 4，会多出哪些方向？
layout: none
clicks: 4
unit: 矩阵的秩
scene: RankLab
experiment: rank
---

<SeriesFrame :page="13" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　39:00–46:00**

- 并排看 B、A、乘积与目标。点击乘积格子就能检查相应的行和列。矩阵乘法把 r 个外积相加。
- [click] r = 2 已有 16 个参数，与直接训练相同，仍不能表示这个目标。
- [click] 请观众指出下一步 B 要添一列还是一行。
- [click] r = 4 时有 32 个参数，可以精确表示单位阵。r 给出上限，实际乘积的秩还可能更小。
- [click] 点第四行第二列，读出四项之和，再换到第四行第四列。这里选取坐标轴只是示范，真实训练会学习方向。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 回到一张 4096 × 4096 的投影矩阵
layout: none
clicks: 1
unit: 参数成本
scene: Study
study: {"lead":"同一处投影，LoRA 取 r = 8。只比较这一处需要训练的参数。","headers":["方案","参数形状","可训练参数","占全量比例"],"rows":[["全量微调","4096 × 4096","16,777,216","100%"],["LoRA","4096 × 8 加 8 × 4096",["？","*65,536"],["？","+1/256"]]],"ask":["这个分数能直接当作训练耗时之比吗？","梯度和优化器状态少了，原矩阵仍要执行。训练提速要实测。"]}
---

<SeriesFrame :page="14" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　46:00–49:00**

- 一张矩阵一般需要 XY 个参数，适配器需要 r(X + Y) 个。
- [click] 冻结后可省掉 W 的参数梯度及对应优化器状态。还要考虑激活、读写和额外计算。别把这一张的比例外推到整网。


**资料**

- [LoRA 论文第 4 节](https://arxiv.org/pdf/2106.09685#page=4)
-->

---
title: 要断言某处没更新，你会查哪一列？
layout: none
clicks: 1
unit: 参数成本
scene: Study
study: {"lead":"把路由记录、梯度和优化器配置放在一起看。","headers":["观察","能断言什么","还要查什么"],"rows":[["“是”没选 B",["？","本位置没走 B"],["？","同批其他位置"]],["W 已冻结",["？","W 自己不改"],["？","上游梯度是否连通"]]],"ask":["没选 B，整批 B 都不更新吗？W 被冻结，上游还能学吗？","假定我们已经选好训练位置。下一讲讨论用什么样的数据教模型。"]}
---

<SeriesFrame :page="15" :step="$clicks" :meta="$frontmatter" />

<!--
**讲解　49:00–50:00**

- 请观众独立回答两问。
- [click] 区分整批路径和单个位置，区分冻结与切断计算图。把这一套 LoRA 设置交给下一讲。

**答疑　50:00–60:00**

- 请一位观众解释为什么只看一枚 token 不能判断整批 B 的更新，再请另一位解释冻结 W 后上游如何收到梯度。可回放第 13 页，逐格检查行列相乘。


**资料**

- [PyTorch 的自动微分与计算图](https://docs.pytorch.org/docs/main/notes/autograd.html)
-->
