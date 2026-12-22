---
id: agent
title: Agentic RAG
view: chapter
level: 1
summary: 借助 LLM 增强 RAG 过程
links:
  - to: route
    label: Query Router
    detail: 根据用户意图，把查询路由到不同的检索源
  - to: correct
    label: 自纠正检索
    detail: 让 LLM 评估检索结果和原始问题的相关性
  - to: steps
    label: 多步推理
    detail: 面对复杂问题，先拆解成子问题，分步检索再合成
---

以上 RAG 都是“单次流水线”模式。

用户提问 → 检索 → 拼 prompt → 生成

让 LLM 自己判断检索质量，不满意就改写查询重新检索，甚至路由到不同的数据源。

<!--
你怎么知道检索回来的东西是对的？

如果检索结果不相关，模型要么瞎编（幻觉，hallucination，LLM 一本正经编造不存在的事实），要么给出一个和用户问题不沾边的回答。传统 RAG 没有任何自我纠错能力——它是一个开环系统。

Agentic RAG（带 Agent 能力的 RAG）就是把这个开环变成闭环。让 LLM 自己判断检索质量，不满意就改写查询重新检索，甚至路由到不同的数据源。
-->
