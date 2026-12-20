```yaml
layout: talk
title: LLM返回时有两种选择
section: L1 Agent Loop
view: choice
clicks: 2
lead: 针对这个问题，有了第一层解决方案：引入循环
context: 引入stop_reason字段，让LLM除了返回文本外，还能给出第二种选择
choices:
  - label: 返回文本
    explanation: 和往常一样，表示结束
  - label: 返回tool call
    explanation: 调用工具
```

<!--
L1：Agent Loop

所以针对这个问题，有了第一层解决方案：引入循环

通过引入stop_reason字段，让大模型返回时有了两种选择

- 返回文本：和往常一样，表示结束
- 返回tool call：调用工具

-->
