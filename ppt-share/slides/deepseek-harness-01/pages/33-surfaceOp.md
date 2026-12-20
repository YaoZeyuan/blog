```yaml
layout: talk
title: "关键概念: surfaceOp/sourceEventSeqs"
section: 日志系统
view: op
clicks: 2
operation:
  codeHeading: "surfaceOp: 源码中的两种操作"
  appendCode: |-
    if (plan?.kind === 'append') {
      state.nodes.push(plan.seq)
    }
  replaceCode: |-
    else if (plan?.kind === 'replace') {
      state.nodes.splice(
        plan.startIdx,
        plan.endIdx - plan.startIdx + 1,
        plan.seq
      )
      state.replaceGeneration += 1
      state.contentGeneration += 1
    }
  operationTitle: surfaceOp
  operationSubtitle: 将事件放进 Surface
  appendLabel: "'append'"
  replaceLabel: "{ op: 'replace', startSeq, endSeq }"
  beforeLabel: 操作前
  afterLabel: 操作后
  steps:
    - action: 已存在 3 个节点
      note: append 与 replace 都产生确定的节点顺序。
    - action: push(4)
      note: 事件 4 进入队尾。
    - action: splice(1, 2, 5)
      note: startSeq=2、endSeq=3 对应当前 Surface 的位置索引 1 和 2。
```

<!--
为了解决问题，DSH设计了surfaceOp概念

surfaceOp只有两个操作：'append' 与 { op: 'replace' startSeq: SessionSeq endSeq: SessionSeq }

对于日志中的数据，要么Append到最后

要么将start/end之间替换为当前值

实际对应的[代码](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/session-store/src/surface.ts#L247)就是push和splice

```ts
if (plan?.kind === 'append') {
  state.nodes.push(plan.seq)
} else if (plan?.kind === 'replace') {
  state.nodes.splice(
    plan.startIdx,
    plan.endIdx - plan.startIdx + 1,
    plan.seq
  )
  state.replaceGeneration += 1
  state.contentGeneration += 1
}
```

-->
