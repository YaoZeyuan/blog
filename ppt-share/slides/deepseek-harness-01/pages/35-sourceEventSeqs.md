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
    explanation: 表示这条摘要涉及哪些日志事件
```

<!--
sourceEventSeqs相对比较简单，用来记录当前事件的数据来源

对于工具执行结果
```json
{ "seq": 21, "type": "tool/result", "surfaceOp": "append", "sourceEventSeqs": [20] }
```
表示事件 21 是执行事件 20 对应的工具调用产生的结果


对于压缩操作，sourceEventSeqs字段长这样
```json
{ "seq": 8, "type": "user/message", "surfaceOp": { "op": "replace", "startSeq": 2, "endSeq": 5 }, "sourceEventSeqs": [2, 3, 4, 5] }
```

表示这条摘要来自(用于遮蔽)序号为2、3、4、5的日志
-->
