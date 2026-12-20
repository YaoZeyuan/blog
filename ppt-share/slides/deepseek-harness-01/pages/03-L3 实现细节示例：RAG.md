```yaml
layout: talk
title: L3 实现细节示例：RAG
section: 概要
view: feature
clicks: 1
image: 2
wide: true
steps:
  - paragraphs:
      - RAG/检索增强生成，本身就是离线建库到在线检索的复杂工程，哪怕文档切分Chunking本身都可以发表n篇论文
  - paragraphs:
      - 例如 NeurIPS 2026 的论文：通过统计/假设检验识别文档切分位置，欢迎围观 [https://arxiv.org/abs/2612.17483](https://arxiv.org/abs/2612.17483)  / [文章解析](https://mp.weixin.qq.com/s/NH3Mf1XbmJyqAP6NtWXMLQ)
```

<!--

举个例子，RAG 属于 L2 工具调用的一部分。它大致可以分为离线建库和在线检索两部分。对于最简单的关键字匹配+在线检索，这对应的是哪家互联网公司的业务？答案是百度。

而离线建库中文档切分，如何判断切分文档时要从哪里分隔，但这一部分也不断有论文出现。 例如孟加拉国研究人员发表在 NeurIPS 2026 的[论文](https://arxiv.org/abs/2612.17483)：[通过统计检验确定切分位置](https://mp.weixin.qq.com/s/NH3Mf1XbmJyqAP6NtWXMLQ)。具体内容可以忽略，大家了解这部分可做的事情非常多就好

-->
