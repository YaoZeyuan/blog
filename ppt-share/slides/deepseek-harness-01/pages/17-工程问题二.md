```yaml
layout: talk
title:  L2 工程机制：Agent Loop 实现中会遇到的问题
section: L2 工程机制
view: issues
clicks: 4
questions:
  - question: 如何保证大模型输出内容的正确
    answers:
      - RAG
      - "[引导解码器](https://mp.weixin.qq.com/s/LBlsN8A0nByqP5QGtxtL2Q)"
  - question: 如果执行结果不符合预期，我怎么排查是哪里出的问题
    answers:
      - 运行观测
      - Agent测评
  - question: 如何控制模型输出成本
    answers:
      - 成本优化
  - question: 如何优化响应时长
    answers:
      - AI Infra
  - question: 如何管控以上所有操作
    answers:
      - Cordis 插件体系
```

<!--


| 遇到的问题                                         | 对应技术概念                                                          |
| :------------------------------------------------- | :-------------------------------------------------------------------- |
| LLM怎么知道自己是谁，怎么知道当前有哪些工具        | 上下文注入                                                            |
| LLM长度有限，如果工具返回了100万字的内容，如何处理 | 记忆管理                                                              |
| 大模型如何读取url/pdf/docx/ppt                     | 工具调用/MCP/Agent交互                                                |
| 大模型把电脑抹掉了怎么办                           | 沙箱/安全控制/Agent 权限管控                                          |
|                                                    |                                                                       |
| 如何保证大模型输出内容的正确                       | RAG / [引导解码器](https://mp.weixin.qq.com/s/LBlsN8A0nByqP5QGtxtL2Q) |
| 如果执行结果不符合预期，如何排查问题               | 运行观测 / Agent测评                                                  |
| 如何控制模型输出成本                               | 成本优化                                                              |
| 如何优化响应时长                                   | AI Infra                                                              |
|                                                    |                                                                       |
| 如何管控以上所有操作                               | Cordis 插件体系                                                       |

-->
