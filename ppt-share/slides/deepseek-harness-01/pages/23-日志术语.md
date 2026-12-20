```yaml
layout: talk
title: DSH的实现
section: 日志系统
view: terms
clicks: 2
terms:
  - term: Event Log
    definition: "起居注：完整的事件档案记录"
    detail: Session Event Log　会话事件日志　记录发生过什么
  - term: Surface
    definition: "四库全书总目提要：从历史档案中选取内容、确定阅读顺序的目录"
    detail: Session Surface　会话的有序投影　记录当前应该使用哪些事件构建模型历史，以及它们的排列顺序
  - term: Messages
    definition: "刊印史书：根据目录取出原文并整理，实际交付给LLM的正文"
    detail: deriveMessages()　Message[]
```

<!--

DSH的答案是将日志分为了事件日志和Surface两部分

| 官方术语          | 中文理解       | 用途                                                     |
| ----------------- | -------------- | -------------------------------------------------------- |
| Session Event Log | 会话事件日志   | 记录发生过什么                                           |
| Session Surface   | 会话的有序投影 | 记录当前应该使用哪些事件构建模型历史，以及它们的排列顺序 |

- Event Log 对应于完整的历史档案
- Surface 是从历史档案中选取内容、确定阅读顺序的目录
- Messages 则是根据Surface，从Event Log中取出原文，整理后得到的，实际交付给LLM的正文

-->
