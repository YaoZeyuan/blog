---
id: vectors
title: 稠密检索与学习型稀疏向量
topic: 语义检索
view: wide-right
density: compact
---

### Dense Retrieval（稠密检索）

把文本编码成 dense 向量后按相似度搜索。

### 学习型稀疏向量（Sparse）

用支持稀疏输出的 Embedding 模型，由模型决定每个 token 的权重。

::right::

<VectorBars />

<VectorBars sparse />

::bottom::

SPLADE 让 BERT 类模型直接输出每个 token 的权重，能学到「同义词扩展」之类的语义信息。

::source::

[SPLADE 在稀疏向量搜索中的原理与应用详解](https://mp.weixin.qq.com/s/F3RLP483HizSmSeZlwzJyw)
