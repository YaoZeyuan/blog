```yaml
layout: talk
title: L2 工程机制：Agent Loop 实现中会遇到的问题
section: L2 工程机制
view: issues
clicks: 3
questions:
  - question: LLM怎么知道自己是谁，怎么知道当前有哪些工具?
    answers:
      - 上下文注入
  - question: LLM长度有限，如果工具返回了100万字的内容，如何处理?
    answers:
      - 记忆管理
  - question: 我贴给大模型的是链接，它是怎么读取url/pdf/docx/ppt的？
    answers:
      - 工具调用
      - MCP
      - Agent交互
  - question: 大模型把电脑抹掉了怎么办?
    answers:
      - 沙箱
      - 安全控制
      - Agent 权限管控
```

<!--

对于 Agent Loop ，我们在实现起来会遇到各种各样的问题：

-->
