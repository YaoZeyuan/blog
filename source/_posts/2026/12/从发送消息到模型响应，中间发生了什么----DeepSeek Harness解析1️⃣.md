---
title: 从发送消息到模型响应，中间发生了什么----DeepSeek Harness解析1️⃣
tags: DSH解析
date: 2026-12-20 21:00:00
# 先屏蔽，待写完后再放出来
# hidden: true
# published: false
---

![第 01 页 · 从敲下回车到Agent响应，中间发生了什么](./deepseek-harness流程解析/screenshots/slide-01.png)

大家好，今天和大家分享一个Agent开发中的经典问题：「打开DeepSeek Harness，当我们从发送消息到收到回复，这中间发生了什么」

[查看交互版 PPT](/ppt-share/deepseek-harness-01/#/1)

<!-- more -->

## 五层视角

![第 02 页 · 五层视角](./deepseek-harness流程解析/screenshots/slide-02.png)

对这个问题我们有五层观察视角

最直观的是 L0 表面现象。发出消息-模型处理-收到回复，也是我们的日常使用体验

往下一层 则是 L1 Agent Loop。经典的Agent 循环：感知-决策-行动-反馈。这个模型几乎可以解释所有的Agent流程，但抽象层次还是太高，如果想要细究，必然要走到下一层

L2 是工程机制，也是是我们熟悉的Agent 开发环节。日志系统、tool call调用都会出现，也是我们这次重点描述的部分

L3 是实现细节，L2中的每一个环节，都可以细化为L3中的具体工程实践，我们会在后续详细讲解

L4 则是底层原理，是支配L0~L3的根本规律

![第 03 页 · L3 实现细节示例：RAG](./deepseek-harness流程解析/screenshots/slide-03.png)

举个例子，RAG 属于 L2 工具调用的一部分。它大致可以分为离线建库和在线检索两部分。对于最简单的关键字匹配+在线检索，这对应的是哪家互联网公司的业务？答案是百度。

而离线建库中文档切分，如何判断切分文档时要从哪里分隔，但这一部分也不断有论文出现。 例如孟加拉国研究人员发表在 NeurIPS 2026 的论文：通过统计检验确定切分位置。具体内容可以忽略，大家了解这部分水很深，可做的事情非常多就好

<https://arxiv.org/abs/2612.17483>

<https://mp.weixin.qq.com/s/NH3Mf1XbmJyqAP6NtWXMLQ>

![第 04 页 · L4 底层原理](./deepseek-harness流程解析/screenshots/slide-04.png)

而更深层的 L4 底层原理，可以做的事更多

- DeepSeek Harness的源码实现/工程规范，可以深入探索
- DSH 上下文工程中压缩阈值的设定、缓存命中的维护。这些表面的守则之下显然受到了更深层次模型架构的约束，也可以深入了解
- 最后，Agent工程是一个诞生只有**3年**的概念，现在之所以能发展，是因为AI做到了3年前对它的预期。所以，如果想知道行业将来会怎么样，我们就不能只看AI现在能做什么，而要看它1年后能够做什么。那么，了解下AI Infra，比如微调、loss、benchmark的原理和实现，对理解未来发展就很有必要了

这部分肯定没有时间分享，所以只会在最后放出参考文献，感兴趣的同学围观就行

## L0 表面现象

![第 05 页 · L0：从表面现象开始](./deepseek-harness流程解析/screenshots/slide-05.png)

好，那我们先从第一层视角开始吧。

在最直观的感受里，一次输入就是`用户提问----LLM处理----返回响应` 的过程

![第 06 页 · 发出消息-模型处理-收到回复](./deepseek-harness流程解析/screenshots/slide-06.png)

示例

用户: 我想了解deepseek-harness是怎么管理上下文的，这块有人做过解析吗，我看下他们写的博客文章？ 我本地也有dsh的源码， D:\win_www\deepseek-harness，你也可以参考

DeepSeek Harness: 已完成，用时 6分56秒

回复：有，而且已经形成一个不小的“二手文献群”了。我一边让一个子代理去扫公开文章，一边直接读了本地代码检出（0.2.3-alpha.3，commit 841f76d，2026-11-28），两边对照着给你一份结论。

![第 07 页 · 但这会带来一个问题](./deepseek-harness流程解析/screenshots/slide-07.png)

但这会带来一个问题

如果只返回响应文本，那这就只是一条单向工作流，LLM只能被动响应无法执行动作去与世界交互

这种情况下，返回内容充满错误、幻觉是可以预见的

所以2025年，大家对AI的印象是「如何看待AI一本正经的胡说八道」

<https://paper.people.com.cn/rmrb/pc/content/202507/02/content_30083940.html>

## L1 Agent Loop

![第 08 页 · LLM返回时有两种选择](./deepseek-harness流程解析/screenshots/slide-08.png)

L1：Agent Loop

所以针对这个问题，有了第一层解决方案：引入循环

通过引入stop_reason字段，让大模型返回时有了两种选择

- 返回文本：和往常一样，表示结束
- 返回tool call：调用工具

![第 09 页 · 这就形成了经典的Agent Loop](./deepseek-harness流程解析/screenshots/slide-09.png)

这就形成了经典的Agent Loop

![第 10 页 · 当然stop reason还有其他场景](./deepseek-harness流程解析/screenshots/slide-10.png)

当然stop reason还有其他场景，OpenAI当前规范、OpenAI兼容规范、Claude规范三种均不相同，但含义类似。在这里作为guide不做细究

![第 11 页 · 实际流程变为](./deepseek-harness流程解析/screenshots/slide-11.png)

这样请求流程就变为

请求进入 -> 模型判断当前是否可以直接回答

若可以回答, stop_reason为 end，返回具体文本

若需要扩展信息 -> stop_reason为tool_call，返回具体调用的工具

运行时 执行工具，将原始请求+工具调用结果一起发送给模型。

重复循环，直到stop_reason为end，返回文本，流程结束

![第 12 页 · 模型第一次返回的内容就是3个工具调用](./deepseek-harness流程解析/screenshots/slide-12.png)

例如在我们向DeepSeek Harness提问时，模型第一次返回的内容就是3个工具调用：查阅dsh-doc、进行网页搜索、调用powershell工具获取文件内容

![第 13 页 · #19　assistant/message](./deepseek-harness流程解析/screenshots/slide-13.png)

![第 14 页 · 所以，Agent开发就这么简单吗](./deepseek-harness流程解析/screenshots/slide-14.png)

Agent循环是一个非常完美的模型，Codex、Claude Code、DeepSeek Harness实际上都在用这个流程进行

所有欠缺的能力都可以通过增加tool解决，所有判定也都能通过模型最终返回的文本得到

如果不出意外的话，我们的分享到这里也就结束了

所以，Agent开发就这么简单吗

实际上，只要我们视角稍微深入下抵达L2层，就会发现：**当然不是**

## L2 工程机制

![第 15 页 · L2 工程机制：Agent Loop 实现中会遇到的问题](./deepseek-harness流程解析/screenshots/slide-15.png)

对于 Agent Loop ，我们在实现起来会遇到各种各样的问题：

![第 16 页 · L2 工程机制：Agent Loop 实现中会遇到的问题](./deepseek-harness流程解析/screenshots/slide-16.png)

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

![第 17 页 · 由此，就引出了DeepSeek Harness中的关键概念](./deepseek-harness流程解析/screenshots/slide-17.png)

为了解决这些问题，就引出了DeepSeek Harness中的基本概念

- 日志系统
- 工具服务
- 插件体系

我们借助这次对话，梳理一下

### 日志系统

![第 18 页 · 前置限制：模型的无状态与有限记忆](./deepseek-harness流程解析/screenshots/slide-18.png)

首先明确一下我们面临的问题: 大模型本身的限制。


可以认为大模型是一位智商认知极高，但记忆空间有限的无记忆者，我们的所有工作，都是围绕这个限制进行

- 模型每次启动都会失去对之前的所有记忆
- 模型的记忆空间，最多能存储1M内容
- 而且这1M空间也不能完整利用。模型存在明显的[上下文腐化](https://levix.substack.com/i/174495585/当前实际可实现的技术边界)现象：随长度增加，模型能力会有明显下降。经验上以40%为阈值

![第 19 页 · 前置限制: 模型本身能力](./deepseek-harness流程解析/screenshots/slide-19.png)

而模型本身能力，也存在限制。

在我实际进行的测试中，相同测试标准和提示词，仅更换模型，可以看到`Qwen3-30B-A3B-Instruct-2507`、 `Qwen3.6-35B-A3B` 、 `DeepSeek-V4-Flash-0731` 的效果有明显提高。新模型优于旧模型，大模型优于小模型

整体来说，模型能力随迭代、参数量提升越来越强

![第 20 页 · Harness的核心目标](./deepseek-harness流程解析/screenshots/slide-20.png)

所以，对Harness来说，最重要的事是：在模型有限的上下文空间里，向其展示足够决策的信息，以让模型生成行动

![第 21 页 · 日志系统目标（互相矛盾）](./deepseek-harness流程解析/screenshots/slide-21.png)

这就形成了互相矛盾的日志系统目标

- 为了记录历史：我们需要完整记录Agent的行为，方便后续排查、回放、恢复会话
- 为了保证内容在模型输出范围内：我们还需要构建上下文，主动移出或者压缩不需要的部分

也就是说，我们希望有这么一套方案：即能改变 Agent 下一次看到什么，又能保留 Agent 上一次看到了什么

![第 22 页 · DSH的实现](./deepseek-harness流程解析/screenshots/slide-22.png)

DSH的答案是将日志分为了事件日志和Surface两部分

| 官方术语          | 中文理解       | 用途                                                     |
| ----------------- | -------------- | -------------------------------------------------------- |
| Session Event Log | 会话事件日志   | 记录发生过什么                                           |
| Session Surface   | 会话的有序投影 | 记录当前应该使用哪些事件构建模型历史，以及它们的排列顺序 |

- Event Log 对应于完整的历史档案
- Surface 是从历史档案中选取内容、确定阅读顺序的目录
- Messages 则是根据Surface，从Event Log中取出原文，整理后得到的，实际交付给LLM的正文

![第 23 页 · Event Log、Surface、Messages](./deepseek-harness流程解析/screenshots/slide-23.png)

实际流程如上

#### 第一轮对话

![第 24 页 · 第一轮对话: 原始日志](./deepseek-harness流程解析/screenshots/slide-24.png)

以DeepSeek Harness中的第一轮对话为例

![第 25 页 · 固定注入、用户提问、系统自动注入](./deepseek-harness流程解析/screenshots/slide-25.png)

首先，固定注入

系统提示词

[人格设定](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/README.zh.md#harness-%E8%BA%AB%E4%BB%BD)
```
You are an AI agent powered by DeepSeek Harness. You are a coding agent powered by the deepseek-flash model.
```

[工具列表](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/README.zh.md#%E5%B7%A5%E5%85%B7-schema)


接着是用户提问

> 我想了解deepseek-harness是怎么管理上下文的，这块有人做过解析吗，我看下他们写的博客文章？ 我本地也有dsh的源码， D:\win_www\find-job\deepseek-harness，你也可以参考

接着是系统自动注入的运行环境信息、skill列表、时间信息

![第 26 页 · 第一轮返回一段思考文本和3个工具调用](./deepseek-harness流程解析/screenshots/slide-26.png)

然后启动LLM，第一轮返回一段思考文本和3个工具调用，分别是

【skill调用】阅读dsh-doc

【tool调用】web_search

`"deepseek-harness 上下文管理 解析", "DeepSeek Harness context management blog", "deepseek harness 压缩 compaction 上下文"`

【tool调用】执行powershell命令，查阅本地源码目录

```
{ command:"Get-ChildItem -Force D:\win_www\find-job\deepseek-harness | Select-Object Mode,Name; echo "---"; Get-ChildItem D:\win_www\find-job\deepseek-harness\packages -ErrorAction SilentlyContinue | Select-Object Name", description:"List local DSH repo top level" }
```

![第 27 页 · 接下来是21个步骤，35次工具调用……](./deepseek-harness流程解析/screenshots/slide-27.png)

接下来是21个步骤，35次工具调用。这里略过不提

![第 28 页 · 第一轮对话: Surface生成](./deepseek-harness流程解析/screenshots/slide-28.png)

最后是 Surface生成

|  seq | 事件类型        | 含义                 | 进入 Surface |
| ---: | --------------- | -------------------- | :----------: |
|    3 | inbox/enqueue   | 用户消息进入队列     |      ❌       |
|    4 | turn/start      | 轮次开始             |      ❌       |
|    5 | 收件箱消费事件  | 消费用户输入         |      ❌       |
|    6 | step/start      | 步骤开始             |      ❌       |
|    7 | system/message  | 系统提示词           |      ✅       |
|    8 | user/message    | 我们发出的原始提问   |      ✅       |
|    9 | user/message    | 运行环境信息         |      ✅       |
|   10 | user/message    | Skill 列表           |      ✅       |
|   11 | user/message    | 时间信息             |      ✅       |
|   12 | request/header  | 模型配置、工具定义等 |      ❌       |
|   13 | request/context | 上下文窗口信息       |      ❌       |

产出的surface状态为：[7, 8, 9, 10, 11]

![第 29 页 · 决定调用skill、web_search、pwsh三个工具后](./deepseek-harness流程解析/screenshots/slide-29.png)

决定调用skill、web_search、pwsh三个工具后

|  seq | 事件类型          | 含义                           | 进入 Surface |
| ---: | ----------------- | ------------------------------ | :----------: |
|   19 | assistant/message | 模型回复，包含三个工具调用请求 |      ✅       |
|   20 | tool/call         | 执行 skill                     |      ❌       |
|   21 | tool/result       | skill 执行结果                 |      ✅       |
|   22 | tool/call         | 执行 web_search                |      ❌       |
|   26 | tool/result       | web_search 执行结果            |      ✅       |
|   27 | tool/call         | 执行 pwsh                      |      ❌       |
|   30 | tool/result       | pwsh 执行失败的结果            |      ✅       |
|   31 | step/end          | 当前步骤结束                   |      ❌       |
|   32 | step/start        | 下一个步骤开始                 |      ❌       |

surface变为 [7, 8, 9, 10, 11, 19, 21, 26, 30]


```mermaid
flowchart LR
    subgraph LOG["Event Log（节选）"]
        direction TB
        A["7 系统提示词"]
        B["8 用户问题"]
        C["9～11 环境上下文"]
        D["12 请求配置"]
        E["19 模型回复"]
        F["20 工具调用"]
        G["21 工具结果"]
        H["22 工具调用"]
        I["26 工具结果"]
        J["27 工具调用"]
        K["30 工具结果"]
        L["31 Step 结束"]
    end

    subgraph SUR["Surface"]
        direction TB
        S1["7"]
        S2["8"]
        S3["9、10、11"]
        S4["19"]
        S5["21"]
        S6["26"]
        S7["30"]
    end

    A --\> S1
    B --\> S2
    C --\> S3
    E --\> S4
    G --\> S5
    I --\> S6
    K --\> S7

    style D fill:#eeeeee,color:#666
    style F fill:#eeeeee,color:#666
    style H fill:#eeeeee,color:#666
    style J fill:#eeeeee,color:#666
    style L fill:#eeeeee,color:#666
```

![第 30 页 · 如果不发生压缩/事实重建的话](./deepseek-harness流程解析/screenshots/slide-30.png)

如果不发生压缩/事实重建的话，那么当前surface只要通过filter过滤就能完成

```ts
const surface = events.filter(event => {
    return [
        'system/message',
        'developer/message',
        'user/message',
        'assistant/message',
        'tool/result'
    ].includes(event.type)
})
```

#### 会话压缩与 Surface 重建

![第 31 页 · 压缩前的 Surface 和压缩后的 Surface](./deepseek-harness流程解析/screenshots/slide-31.png)

但考虑到压缩后，就会出现这样的神奇场景

假设当前有17号事件，需要对15触发压缩----记为8号

那么8号事件作为1~5的总结，需要出现在6/7号之前 非常合理，但按顺序执行的filter就没法用了

```mermaid
flowchart TB
    subgraph BEFORE["压缩前的 Surface"]
        direction LR
        A1["1 系统提示词"] --\> A2["2 用户 A"]
        A2 --\> A3["3 回答 A"]
        A3 --\> A4["4 用户 B"]
        A4 --\> A5["5 回答 B"]
        A5 --\> A6["6 用户 C"]
        A6 --\> A7["7 回答 C"]
    end

    subgraph AFTER["压缩后的 Surface"]
        direction LR
        B1["1 系统提示词"] --\> B8["8 历史摘要"]
        B8 --\> B6["6 用户 C"]
        B6 --\> B7["7 回答 C"]
    end

    A2 -.-\> B8
    A3 -.-\> B8
    A4 -.-\> B8
    A5 -.-\> B8

    style A2 fill:#ffdddd,color:#333
    style A3 fill:#ffdddd,color:#333
    style A4 fill:#ffdddd,color:#333
    style A5 fill:#ffdddd,color:#333
    style B8 fill:#c8f5cf,color:#333

```

![第 32 页 · 关键概念: surfaceOp/sourceEventSeqs](./deepseek-harness流程解析/screenshots/slide-32.png)

为了解决问题，DSH设计了surfaceOp概念

surfaceOp只有两个操作：'append' 与 { op: 'replace' startSeq: SessionSeq endSeq: SessionSeq }

对于日志中的数据，要么Append到最后

要么将start/end之间替换为当前值

实际对应的[代码](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/session-store/src/surface.ts#L247)就是push和splice

```ts
if (plan?.kind === 'append') {
  state.nodes.push(plan.seq)
} else if (plan?.kind === 'replace') {
  state.nodes.splice(
    plan.startIdx,
    plan.endIdx - plan.startIdx + 1,
    plan.seq
  )
  state.replaceGeneration += 1
  state.contentGeneration += 1
}
```

![第 33 页 · 实际执行: push 和 splice](./deepseek-harness流程解析/screenshots/slide-33.png)

其实小程序转换框架[Taro](https://docs.taro.zone/docs/platform-plugin/reconciler)，也是基于这个原理，借助 React Reconciler 做中转，通过监听用户代码中的虚拟dom变更事件，将操作翻译成小程序中的push和splice，从而在各小程序平台上运行

![第 34 页 · sourceEventSeqs](./deepseek-harness流程解析/screenshots/slide-34.png)

sourceEventSeqs相对比较简单，用来记录当前事件的数据来源

对于工具执行结果
```json
{ "seq": 21, "type": "tool/result", "surfaceOp": "append", "sourceEventSeqs": [20] }
```
表示事件 21 是执行事件 20 对应的工具调用产生的结果


对于压缩操作，sourceEventSeqs字段长这样
```json
{ "seq": 8, "type": "user/message", "surfaceOp": { "op": "replace", "startSeq": 2, "endSeq": 5 }, "sourceEventSeqs": [2, 3, 4, 5] }
```

表示这条摘要来自(用于遮蔽)序号为2、3、4、5的日志

![第 35 页 · 一次DSH中，实际的对话压缩过程](./deepseek-harness流程解析/screenshots/slide-35.png)

再用来看一个会话压缩过程

压缩前事件列表：

|  seq | 事件类型           | 含义                                  |
| ---: | ------------------ | ------------------------------------- |
|  598 | command/run        | 执行 /compact                         |
|  599 | compaction/start   | 压缩开始                              |
|  601 | compaction/summary | 记录生成的摘要、用量和压缩范围等      |
|  602 | user/message       | 生成携带摘要的消息，执行 Surface 替换 |
|  603 | compaction/end     | 压缩结束                              |

压缩后大模型看到的日志，602消息替换了之前所有被压缩的内容

|  seq | 内容                     |
| ---: | ------------------------ |
|    7 | 系统提示词               |
|  602 | 压缩后的历史摘要消息     |
|  594 | 上一轮保留下来的模型回复 |

过程图

```mermaid
flowchart TD
    A["压缩前 Surface<br/>126 个节点"]

    A --\> B["7<br/>系统提示词"]
    A --\> C["8 ～ 590<br/>124 个历史消息节点"]
    A --\> D["594<br/>最后一次模型回复"]

    C --\> E["调用模型生成摘要"]
    E --\> F["601 compaction/summary<br/>保存压缩记录"]
    F --\> G["602 user/message<br/>执行 replace"]

    B --\> H["压缩后 Surface<br/>[7, 602, 594]"]
    G --\> H
    D --\> H

    H --\> I["下一次模型请求"]

    style C fill:#ffdddd,color:#333
    style G fill:#c8f5cf,color:#333
    style H fill:#cce5ff,color:#333
```

![第 36 页 · DSH重启后，可以根据原始日志，重建出surface](./deepseek-harness流程解析/screenshots/slide-36.png)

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

![第 37 页 · 对话压缩的实际执行过程](./deepseek-harness流程解析/screenshots/slide-37.png)

实际的代码压缩部分就[这一段](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/compaction/compaction-basic/src/summarizer.ts#L35)

```ts
const messages = [
  systemPrompt,
  ...需要压缩的历史消息,
  {
    role: "user",
    content: "请将上述对话整理成结构化摘要……",
  },
];
const summary = await llm.generate({
  messages,
  tools: 原来的工具定义,
});

```

提示词也很简单，原文是英语，[这里](https://lucky2024-pllove.github.io/deepseek-harness-learning/prompts/04-long/compaction_compaction-basic_compaction-instruction_prompt_zh)翻译成中文进行展示

```
你现在充当这个 AI 编程助手的压缩引擎（compaction engine）。请把「上方」的对话压缩成一个结构化检查点（checkpoint），使另一个模型能够在零关键上下文损失的情况下继续这项工作。

严格按下面的 Markdown 结构输出：保留每一个小节，顺序不变。使用简练的要点（bullets），不要使用散文段落。空的小节写 "(none)"——绝不丢弃任何一个小节。

## Primary Request and Intent
- [用户的原始目标与演变中的目标；在措辞本身重要的地方逐字引用]

## Key Technical Concepts
- [涉及的技术、框架、模式与约定]

## Files and Code
- [精确路径：为什么重要、关键变更或代码片段]

## Errors and Fixes
- [错误：如何解决的，以及任何相关的用户反馈]

## Pending Jobs
- [明确要求但尚未完成的工作]

## Current Work
- [此检查点时刻正在进行的确切工作]

## Next Step
- [与最近一次请求直接一致的单一下一步行动，或 "(none)"]

## Critical Context
- [决策及其理由、约束、用户偏好、未决问题、继续工作所需的数据]

规则：
- 撰写简洁的英文工程文体。保留精确的文件路径、命令、错误字符串、标识符、数值、函数签名和语法片段。
- 忠实地记录用户反馈与明确指令，尤其是纠正性的内容。
- 不要提及本次总结请求，也不要提及上下文已被压缩。
- 只输出检查点文本：不要调用任何工具，也不要采取任何其他行动。
- 如果对话中已经包含 <compacted-summary> 块，那是一个「先前检查点」。不要逐字向前复制它：保留仍然成立的事实，丢弃已过时的内容，并把更新的信息合并进同一结构下的单一汇总摘要。
```

![第 38 页 · 日志系统总结](./deepseek-harness流程解析/screenshots/slide-38.png)

总结一下，DeepSeek Harness的日志主要有三部分

- 基础：事件日志，保存变化的过程的原始记录
- 概念：Surface，决定特定时点向模型展示的消息历史
- 应用：请求重建，根据原始日志与Surface记录，让我们能够站在过去的时间点，复现当时的模型输入

![第 39 页 · 日志系统参考文档](./deepseek-harness流程解析/screenshots/slide-39.png)

最后贴下DeepSeek Harness日志相关的参考文档

> 已经替大家看过，都是AI生成的稿件，阅读体验极差，不建议打开

- [[官方]Agent Note: 会话 surface：事件日志上的有序投影](https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/archived/architecture/2026-06-18-session-surface.zh.md)
- [Agent Note: 每个 LLM 请求都可从会话日志重建](https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/implemented/architecture/2026-07-05-reconstructable-requests.zh.md)
- [社区(也是ai生成，但能看一点)](https://github.com/Ai01/deepseek-harness-architecture/blob/main/03-session-log.md)

### 工具服务

![第 40 页 · 工具: 连接现实世界](./deepseek-harness流程解析/screenshots/slide-40.png)

#### 工具: 连接现实世界

在日志中我们注意到，如果Harness只分成两部分的话，那只会是日志(上下文)管理和工具调用。现在日志管理搞定，接下来就是工具调用了

我们主要讨论三个灵魂问题

- 什么是工具(tool)
- 大模型怎样调用工具
- 都有哪些工具

![第 41 页 · 第一个问题：什么是工具](./deepseek-harness流程解析/screenshots/slide-41.png)

首先第一个问题：什么是工具

概括来说，凡是LLM本身无法直接实现，需要通过外部接口实现的功能，都属于工具(tool call)。所以

- 网页搜索显然是工具
- 执行skill / MCP 也是工具
- 用代码执行工作显然也是工具

![第 42 页 · 进阶：调用SubAgent在主进程视角下也是工具](./deepseek-harness流程解析/screenshots/slide-42.png)

进一步的，SubAgent调用在主进程视角下也是[工具](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/subagent/tool-subagent/src/index.ts#L223)

只不过SubAgent在调用方视角下是tool call，但在自身视角下是一个独立Agent Session会话，也会单独记录日志。只是要将执行结果作为tool_result 返回给调用方而已

![第 43 页 · 所以，一切皆tool call](./deepseek-harness流程解析/screenshots/slide-43.png)

所以，一切皆tool call，不同tool call之间只有响应时长和负责功能的区别，在模型视角下，并没有其他区分

甚至扩展一下：人类决策也可以视为一种tool call

![第 44 页 · 第二个问题：大模型怎样调用工具](./deepseek-harness流程解析/screenshots/slide-44.png)

那么第二个问题：大模型怎样调用工具

其实我们在日志章节中已经看到了，工具调用分三步

1. 在系统提示词中，注入调用工具的格式----一般是一个json，需要注明工具名和参数
2. 根据模型返回的tool_use 字段，确认待调用工具并执行
3. 将工具执行结果作为tool_result注入上下文，提交给LLM

![第 45 页 · 第三个问题：都有哪些工具可调用](./deepseek-harness流程解析/screenshots/slide-45.png)

第三个问题：都有哪些工具可调用

由于工具本身包罗万象，所以这里仅展示，不再详细列举

- [codex](https://developers.openai.com/zh-Hans/api/docs/guides/tools#available-tools)
- [claude code](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/define-tools)

![第 46 页 · DeepSeek Harness 工具列表：注册在ctx.tools下](./deepseek-harness流程解析/screenshots/slide-46.png)

而 DeepSeek Harness 的工具都注册在[ctx.tools](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/tool-catalog.zh.md)下

这里也是仅列举部分

| 工具包                                                     | 模型可见名称                                                                                                  | 依赖                                                                                                                                          | 写入／影响                                                                                                       | 随产品发布的别名 | 部署说明                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| @deepseek-ai/dsh-im                                        | im_history, im_members, im_read, im_read_file, im_read_image, im_reply, im_send, im_send_file                 | ctx.tools, ctx.im, ctx.systemPrompt, ctx.fs + ctx.workingDirectory (im_send_file)                                                             | tool/call, IM send receipts for publication, tool/result                                                         | -                | 读取调用方可使用的聊天中的消息、历史页与媒体，显式发布 markdown 消息、回复或文件，并读取消息中的一张图片或一个文件。tools.readOnly 只注册读取工具。除非会话以流式方式回复，否则助手输出保持私有；结果不确定的发送绝不会自动重试。                                                                                                                                                                                                 |
| @deepseek-ai/dsh-tool-session-control                      | session_send_message                                                                                          | ctx.tools、ctx.sessionController、ctx.workspaceRegistry、调用 Agent                                                                           | tool/call、接收方的 agent/inbox/spliced、tool/result                                                             | -                | dsh-web-app bundle 以禁用行挂载本包；Web Session controller 负责激活每个目标。                                                                                                                                                                                                                                                                                                                                                    |
| @deepseek-ai/dsh-plugin-manager                            | plugin_manager                                                                                                | ctx.tools, ctx.pluginManager, ctx.sandboxPolicy                                                                                               | tool/call, tool/result, user/message                                                                             | -                | -                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| @deepseek-ai/dsh-plugin-market                             | plugin_market                                                                                                 | ctx.tools, ctx.pluginMarket                                                                                                                   | tool/call, tool/result                                                                                           | -                | -                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| @deepseek-ai/dsh-mcp-resources                             | list_mcp_resource_templates, list_mcp_resources, read_mcp_resource                                            | ctx.tools, ctx.mcpResources                                                                                                                   | tool/call, tool/result                                                                                           | -                | -                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| @deepseek-ai/dsh-experimental-browser-use-stagehand-native | stagehand_act、stagehand_extract、stagehand_navigate、stagehand_observe、stagehand_screenshot、stagehand_tabs | ctx.browserUse、ctx.agents、ctx.tools、ctx.systemPrompt                                                                                       | tool/call、tool/result                                                                                           | -                | -                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| @deepseek-ai/dsh-tool-ask-user                             | ask_user_question                                                                                             | ctx.tools、ctx.userQuestions                                                                                                                  | tool/call、tool/result after an answer or timeout、late user/message                                             | -                | ask_user_question 默认保持原有阻塞行为；设置 mode: timed 后才启用前台超时与 pending 结果，同时问题仍可回答；timed 模式内 timeout: -1 让本次调用无限期阻塞。                                                                                                                                                                                                                                                                       |
| @deepseek-ai/dsh-tool-registry-ptc                         | run_code                                                                                                      | ctx.workingDirectory (Agent executions)、ctx.tools、ctx.ptcRuntime、ctx.systemPrompt                                                          | tool/call、one tool/ptc-dispatch-start + tool/ptc-dispatch pair per bridged sub-call、tool/result                | -                | PTC 根注册表只向模型公开 run_code，并在生成的 TypeScript SDK 中声明其作用域提供的其他工具。程序绑定按提交顺序进入共享的受守卫工具流水线；并行安全的函数体最多重叠 maxParallelSubCalls 个，嵌套结果保持与外层程序关联。最终超时时间与 maxSubCallsPerMinute 决定调用总额度；超限会终止程序。                                                                                                                                        |
| @deepseek-ai/dsh-plan-mode                                 | exit_plan_mode                                                                                                | ctx.tools、ctx.systemPrompt、ctx.agents、ctx.userQuestions (execution time, opportunistic)                                                    | tool/call、plan/mode inactive on an approved review、tool/result                                                 | -                | 规划未激活时，exit_plan_mode 仍保留在面向模型的 schema 中，这样状态转换不会在规划策略变更之外额外造成工具目录变动。其执行路径会拒绝规划模式之外的调用；在规划模式下，它通过用户交互 seam 提交计划（批准／根据反馈继续规划），批准后会在步骤边界记录规划模式已停用。                                                                                                                                                               |
| @deepseek-ai/dsh-tool-bash                                 | bash                                                                                                          | ctx.workingDirectory、ctx.tools、ctx.shell、ctx.systemPrompt、ctx.shellEnv、ctx.jobs for run_in_background and the job-backed foreground path | tool/call、tool/result                                                                                           | -                | bash 工具是 bash 执行器 seam 面向模型的消费方。组合中有 job 注册表时，每次调用一启动就注册到通用 ctx.jobs 运行时，并通过 job_* 工具（来自 @deepseek-ai/dsh-tool-jobs）收集／停止；没有注册表或 enableRunInBackground: false 时，工具注册不带 run_in_background 参数的纯前台 schema。                                                                                                                                              |
| @deepseek-ai/dsh-tool-document                             | document_convert、document_recalculate、document_render                                                       | ctx.workingDirectory、ctx.tools、ctx.fs、ctx.agents、ctx.officeKit、ctx.attachments and ctx.llm for document_render                           | tool/call、tool/result with rendered image attachments、temporary converted files in the Office kit output store | -                | Agent 成功加载 Office 技能后，从下一步起向其声明这些工具；上一次请求头已声明 Office 工具时继续保留。未安装 LibreOffice Kit 时，已声明工具的调用以 Office 服务的 unavailable 错误失败。                                                                                                                                                                                                                                            |
| @deepseek-ai/dsh-tool-present                              | present                                                                                                       | ctx.workingDirectory、ctx.tools, ctx.fs, ctx.agents                                                                                           | tool/call, deliverables/presented 在成功的最终结果之后, tool/result                                              | -                | 交付归调用方 Session 所有；Web ui-deliverables 提供源文件打开与卡片。                                                                                                                                                                                                                                                                                                                                                             |
| @deepseek-ai/dsh-tool-pwsh                                 | pwsh                                                                                                          | ctx.workingDirectory、ctx.tools、ctx.shell、ctx.systemPrompt、ctx.shellEnv、ctx.jobs for run_in_background and the job-backed foreground path | tool/call、tool/result                                                                                           | -                | pwsh 工具是 Windows 组合中 bash 执行器 seam 的 PowerShell 方言消费方（由 @deepseek-ai/dsh-pwsh-local 等 PowerShell 执行器为 ctx.shell 提供后端）；除沙箱接口外，它逐项对应 bash 工具调用。使用 run_in_background 的运行会注册到通用 ctx.jobs 运行时，并通过 job_* 工具收集／停止；托管的 DSH_* 环境来自 @deepseek-ai/dsh-shell-env。每次调用都在新进程中运行，不使用持久 PTY 会话。路径采用原生 C:\... 形式，变量采用 $env:NAME。 |
| @deepseek-ai/dsh-tool-cordis                               | cordis_inspect                                                                                                | ctx.tools, ctx.cordisInspect                                                                                                                  | tool/call, tool/result                                                                                           | -                | Desktop 标准模式、创造模式和 SDK profile 提供一个只读运行时检查工具。省略 query 获取 provider 目录；传入 query 查询已声明的方法。Cordis host runner 提供检查注册表；Client 查询需要已连接页面。持久化变更编写为组合包，再通过 plugin_manager 安装。                                                                                                                                                                               |

![第 47 页 · 扩展问题：工具太多怎么办](./deepseek-harness流程解析/screenshots/slide-47.png)

进一步就有了扩展问题：工具太多怎么办

答案是各Harness推出了 工具搜索工具。 工具默认放在注册表，在使用时通过`工具搜索工具`搜索工具

- [claude code实现](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/tool-search-tool)
- [codex实现](https://developers.openai.com/api/docs/guides/tools-tool-search)
- [工具搜索prompt](https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/handlers/tool_search_spec.rs?utm_source=chatgpt.com)
- [工具搜索源码](https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/handlers/tool_search.rs?utm_source=chatgpt.com)
- [DeepSeek harness的实现](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.zh.md#%E6%8C%89%E9%9C%80%E5%8A%A0%E8%BD%BD%E5%B7%A5%E5%85%B7)
- [deepseek 的模型api支持](https://api-docs.deepseek.com/zh-cn/guides/tool_calls/?utm_source=chatgpt.com#deferred-tool-loading)

![第 48 页 · 工具搜索工具的原理](./deepseek-harness流程解析/screenshots/slide-48.png)

实现原理是对工具描述进行检索，找到匹配工具。常用算法比如正则匹配，或者bm25，可以根据业务场景选择。

### 插件体系

![第 49 页 · 插件体系](./deepseek-harness流程解析/screenshots/slide-49.png)

最后一个问题，我们能看到项目经历了各种阶段，而每一个阶段，都要塞进 Agent Loop 吗？

![第 50 页 · Agent Loop: 从完美模型到屎山代码](./deepseek-harness流程解析/screenshots/slide-50.png)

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

![第 51 页 · Codex: Agent Loop模型](./deepseek-harness流程解析/screenshots/slide-51.png)

可以看到，新版流程明显复杂多了，而这也符合我们对Agent 开发的原始印象

例如Codex的架构长这样

![第 52 页 · Claude Code: Agent Loop模型](./deepseek-harness流程解析/screenshots/slide-52.png)

Claude Code的架构长这样

![第 53 页 · 事实也的确如此，毕竟一个Agent系统至少包含以下模块](./deepseek-harness流程解析/screenshots/slide-53.png)

事实也的确如此，毕竟一个Agent系统至少包含以下模块

系统提示词注入 - 技能加载 - 上下文压缩 - 工具注册 - 权限审批 - 沙箱隔离 - 日志持久化 - Token 统计 - 子 Agent 管理

![第 54 页 · 所以我们的实现代码](./deepseek-harness流程解析/screenshots/slide-54.png)

所以我们的实现代码

也从

```ts
while (true) {
    const response = await llm.generate(messages)

    if (!response.toolCalls.length) {
        return response.text
    }

    const results = await executeTools(response.toolCalls)

    messages.push(response, ...results)
}
```

提升到了

```ts
while (true) {
    await loadSkills()
    await injectTime()
    await injectWorkspaceContext()
    await checkCompaction()
    await prepareTools()

    const response = await llm.generate(messages)

    await recordUsage()
    await saveLog()

    for (const tool of response.toolCalls) {
        await checkPermission(tool)
        await checkSandbox(tool)
        await executeTool(tool)
    }

    // 越来越多的业务逻辑……
}
```

![第 55 页 · 那么问题来了](./deepseek-harness流程解析/screenshots/slide-55.png)

那么问题来了。如果我们也需要实现如此多的工程能力，该如何组织这些代码？如何保证增加一个新功能时，不需要频繁修改已有的核心流程？

DeepSeek Harness 给出的答案是 Cordis —— 一切皆插件

![第 56 页 · Cordis 基本信息](./deepseek-harness流程解析/screenshots/slide-56.png)

Cordis发布于22年4月，是由@Shigma 编写的只有2000行代码的项目。本意是用于维护QQ机器人繁多的插件，26年被引入DeepSeek Harness框架中，成为模型基座

![第 57 页 · 在这个基座下，DeepSeek所有功能都可以通过插件实现](./deepseek-harness流程解析/screenshots/slide-57.png)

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

![第 58 页 · Cordis 插件体系](./deepseek-harness流程解析/screenshots/slide-58.png)

业务方只需要编写功能，在目标槽位上注册回调，就能直接进行功能开发，一般不需要考虑和其他组件的耦合

具体实现可以参考[公众号文章](https://mp.weixin.qq.com/s/3vtCkp6EbA5MhRERD6f17A)，这里不再额外赘述

## L3 / L4 下次再聊

![第 59 页 · L3/L4: 下次再聊](./deepseek-harness流程解析/screenshots/slide-59.png)

ok，写到这里内容已经足够多了， 所以剩下来的L3 / L4 暂先略过，我们下次再聊

## 参考资料

![第 60 页 · 参考资料: 博客推荐](./deepseek-harness流程解析/screenshots/slide-60.png)

最后列一下 参考资料

- [DeepSeek Harness 术语表](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/glossary.zh.md)
- [猫猫观察员的AI思考](https://jiaxuanstudio.com/zero-to-one/agent)
- [锦恢的 AI Agent 小白教程](https://mp.weixin.qq.com/s/fiszF09DVLdahd6IxJNzcQ)

![第 61 页 · 参考资料: Agent知识框架](./deepseek-harness流程解析/screenshots/slide-61.png)

- [你不知道的 Agent：原理、架构与工程实践](https://tw93.fun/2026-03-21/agent.html)
- [Building Reliable AI Agents with Gemini Neon 4](https://docs.google.com/document/d/1hf0lKt1NqZoJ8pdXcOgArjJULEgaFw5a/edit)
- [《Agent评测白皮书》系列02：商家 AI 助手的评测与优化闭环实践](https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html)
- [Agent测评文章汇总](https://jiaxuanstudio.com/zero-to-one/agent/16-1)
- [阿里巴巴-Open Code Review：百万真实任务验证的确定性工程与 Agent 协同](https://aihaoji.com/dashboard/notebook-subscriptions/share_de39a2b9-a41b-caf7-c3cc-d86637fac429/note/d06a7417-0c32-eaef-4c35-bac9ca21f288?share_return_url=%2Fshare%2Fnotebook%2Fshare_de39a2b9-a41b-caf7-c3cc-d86637fac429%3Flogin_from%3Dshare)

![第 62 页 · 参考资料: AI Infra](./deepseek-harness流程解析/screenshots/slide-62.png)

- [经典论文：DPO 直接偏好优化，Your Language Model is Secretly a Reward Model](https://arxiv.org/pdf/2305.18290v2)
- [RAG工程详解](https://inferloop.dev/llm-infra/rag-infra/)
