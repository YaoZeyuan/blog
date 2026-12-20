```yaml
layout: talk
title: 压缩前的 Surface 和压缩后的 Surface
section: 日志系统
view: replace
clicks: 3
replacement:
  eventLabels:
    - 系统提示词
    - 用户 A
    - 回答 A
    - 用户 B
    - 回答 B
    - 用户 C
    - 回答 C
    - 历史摘要
  notes:
    - 原始事件顺序，也是当前 Surface 的顺序。
    - 事件 8 刚刚写入日志。仅过滤消息类型，会把它放到事件 6、7 之后。
    - replace：用事件 8 替换 Surface 当前的事件 2–5。
    - Surface 顺序是 [1, 8, 6, 7]，原始 Event Log 仍保留 1–8。
  logTitle: Event Log
  logSubtitle: 按记录顺序，只追加
  surfaceTitle: Surface
  surfaceSubtitle: 下一次模型可见历史
  filterStatus: filter → [1, 2, 3, 4, 5, 6, 7, 8]
  replaceStatus: replace(2…5, 8)
  appendStatus: "SurfaceOp: append"
  wrongPlacement: "原始日志中，摘要操作位于 6、7 之后"
  correctPlacement: 呈现给LLM时，摘要出现在 6、7 之前
```

<!--
但考虑到压缩后，就会出现这样的神奇场景

假设当前有17号事件，需要对15触发压缩----记为8号

那么8号事件作为1~5的总结，需要出现在6/7号之前 非常合理，但按顺序执行的filter就没法用了

```mermaid
flowchart TB
    subgraph BEFORE["压缩前的 Surface"]
        direction LR
        A1["1 系统提示词"] --\> A2["2 用户 A"]
        A2 --\> A3["3 回答 A"]
        A3 --\> A4["4 用户 B"]
        A4 --\> A5["5 回答 B"]
        A5 --\> A6["6 用户 C"]
        A6 --\> A7["7 回答 C"]
    end

    subgraph AFTER["压缩后的 Surface"]
        direction LR
        B1["1 系统提示词"] --\> B8["8 历史摘要"]
        B8 --\> B6["6 用户 C"]
        B6 --\> B7["7 回答 C"]
    end

    A2 -.-\> B8
    A3 -.-\> B8
    A4 -.-\> B8
    A5 -.-\> B8

    style A2 fill:#ffdddd,color:#333
    style A3 fill:#ffdddd,color:#333
    style A4 fill:#ffdddd,color:#333
    style A5 fill:#ffdddd,color:#333
    style B8 fill:#c8f5cf,color:#333
	
```
-->
