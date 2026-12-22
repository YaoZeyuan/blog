---
id: boundaries
title: Chunking 工程：如何切分
topic: 切分策略
lead: 将长文档切分成可以单独检索的文本块，每一块称为一个 chunk。
widths: [21,44,35]
density: compact
---

| 切分方式 | 切分标准 | 代价 |
| --- | --- | --- |
| 固定长度切分 | 每隔指定字数或 token 数切分 | 可能在句子中间截断，导致语义不完整 |
| 递归字符切分 | 按优先级依次尝试不同的分隔符，逐级降级，直到 chunk 大小达标 | 同上 |
| 基于结构切分 | 按章节标题、条款、函数或类的边界切分 | — |
| 语义切分 | 相邻句子讨论的话题明显变化处 | — |

::source::

[递归客《RAG 系统的基础设施》](https://inferloop.dev/llm-infra/rag-infra/)
