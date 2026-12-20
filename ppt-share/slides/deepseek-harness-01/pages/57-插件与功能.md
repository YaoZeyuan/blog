```yaml
layout: talk
title: 在这个基座下，DeepSeek所有功能都可以通过插件实现
section: 插件体系
view: plugins
clicks: 9
pluginTable:
  headers:
    phenomenon: 我们观察到的现象
    module: 背后的插件或模块
  rows:
    - phenomenon: 了解当前时间
      module: time-context
    - phenomenon: 知道当前工作环境
      module: runtime-context
    - phenomenon: 模型能够读取可用技能列表
      module: tool-skill
    - phenomenon: 模型能够搜索和读取网页
      module: tool-web
    - phenomenon: 模型能执行 PowerShell
      module: tool-pwsh
    - phenomenon: 模型能启动子 Agent
      module: tool-subagent
    - phenomenon: 上下文过长时会自动压缩
      module: compaction-basic
    - phenomenon: 历史记录可以保存本地
      module: session-persistence-jsonl
    - phenomenon: 可以调用 DeepSeek 模型
      module: llm-deepseek
    - phenomenon: 驱动上述所有交互流程
      module: agent-loop
```

<!--

在这个基座下，DeepSeek所有功能都可以通过插件实现

| 我们观察到的现象         | 背后的插件或模块          |
| ------------------------ | ------------------------- |
| 了解当前时间             | time-context              |
| 知道当前工作环境         | runtime-context           |
| 模型能够读取可用技能列表 | tool-skill                |
| 模型能够搜索和读取网页   | tool-web                  |
| 模型能执行 PowerShell    | tool-pwsh                 |
| 模型能启动子 Agent       | tool-subagent             |
| 上下文过长时会自动压缩   | compaction-basic          |
| 历史记录可以保存本地     | session-persistence-jsonl |
| 可以调用 DeepSeek 模型   | llm-deepseek              |
| 驱动上述所有交互流程     | agent-loop                |

-->
