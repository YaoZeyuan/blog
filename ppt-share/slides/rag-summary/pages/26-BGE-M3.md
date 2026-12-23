---
id: m3
title: BGE-M3 同时支持 3 种检索方式
topic: 请求编码
widths: [23,43,34]
---

| 类型         | 文本表示                     | 匹配方式         |
| ------------ | ---------------------------- | ---------------- |
| Dense        | 整段文本生成一个 1024 维向量 | 整体语义匹配     |
| Sparse       | 每个 Token 对应一个权重      | 关键词匹配       |
| Multi-Vector | 每个 Token 对应一个稠密向量  | Token 级语义匹配 |

**M3 本身也代表三个 Multi**

Multi-Lingual（多语言）、Multi-Functionality（多种检索方式）、Multi-Granularity（多粒度文本，支持最长 8192 Token）

::source::

[BGE-M3 官方说明](https://huggingface.co/BAAI/bge-m3)
