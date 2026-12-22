---
id: tokens
title: Token 统计
topic: Chunking 工程
view: art-right
---

### Tokenizer

使用和线上检索相同的 LLM 对应的 tokenizer 进行识别，以避免 token 长度不准确，在后续管理上下文窗口时影响统计。

::right::

<TokenArt />

::bottom::

入库前用 Embedding 模型的 tokenizer 校验上限，拼 Prompt 时再按生成模型核算。

::source::

[ChallengeHub《厦门国际银行 RAG 初赛方案分享》](https://mp.weixin.qq.com/s/wJ6Zk_Wu4O3wcSWs0NnL_w)
