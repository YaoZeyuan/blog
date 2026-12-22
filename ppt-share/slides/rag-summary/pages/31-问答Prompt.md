---
id: prompt
title: 问答 Prompt 构建
topic: 厦门国际银行 RAG 初赛方案
view: prompt
---

取前 6 个检索结果，格式化为 `【参考文档1】\n{内容}` 的形式，交由 LLM 生成答案。

<v-click>

### 不同参考文档数对召回率的影响

经过实验发现，太多的检索结果会引入噪音，**6 个结果在信息量和准确性之间达到了比较好的平衡**，并且召回率也比较高。

</v-click>

::source::

[怎么短平快地把 RAG 做好：厦门国际银行 RAG 初赛方案分享](https://mp.weixin.qq.com/s/wJ6Zk_Wu4O3wcSWs0NnL_w)
