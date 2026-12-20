```yaml
layout: talk
title: 进阶：调用SubAgent在主进程视角下也是工具
section: 工具服务
view: child
clicks: 4
child:
  notes:
    - 调用SubAgent在主进程视角下也是工具
    - 只不过SubAgent在调用方视角下是tool call，但在自身视角下是一个独立Agent Session会话，也会单独记录日志。
    - 子 Agent 在自己的独立 Agent Session 中调用工具。
    - 子 Agent 也会单独记录日志。
    - 示意：执行结果返回给调用方。
  parentScope: 父 Agent Session
  childScope: 子 Agent Session
  childScopeHint: 独立会话
  parentTitle: 父 Agent
  delegate:
    title: 调用 SubAgent
    code: TOOL_SUBAGENT
  returned:
    title: 执行结果返回
    subtitle: 调用方收到结果
  child:
    title: 子 Agent
    subtitle: 独立 Agent Session
  tool:
    title: 调用工具
    code: tool call
  log:
    title: 单独记录日志
    subtitle: 子 Agent Session
  spawnLabel: 启动子会话
  returnLabel: 返回给调用方
  caveat: 调用关系示意
```

<!--

进一步的，SubAgent调用在主进程视角下也是[工具](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/subagent/tool-subagent/src/index.ts#L223)

只不过SubAgent在调用方视角下是tool call，但在自身视角下是一个独立Agent Session会话，也会单独记录日志。只是要将执行结果作为tool_result 返回给调用方而已

-->
