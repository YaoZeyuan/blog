```yaml
layout: talk
title: 一次DSH中，实际的对话压缩过程
section: 日志系统
view: compact
clicks: 5
surfaceRows:
  - seq: 598
    type: command/run
    detail: 执行 /compact
  - seq: 599
    type: compaction/start
    detail: 压缩开始
  - seq: 601
    type: compaction/summary
    detail: 记录生成的摘要、用量和压缩范围等
  - seq: 602
    type: user/message
    detail: 生成携带摘要的消息，执行 Surface 替换
    operation: replace
  - seq: 603
    type: compaction/end
    detail: 压缩结束
initialSurface: []
compaction:
  startSeq: 599
  summaryRecord:
    seq: 601
    note: 保存压缩记录，Surface 不变
  replacementSeq: 602
  replaceStartIndex: 1
  retainedSeqs:
    - 7
    - 594
  resultSurface:
    - seq: 7
      label: 系统提示词
    - seq: 602
      label: 压缩后的历史摘要消息
    - seq: 594
      label: 上一轮保留下来的模型回复
  retainedLabel: 7、594 保留
  historyRange: 8 ～ 590
  summaryNote: "调用模型生成摘要，等待 #602 执行 replace。"
  historyRetentionNote: 原始历史仍保存在 Event Log
```

<!--
再用来看一个会话压缩过程

压缩前事件列表：

|  seq | 事件类型           | 含义                                  |
| ---: | ------------------ | ------------------------------------- |
|  598 | command/run        | 执行 /compact                         |
|  599 | compaction/start   | 压缩开始                              |
|  601 | compaction/summary | 记录生成的摘要、用量和压缩范围等      |
|  602 | user/message       | 生成携带摘要的消息，执行 Surface 替换 |
|  603 | compaction/end     | 压缩结束                              |

压缩后大模型看到的日志，602消息替换了之前所有被压缩的内容

|  seq | 内容                     |
| ---: | ------------------------ |
|    7 | 系统提示词               |
|  602 | 压缩后的历史摘要消息     |
|  594 | 上一轮保留下来的模型回复 |

过程图

```mermaid
flowchart TD
    A["压缩前 Surface<br/>126 个节点"]

    A --\> B["7<br/>系统提示词"]
    A --\> C["8 ～ 590<br/>124 个历史消息节点"]
    A --\> D["594<br/>最后一次模型回复"]

    C --\> E["调用模型生成摘要"]
    E --\> F["601 compaction/summary<br/>保存压缩记录"]
    F --\> G["602 user/message<br/>执行 replace"]

    B --\> H["压缩后 Surface<br/>[7, 602, 594]"]
    G --\> H
    D --\> H

    H --\> I["下一次模型请求"]

    style C fill:#ffdddd,color:#333
    style G fill:#c8f5cf,color:#333
    style H fill:#cce5ff,color:#333
```
-->
