---
id: fusion
title: 通过 RRF 对三路检索结果进行合并
topic: 混合检索
lead: RRF 只使用排名信息，因此可以直接融合 BM25 得分、余弦相似度等不同量纲的检索结果，无需对原始分数做归一化。
view: compare
tone: wash
---

### 原理

单路检索排名越靠前，贡献越大。

<v-click>

被多路检索同时召回的文档，可以累加多路贡献。

</v-click>

::right::

<v-click>

### 加权 RRF

可以为不同策略配置不同权重，以加强某一类结果的重要度。

</v-click>

::source::

[Elastic 文档介绍](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion)　·　[OpenSearch 文档介绍（支持加权）](https://docs.opensearch.org/latest/vector-search/ai-search/hybrid-search/rrf/)
