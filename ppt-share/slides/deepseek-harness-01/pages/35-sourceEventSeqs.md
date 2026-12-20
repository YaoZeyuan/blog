```yaml
layout: talk
title: sourceEventSeqs
section: 日志系统
view: sources
clicks: 1
sourceExamples:
  - heading: 工具执行结果
    currentLabel: 工具执行结果
    event:
      seq: 21
      type: tool/result
      surfaceOp: append
      sourceEventSeqs:
        - 20
    sourceLabels:
      - tool/call
    explanation: 表示事件 21 是执行事件 20 对应的工具调用产生的结果
  - heading: 压缩摘要
    currentLabel: 历史摘要
    event:
      seq: 8
      type: user/message
      surfaceOp:
        op: replace
        startSeq: 2
        endSeq: 5
      sourceEventSeqs:
        - 2
        - 3
        - 4
        - 5
    sourceLabels:
      - 用户 A
      - 回答 A
      - 用户 B
      - 回答 B
    explanation: 表示这条摘要引用了哪些历史事件
```

<!--
sourceEventSeqs

记录当前事件的数据来源

工具执行结果

{ "seq": 21, "type": "tool/result", "surfaceOp": "append", "sourceEventSeqs": [20] }

表示事件 21 是执行事件 20 对应的工具调用产生的结果

压缩摘要

{ "seq": 8, "type": "user/message", "surfaceOp": { "op": "replace", "startSeq": 2, "endSeq": 5 }, "sourceEventSeqs": [2, 3, 4, 5] }

表示这条摘要引用了哪些历史事件
-->
