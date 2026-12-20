```yaml
layout: talk
title: "Agent Loop: 从完美模型到屎山代码"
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
  realmLabel: 理论上的运行效果
```

<!--

回看一下我们最初的Agent Loop的样子：只有四步，而现在长这样

```mermaid
flowchart TB
    subgraph C["Cordis 插件运行时"]
        direction TB
        A["Agent Loop"]

        A --\> B["会话与日志"]
        A --\> D["上下文管理"]
        A --\> E["工具调用"]
        A --\> F["模型调用"]

        B --\> B1["JSONL / SQLite"]
        D --\> D1["时间注入 / 上下文压缩"]
        E --\> E1["网页搜索 / 文件读写 / Shell"]
        F --\> F1["DeepSeek / 其他模型适配器"]
    end
```

-->
