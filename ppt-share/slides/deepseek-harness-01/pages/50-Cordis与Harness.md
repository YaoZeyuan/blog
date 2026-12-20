```yaml
layout: talk
title: "Cordis 插件: Harness的操作系统"
section: 插件体系
view: expand
clicks: 1
diagram:
  introNodes:
    - title: 感知
    - title: 决策
    - title: 行动
    - title: 反馈
  expandedNodes:
    - title: Agent Loop
    - title: 会话与日志
    - title: JSONL / SQLite
    - title: 上下文管理
    - title: 时间注入 / 上下文压缩
    - title: 工具调用
    - title: 网页搜索 / 文件读写 / Shell
    - title: 模型调用
    - title: DeepSeek / 其他模型适配器
  cycleCaption: Agent Loop
  cycleDescription: DeepSeek Harness · Codex · Claude Code
  realmLabel: Cordis 插件运行时
```

<!--
Cordis 插件: Harness的操作系统

讲完了日志和工具，接下来就是如何把这两个功能合并起来----这就要提到DeepSeek Harness 的基座：Cordis框架了

<https://cordis.moe/zh-CN/guide/>

<https://mp.weixin.qq.com/s/3vtCkp6EbA5MhRERD6f17A>

讲完了日志和工具，我们就可以建立起基本的Agent Loop框架了

最开始我们的Agent Loop长这样

大致是这个样子

flowchart TB subgraph C["Cordis 插件运行时"] direction TB A["Agent Loop"] A --&gt; B["会话与日志"] A --&gt; D["上下文管理"] A --&gt; E["工具调用"] A --&gt; F["模型调用"] B --&gt; B1["JSONL / SQLite"] D --&gt; D1["时间注入 / 上下文压缩"] E --&gt; E1["网页搜索 / 文件读写 / Shell"] F --&gt; F1["DeepSeek / 其他模型适配器"] end
-->
