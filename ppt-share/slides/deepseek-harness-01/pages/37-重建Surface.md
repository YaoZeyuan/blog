```yaml
layout: talk
title: DSH重启后，可以根据原始日志，重建出surface
section: 日志系统
view: rebuild
clicks: 4
replay:
  codeHeading: 重建 Surface · 简化代码
  code:
    - const surface = []
    - for (const event of eventLog) {
    - "  const operation = event.surfaceOp"
    - "  if (!operation) { continue }"
    - "  if (operation === 'append') {"
    - "    surface.push(event.seq)"
    - "  }"
    - "  if (operation.op === 'replace') {"
    - "    const start = surface.indexOf(operation.startSeq)"
    - "    const end = surface.indexOf(operation.endSeq)"
    - "    surface.splice(start, end - start + 1, event.seq)"
    - "  }"
    - "}"
  logTitle: 持久化 Event Log
  surfaceTitle: 内存中的 Surface
  actions:
    - 程序重启，内存 Surface 清空
    - 按日志次序回放 append 事件 1–3
    - 按日志次序回放 append 事件 1–5
    - 按日志次序回放 append 事件 1–7
    - 执行原始日志中最后一条 replace 操作
  completeStatus: 恢复完成
  inProgressStatus: 正在重建
  completeNote: ✓ 恢复了与压缩后完全相同的顺序
  note: 只要事件日志相同，重放相同的操作即可重建相同的 Surface 顺序。
```

<!--
而DSH重启后，可以根据原始日志，重建出surface。只要事件日志相同，就可以建出相同的 Surface 顺序


```ts
// 简化后的重建逻辑
const surface = []

for (const event of eventLog) {
    const operation = event.surfaceOp

    if (!operation) {
        continue
    }

    if (operation === 'append') {
        surface.push(event.seq)
    }

    if (operation.op === 'replace') {
        const start = surface.indexOf(operation.startSeq)
        const end = surface.indexOf(operation.endSeq)

        surface.splice(start, end - start + 1, event.seq)
    }
}
```

```mermaid
flowchart TD
    A["Agent Loop<br/>正常对话"] --\>|append| D
    B["Compaction<br/>上下文压缩"] --\>|replace| D
    C["Tool Result Pruner<br/>工具结果裁剪"] --\>|replace| D

    D["Session Event Log<br/>持久化事件及操作"]

    D --\> E["SurfaceManager"]

    E --\> F["Session Surface<br/>当前有效的消息顺序"]

    F --\> G["deriveMessages()"]

    G --\> H["Message[]"]

    H --\> I["组装下一次模型请求"]
```
-->
