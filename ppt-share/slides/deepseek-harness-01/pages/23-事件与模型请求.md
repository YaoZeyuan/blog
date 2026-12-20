```yaml
layout: talk
title: Event Log、Surface、Messages
section: 日志系统
view: projection
clicks: 5
diagram:
  nodes:
    - title: Session Event Log
      subtitle: 完整会话事件日志
    - title: SurfaceManager
      subtitle: 维护事件编号及其顺序
    - title: Session Surface
      subtitle: "[7, 8, 9, 10, 11, 19, 21]"
    - title: deriveMessages()
      subtitle: 根据编号读取对应事件
    - title: Message[]
      subtitle: 模型历史消息
    - title: 模型配置、工具定义等
    - title: 组装模型请求
    - title: LLM API
  notes:
    - Event Log => 完整的历史档案
    - Surface => 从历史档案中选取内容、确定阅读顺序的目录
    - 根据编号读取对应事件
    - Messages => 相当于根据目录取出原文，整理后得到的，实际交付给LLM的正文
    - 模型历史消息 + 模型配置、工具定义等
    - 向 LLM API 提交组装完成的模型请求
  logSourceLabel: 提供原始事件内容
```

<!--

实际流程如上

-->
