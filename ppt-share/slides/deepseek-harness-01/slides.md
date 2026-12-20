---
theme: default
title: '从回车到响应，中间发生了什么 DeepSeek Harness解析1️⃣'
aspectRatio: 16/9
canvasWidth: 1280
colorSchema: dark
favicon: 'data:,'
routerMode: hash
transition: none
download: false
presenter: dev
drawings:
  persist: false
fonts:
  webfonts: []
  sans: Microsoft YaHei
  mono: Consolas
layout: none
clicks: 0
---

<DshTalk :page="1" :step="$clicks" :active="$nav.currentSlideNo === 1" @seek="$nav.go(1, $event)" @jump="$nav.go($event)" />

<!--
大家好，今天和大家分享的是「从敲下回车到AI响应，中间发生了什么」，也是 DeepSeek Harness解析的第一部分
-->

---
title: "我们有五层观察视角"
layout: none
clicks: 4
---

<DshTalk :page="2" :step="$clicks" :active="$nav.currentSlideNo === 2" @seek="$nav.go(2, $event)" @jump="$nav.go($event)" />

<!--
概要

大家好，今天和大家分享Agent开发中的经典问题：「当我们打开DeepSeek Harness，从发送消息到收到回复，这中间发生了什么」

我们有五层观察视角

L0 表面现象

发出消息-收到回复

属于我们日常使用体验

L1 Agent Loop

DeepSeek Harness/Codex/Claude Code走的实际都是经典的Agent 循环：感知-决策-行动-反馈。用这个模式可以解释几乎所有的Agent流程，但抽象层次还是太高，如果想要细究，必然要走到下一层

L2 工程机制

到这一层就是我们熟悉的Agent 开发环节。日志系统、记忆环节、tool call调用都会出现，也是我们这篇文章重点描述的部分
-->

---
title: "L3 实现细节"
layout: none
clicks: 1
---

<DshTalk :page="3" :step="$clicks" :active="$nav.currentSlideNo === 3" @seek="$nav.go(3, $event)" @jump="$nav.go($event)" />

<!--
L3 实现细节

L2中的每一环节，都可以细化为L3中的具体工程逻辑。例如tool call调用中的RAG检索增强生成，就可以专门写本书。从离线建库到在线检索，哪怕文档切分chunking工程本身都可以发n篇论文。我们会只列索引，但不具体涉及

例如孟加拉国研究人员发表在 NeurIPS 2026 的论文：通过统计检验确定切分位置。具体内容可以忽略，大家了解这部分水很深，可做的事情非常多就好

<https://arxiv.org/abs/2612.17483>

<https://mp.weixin.qq.com/s/NH3Mf1XbmJyqAP6NtWXMLQ>
-->

---
title: "L4 底层原理"
layout: none
clicks: 2
---

<DshTalk :page="4" :step="$clicks" :active="$nav.currentSlideNo === 4" @seek="$nav.go(4, $event)" @jump="$nav.go($event)" />

<!--
L4 底层原理

L3已经到了最新论文，我们还能再深入吗？ 当然可以，我的朋友

首先，截止L4，我们都还没涉及DeepSeek Harness的具体源码实现，这块可以深入探索 其次，DSH 在设计流程时，显然考虑到了对大模型本身能力的适配：例如上下文工程中压缩阈值的设定、缓存命中的维护。这些表面的守则之下显然收到了更深层次模型架构的约束，这块也可以深入了解 最后，Agent工程是一个诞生只有3年的概念(我很想知道招聘jd上那些5年Agent开发经验的要求是谁加的)，现在之所以能发展，是因为AI做到了3年前对它的预期。所以，反过来，如果想知道行业将来会怎么样，我们就不能看AI现在能做什么，而要看它3年后可以做什么。那么，了解下AI Infra，比如微调、loss、benchmark的原理和实现，对理解未来发展就很有必要了 这部分会作为参考文献放在最后，感兴趣的同学围观就行
-->

---
title: "5年Agent开发经验"
layout: none
clicks: 0
---

<DshTalk :page="5" :step="$clicks" :active="$nav.currentSlideNo === 5" @seek="$nav.go(5, $event)" @jump="$nav.go($event)" />

<!--
吉利汽车 https://zgys.cn/portals/outsourcing/demands/detail/1142173275191001088?utm_source=chatgpt.com

埃哲森也是半斤八两 https://www.accenture.com/in-en/careers/jobdetails?id=ATCI-5945193-S2077697_en
-->

---
title: "L0：从表面现象开始"
layout: none
clicks: 2
---

<DshTalk :page="6" :step="$clicks" :active="$nav.currentSlideNo === 6" @seek="$nav.go(6, $event)" @jump="$nav.go($event)" />

<!--
L0：从表面现象开始

好，那我们先从第一层视角开始吧。

在最简单的描述里，一次输入就是

用户提问----LLM处理----返回响应文本 的过程
-->

---
title: "发出消息-收到回复"
layout: none
clicks: 3
---

<DshTalk :page="7" :step="$clicks" :active="$nav.currentSlideNo === 7" @seek="$nav.go(7, $event)" @jump="$nav.go($event)" />

<!--
示例

用户: 我想了解deepseek-harness是怎么管理上下文的，这块有人做过解析吗，我看下他们写的博客文章？ 我本地也有dsh的源码， D:\win_www\deepseek-harness，你也可以参考

DeepSeek Harness: 已完成，用时 6分56秒

回复：有，而且已经形成一个不小的“二手文献群”了。我一边让一个子代理去扫公开文章，一边直接读了本地代码检出（0.2.3-alpha.3，commit 841f76d，2026-11-28），两边对照着给你一份结论。
-->

---
title: "但这会带来一个问题"
layout: none
clicks: 0
---

<DshTalk :page="8" :step="$clicks" :active="$nav.currentSlideNo === 8" @seek="$nav.go(8, $event)" @jump="$nav.go($event)" />

<!--
但这会带来一个问题

如果只返回响应文本，那这只是一条单向工作流，LLM只能被动响应无法执行动作去与世界交互 这种情况下，返回内容充满错误、幻觉是可以预见的，所以去年时大家还在认真讨论「如何看到AI一本正经的胡说八道」

<https://paper.people.com.cn/rmrb/pc/content/202507/02/content_30083940.html>
-->

---
title: "LLM返回时有两种选择"
layout: none
clicks: 2
---

<DshTalk :page="9" :step="$clicks" :active="$nav.currentSlideNo === 9" @seek="$nav.go(9, $event)" @jump="$nav.go($event)" />

<!--
L1：Agent Loop

所以针对这个问题，有了第一层解决方案：引入循环

LLM返回时有两种选择

引入stop_reason字段，让LLM除了返回文本外，还能给出第二种选择

返回文本

和往常一样，表示结束

返回tool call

调用工具
-->

---
title: "这就形成了经典的Agent Loop"
layout: none
clicks: 3
---

<DshTalk :page="10" :step="$clicks" :active="$nav.currentSlideNo === 10" @seek="$nav.go(10, $event)" @jump="$nav.go($event)" />

<!--
这就形成了经典的Agent Loop

🚧 作为第一层引入，用这张图右半部分更好 https://gw.alipayobjects.com/zos/k/dh/workflow_vs_agent.svg

对应代码 https://tw93.fun/2026-03-21/agent#:~:text=%E6%B8%85%E6%99%B0%E7%9A%84%E6%84%9F%E7%9F%A5%E3%80%82-,Agent%20Loop%20%E7%9A%84%E5%9F%BA%E6%9C%AC%E8%BF%90%E8%BD%AC%E6%96%B9%E5%BC%8F,-Agent%20Loop%20%E7%9A%84

🚧 然后才是经典的感知-决策-行动-反馈流程

🚧 配图要换成中文的
-->

---
title: "当然stop reason还有其他场景"
layout: none
clicks: 0
---

<DshTalk :page="11" :step="$clicks" :active="$nav.currentSlideNo === 11" @seek="$nav.go(11, $event)" @jump="$nav.go($event)" />

<!--
【小字补充】

当然stop reason还有其他场景

全量描述

<https://platform.claude.com/docs/zh-CN/build-with-claude/handling-stop-reasons#quick-reference>

拓展：openai当前规范、openai兼容规范(如qwen、ds等第三方厂商在用)、claude规范是三种均不相同，但含义类似。作为guide不做细究

代码定义

<https://platform.claude.com/docs/zh-CN/api/messages/create#message.stop_reason>
-->

---
title: "实际流程变为"
layout: none
clicks: 5
---

<DshTalk :page="12" :step="$clicks" :active="$nav.currentSlideNo === 12" @seek="$nav.go(12, $event)" @jump="$nav.go($event)" />

<!--
实际流程变为

请求进入

模型判断当前是否可以直接回答

若可以回答

stop_reason为 end，返回具体文本

若需要扩展信息

stop_reason为tool_call，返回具体调用的工具

执行工具，将原始请求+工具调用结果一起发送给模型。

重复循环，直到stop_reason为end
-->

---
title: "模型第一次返回的内容就是3个工具调用"
layout: none
clicks: 3
---

<DshTalk :page="13" :step="$clicks" :active="$nav.currentSlideNo === 13" @seek="$nav.go(13, $event)" @jump="$nav.go($event)" />

<!--
例如

对于我们的提问，模型第一次返回的内容就是3个工具调用：查阅dsh-doc、进行网页搜索、调用powershell工具获取文件内容
-->

---
title: "#19　assistant/message"
layout: none
clicks: 3
---

<DshTalk :page="14" :step="$clicks" :active="$nav.currentSlideNo === 14" @seek="$nav.go(14, $event)" @jump="$nav.go($event)" />

<!--
原始json返回值

{ "type": "assistant/message", "seq": 19, "time": 1795937384636, "data": { "turn": 1, "step": 1, "message": { "role": "assistant", "content": [ { "type": "reasoning", "text": "The user wants to understand how DeepSeek Harness manages context, whether anyone has written a blog/article analysis of it, and they have local DSH source at D:\win_www\find-job\deepseek-harness.\n\nThe task clearly matches the dsh-doc skill: "Use when a task needs facts about DeepSeek Harness (DSH) itself, such as how a feature, setting, plugin, agent preset, tool, or Cordis API of the running installation works". Context management is a DSH feature. Let me load it.\n\nLet me start by loading the skill, and also look at the local source repo and search web in parallel.\n\nActually, skill call first per instructions. But I can do parallel calls: skill + web_search + glob on local repo. Let me do skill and web_search together, plus listing the local repo.\n\nLet me do the skill call first along with web search and directory listing." }, { "type": "tool-call", "id": "call_00_UUID001", "name": "skill", "arguments": "{"name": "dsh-doc"}" }, { "type": "tool-call", "id": "call_01_UUID002", "name": "web_search", "arguments": "{"queries": ["deepseek-harness 上下文管理 解析", "DeepSeek Harness context management blog", "deepseek harness 压缩 compaction 上下文"]}" }, { "type": "tool-call", "id": "call_02_UUID003", "name": "pwsh", "arguments": "{"command": "Get-ChildItem -Force D:\\win_www\\find-job\\deepseek-harness | Select-Object Mode,Name; echo \"---\"; Get-ChildItem D:\\win_www\\find-job\\deepseek-harness\\packages -ErrorAction SilentlyContinue | Select-Object Name", "description": "List local DSH repo top level"}" } ], "id": "266fdf2b-e375-400c-b497-339000000003" }, "usage": { "inputTokens": 1189, "outputTokens": 408, "cacheReadTokens": 9344, "cacheWriteTokens": 0, "totalTokens": 10941 } }, "surfaceOp": "append" }
-->

---
title: "所以，Agent开发就这么简单吗"
layout: none
clicks: 2
---

<DshTalk :page="15" :step="$clicks" :active="$nav.currentSlideNo === 15" @seek="$nav.go(15, $event)" @jump="$nav.go($event)" />

<!--
Agent循环是一个非常完美的模型，Codex、Claude Code、DeepSeek Harness实际上都在用这个流程进行

所有欠缺的能力都可以通过增加tool解决，所有判定也都能通过模型最终返回的文本得到

如果不出意外的话，我们的分享到这里也就结束了

所以，Agent开发就这么简单吗

如果我们视角稍微深入下抵达L2层，就会发现：显然不是这样
-->

---
title: "L2 工程机制：Agent Loop 循环中的具体模块"
layout: none
clicks: 3
---

<DshTalk :page="16" :step="$clicks" :active="$nav.currentSlideNo === 16" @seek="$nav.go(16, $event)" @jump="$nav.go($event)" />

<!--
L2 工程机制：Agent Loop 循环中的具体模块

引入

对于Agent Loop，我们首先会发现一旦实践起来会有各种问题，比如

LLM怎么知道自己是谁，怎么知道当前有哪些工具?

上下文注入

LLM长度有限，一般只有1m，如果工具返回了100m的内容，如何处理

记忆管理

我贴给大模型的是链接，他是怎么把url转成文本的？pdf 、docx、ppt呢

工具调用

tool

mcp

Agent交互

大模型调用工具，清掉了电脑怎么办

沙箱

安全控制

操作审核

权限管理

Agent 权限
-->

---
title: "对于Agent Loop，我们首先会发现一旦实践起来会有各种问题，比如"
layout: none
clicks: 4
---

<DshTalk :page="17" :step="$clicks" :active="$nav.currentSlideNo === 17" @seek="$nav.go(17, $event)" @jump="$nav.go($event)" />

<!--
如何保证大模型输出内容的正确

RAG

怎么保证输出格式的正确

(超纲了，不讲)引导解码器 Guided Decoder 原理详解

<https://mp.weixin.qq.com/s/LBlsN8A0nByqP5QGtxtL2Q>

如果执行结果不符合预期，我怎么排查是哪里出的问题

运行观测

Agent测评

如何控制模型输出成本

成本优化

如何优化响应时长

AI Infra

如何管控以上所有操作

cordis 插件体系
-->

---
title: "那么，就引出了DeepSeek Harness中的基本概念"
layout: none
clicks: 2
---

<DshTalk :page="18" :step="$clicks" :active="$nav.currentSlideNo === 18" @seek="$nav.go(18, $event)" @jump="$nav.go($event)" />

<!--
那么，就引出了DeepSeek Harness中的基本概念

日志系统

工具服务

插件体系

我们借助这次模拟对话，进行梳理
-->

---
title: "日志: 事件溯源系统"
layout: none
clicks: 2
---

<DshTalk :page="19" :step="$clicks" :active="$nav.currentSlideNo === 19" @seek="$nav.go(19, $event)" @jump="$nav.go($event)" />

<!--
日志: 事件溯源系统

基础前提

无状态模式

大模型是一个智商认知极高，但记忆空间有限的失忆症患者

我们的所有工作，都是围绕这个限制进行

模型每次启动都会失去对之前的所有记忆

模型每次阅读，最多能读取1M内容

而且存在上下文腐化现象：随长度增加，模型能力会有明显下降。经验上以40%为阈值

Claude文档 https://platform.claude.com/docs/zh-CN/build-with-claude/context-windows#how-the-context-window-works

演讲分享

<https://austery.github.io/content/notes/rmvDxxNubIg/?utm_source=chatgpt.com#:~:text=%E4%BD%86%E6%88%91%E4%BB%AC%E8%BF%99%E9%87%8C%E4%BB%A5Claude%20Code%E4%B8%BA%E4%BE%8B%E3%80%82%E5%A4%A7%E7%BA%A6%E5%9C%A840%25%E7%9A%84%E7%95%8C%E9%99%90>

另一个同类分享 https://levix.substack.com/i/174495585/当前实际可实现的技术边界
-->

---
title: "相同测试标准和提示词，仅更换模型"
layout: none
clicks: 2
---

<DshTalk :page="20" :step="$clicks" :active="$nav.currentSlideNo === 20" @seek="$nav.go(20, $event)" @jump="$nav.go($event)" />

<!--
但在模型能力内，能力确实优秀

而且随模型迭代能力越来越强

相同测试标准和提示词，仅更换模型

Qwen3-30B-A3B-Instruct-2507 Qwen3.6-35B-A3B DeepSeek-V4-Flash-0731 bad case 数： 69 / 52 / 30 逻辑错误数：16 / 8 / 5 使用1000个uid的真实数据作为输入，校验输出内容是否符合规范要求
-->

---
title: "也就是，何为事实"
layout: none
clicks: 0
---

<DshTalk :page="21" :step="$clicks" :active="$nav.currentSlideNo === 21" @seek="$nav.go(21, $event)" @jump="$nav.go($event)" />

<!--
所以，对Harness来说，最重要的事是：在模型有限的上下文空间里，向其展示足够决策的信息，以让模型生成行动

也就是，何为事实
-->

---
title: "日志系统目标（互相矛盾）"
layout: none
clicks: 2
---

<DshTalk :page="22" :step="$clicks" :active="$nav.currentSlideNo === 22" @seek="$nav.go(22, $event)" @jump="$nav.go($event)" />

<!--
日志系统目标（互相矛盾）

记录历史：完整记录Agent的行为，方便后续排查、回放、恢复会话

构建上下文：当下次请求大模型时，提供必要的历史消息

我们希望有这么一套方案

即能改变 Agent 下一次看到什么，又能保留 Agent 上一次看到了什么
-->

---
title: "具体实现"
layout: none
clicks: 2
---

<DshTalk :page="23" :step="$clicks" :active="$nav.currentSlideNo === 23" @seek="$nav.go(23, $event)" @jump="$nav.go($event)" />

<!--
具体实现

| 官方术语 | 中文理解 | 用途 |
| -------- | -------- | ---- || Session Event Log | 会话事件日志 | 记录发生过什么 | 
| Session Surface | 会话的有序投影 | 记录当前应该使用哪些事件构建模型历史，以及它们的排列顺序 |

涉及概念

Event Log => 完整的历史档案

Surface => 从历史档案中选取内容、确定阅读顺序的目录

Messages => 相当于根据目录取出原文，整理后得到的，实际交付给LLM的正文
-->

---
title: "Event Log、Surface、Messages"
layout: none
clicks: 5
---

<DshTalk :page="24" :step="$clicks" :active="$nav.currentSlideNo === 24" @seek="$nav.go(24, $event)" @jump="$nav.go($event)" />

<!--
图解

flowchart TD A["Session Event Log
完整会话事件日志"] A --&gt; B["SurfaceManager
维护事件编号及其顺序"] B --&gt; C["Session Surface
[7, 8, 9, 10, 11, 19, 21]"] C --&gt; D["deriveMessages()
根据编号读取对应事件"] A -.->|提供原始事件内容| D D --&gt; E["Message[]
模型历史消息"] E --&gt; F["组装模型请求"] G["模型配置、工具定义等"] --&gt; F F --&gt; H["LLM API"]
-->

---
title: "第一轮对话: 原始日志"
layout: none
clicks: 0
---

<DshTalk :page="25" :step="$clicks" :active="$nav.currentSlideNo === 25" @seek="$nav.go(25, $event)" @jump="$nav.go($event)" />

<!--
举例说明：以开始的对话为例

(本篇不介绍会话压缩，后续单起一篇文章来讲)

第一轮对话: 原始日志
-->

---
title: "固定注入、用户提问、系统自动注入"
layout: none
clicks: 4
---

<DshTalk :page="26" :step="$clicks" :active="$nav.currentSlideNo === 26" @seek="$nav.go(26, $event)" @jump="$nav.go($event)" />

<!--
首先，固定注入

系统提示词

人格设定

You are an AI agent powered by DeepSeek Harness. You are a coding agent powered by the deepseek-flash model.

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/README.zh.md#harness-%E8%BA%AB%E4%BB%BD>

工具列表

子主题1

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/README.zh.md#%E5%B7%A5%E5%85%B7-schema>

接着是用户提问

我想了解deepseek-harness是怎么管理上下文的，这块有人做过解析吗，我看下他们写的博客文章？ 我本地也有dsh的源码， D:\win_www\find-job\deepseek-harness，你也可以参考

接下来是系统自动注入的三项提示
-->

---
title: "第一轮返回一段思考文本和3个工具调用"
layout: none
clicks: 2
---

<DshTalk :page="27" :step="$clicks" :active="$nav.currentSlideNo === 27" @seek="$nav.go(27, $event)" @jump="$nav.go($event)" />

<!--
然后启动LLM，第一轮返回一段思考文本和3个工具调用，分别是

【skill调用】阅读dsh-doc

【tool调用】web_search

"deepseek-harness 上下文管理 解析", "DeepSeek Harness context management blog", "deepseek harness 压缩 compaction 上下文"

【tool调用】执行powershell命令

{ command:"Get-ChildItem -Force D:\win_www\find-job\deepseek-harness | Select-Object Mode,Name; echo "---"; Get-ChildItem D:\win_www\find-job\deepseek-harness\packages -ErrorAction SilentlyContinue | Select-Object Name", description:"List local DSH repo top level" }

查阅本地源码目录
-->

---
title: "接下来是21个步骤，35次工具调用……"
layout: none
clicks: 20
---

<DshTalk :page="28" :step="$clicks" :active="$nav.currentSlideNo === 28" @seek="$nav.go(28, $event)" @jump="$nav.go($event)" />

<!--
接下来是21个步骤，35次工具调用……

子主题7
-->

---
title: "第一轮对话: Surface生成"
layout: none
clicks: 11
---

<DshTalk :page="29" :step="$clicks" :active="$nav.currentSlideNo === 29" @seek="$nav.go(29, $event)" @jump="$nav.go($event)" />

<!--
第一轮对话: Surface生成

第一轮对话

|  seq | 事件类型        | 含义                 | 进入 Surface |
| ---: | --------------- | -------------------- | :----------: |
|    3 | inbox/enqueue   | 用户消息进入队列     |      ❌       |
|    4 | turn/start      | 轮次开始             |      ❌       |
|    5 | 收件箱消费事件  | 消费用户输入         |      ❌       |
|    6 | step/start      | 步骤开始             |      ❌       |
|    7 | system/message  | 系统提示词           |      ✅       |
|    8 | user/message    | 你的原始问题         |      ✅       |
|    9 | user/message    | 运行环境信息         |      ✅       |
|   10 | user/message    | Skill 列表           |      ✅       |
|   11 | user/message    | 时间信息             |      ✅       |
|   12 | request/header  | 模型配置、工具定义等 |      ❌       |
|   13 | request/context | 上下文窗口信息       |      ❌       |

surface状态：[7, 8, 9, 10, 11]
-->

---
title: "决定调用skill、web_search、pwsh三个工具后"
layout: none
clicks: 9
---

<DshTalk :page="30" :step="$clicks" :active="$nav.currentSlideNo === 30" @seek="$nav.go(30, $event)" @jump="$nav.go($event)" />

<!--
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

surface状态

flowchart LR subgraph LOG["Event Log（节选）"] direction TB A["7 系统提示词"] B["8 用户问题"] C["9～11 环境上下文"] D["12 请求配置"] E["19 模型回复"] F["20 工具调用"] G["21 工具结果"] H["22 工具调用"] I["26 工具结果"] J["27 工具调用"] K["30 工具结果"] L["31 Step 结束"] end subgraph SUR["Surface"] direction TB S1["7"] S2["8"] S3["9、10、11"] S4["19"] S5["21"] S6["26"] S7["30"] end A --&gt; S1 B --&gt; S2 C --&gt; S3 E --&gt; S4 G --&gt; S5 I --&gt; S6 K --&gt; S7 style D fill:#eeeeee,color:#666 style F fill:#eeeeee,color:#666 style H fill:#eeeeee,color:#666 style J fill:#eeeeee,color:#666 style L fill:#eeeeee,color:#666
-->

---
title: "如果不发生压缩/事实重建的话"
layout: none
clicks: 0
---

<DshTalk :page="31" :step="$clicks" :active="$nav.currentSlideNo === 31" @seek="$nav.go(31, $event)" @jump="$nav.go($event)" />

<!--
如果不发生压缩/事实重建的话，那么当前surface只要通过filter过滤就能完成

const surface = events.filter(event => { return [ 'system/message', 'developer/message', 'user/message', 'assistant/message', 'tool/result' ].includes(event.type) })
-->

---
title: "压缩前的 Surface 和压缩后的 Surface"
layout: none
clicks: 3
---

<DshTalk :page="32" :step="$clicks" :active="$nav.currentSlideNo === 32" @seek="$nav.go(32, $event)" @jump="$nav.go($event)" />

<!--
但考虑到压缩后，就会出现这样的神奇场景

假设当前有17号事件，需要对15触发压缩----记为8号

那么8号事件作为1~5的总结，需要出现在6/7号之前 非常合理，但按顺序执行的filter就没法用了

flowchart TB subgraph BEFORE["压缩前的 Surface"] direction LR A1["1 系统提示词"] --&gt; A2["2 用户 A"] A2 --&gt; A3["3 回答 A"] A3 --&gt; A4["4 用户 B"] A4 --&gt; A5["5 回答 B"] A5 --&gt; A6["6 用户 C"] A6 --&gt; A7["7 回答 C"] end subgraph AFTER["压缩后的 Surface"] direction LR B1["1 系统提示词"] --&gt; B8["8 历史摘要"] B8 --&gt; B6["6 用户 C"] B6 --&gt; B7["7 回答 C"] end A2 -.-> B8 A3 -.-> B8 A4 -.-> B8 A5 -.-> B8 style A2 fill:#ffdddd,color:#333 style A3 fill:#ffdddd,color:#333 style A4 fill:#ffdddd,color:#333 style A5 fill:#ffdddd,color:#333 style B8 fill:#c8f5cf,color:#333
-->

---
title: "surfaceOp"
layout: none
clicks: 2
---

<DshTalk :page="33" :step="$clicks" :active="$nav.currentSlideNo === 33" @seek="$nav.go(33, $event)" @jump="$nav.go($event)" />

<!--
所以DSH设计了两个字段

surfaceOp

决定当前事件应该如何进入 Surface，只有两个操作：'append' 与 { op: 'replace' startSeq: SessionSeq endSeq: SessionSeq }

解释

要么Append到最后

要么将start/end之间替换为当前值

实际对应的就是push和splice

if (plan?.kind === 'append') { state.nodes.push(plan.seq) } else if (plan?.kind === 'replace') { state.nodes.splice( plan.startIdx, plan.endIdx - plan.startIdx + 1, plan.seq ) state.replaceGeneration += 1 state.contentGeneration += 1 }

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/session-store/src/surface.ts#L247>
-->

---
title: "push 和 splice"
layout: none
clicks: 0
---

<DshTalk :page="34" :step="$clicks" :active="$nav.currentSlideNo === 34" @seek="$nav.go(34, $event)" @jump="$nav.go($event)" />

<!--
注：知名的小程序转换框架Taro，也是基于这个原理，用 React Reconciler 做中转监听虚拟dom变更，将操作翻译成push和splice从而在各小程序平台上运行

<https://docs.taro.zone/docs/platform-plugin/reconciler>

笔者之前也做过类似的尝试

<https://www.yaozeyuan.online/2021/11/08/2021/11/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/03-%E5%B0%8F%E7%A8%8B%E5%BA%8F%E6%9E%B6%E6%9E%84%E5%AE%9E%E7%8E%B0%E4%B8%AD%E7%9A%84%E5%85%B3%E9%94%AE%E9%97%AE%E9%A2%98%E5%8F%8A%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88/#%E7%AC%AC%E4%B8%89%E5%B1%82%E6%80%9D%E8%80%83-%E7%9B%B4%E6%8E%A5%E4%BD%BF%E7%94%A8-React-%E4%BD%9C%E4%B8%BA%E5%B0%8F%E7%A8%8B%E5%BA%8F%E7%95%8C%E9%9D%A2%E5%B1%95%E7%A4%BA%E6%96%B9%E6%A1%88>

微信公众号版本

<https://mp.weixin.qq.com/s/P-djmkyB7urFjjUQQyvf0A>
-->

---
title: "sourceEventSeqs"
layout: none
clicks: 1
---

<DshTalk :page="35" :step="$clicks" :active="$nav.currentSlideNo === 35" @seek="$nav.go(35, $event)" @jump="$nav.go($event)" />

<!--
sourceEventSeqs

记录当前事件的数据来源

工具执行结果

{ "seq": 21, "type": "tool/result", "surfaceOp": "append", "sourceEventSeqs": [20] }

表示事件 21 是执行事件 20 对应的工具调用产生的结果

压缩摘要

{ "seq": 8, "type": "user/message", "surfaceOp": { "op": "replace", "startSeq": 2, "endSeq": 5 }, "sourceEventSeqs": [2, 3, 4, 5] }

表示这条摘要引用了哪些历史事件
-->

---
title: "压缩过程示例"
layout: none
clicks: 5
---

<DshTalk :page="36" :step="$clicks" :active="$nav.currentSlideNo === 36" @seek="$nav.go(36, $event)" @jump="$nav.go($event)" />

<!--
效果

压缩过程示例

压缩前

|  seq | 事件类型 | 含义 |
| ---: | -------- | ---- || 598 | command/run | 执行 /compact | 
| 599 | compaction/start | 压缩开始 | 
| 601 | compaction/summary | 记录生成的摘要、用量和压缩范围等 | 
| 602 | user/message | 生成携带摘要的消息，执行 Surface 替换 | 
| 603 | compaction/end | 压缩结束 |

压缩后

|  seq | 内容 |
| ---: | ---- || 7 | 系统提示词 | 
| 602 | 压缩后的历史摘要消息 | 
| 594 | 上一轮保留下来的模型回复 |

过程图

flowchart TD A["压缩前 Surface
126 个节点"] A --&gt; B["7
系统提示词"] A --&gt; C["8 ～ 590
124 个历史消息节点"] A --&gt; D["594
最后一次模型回复"] C --&gt; E["调用模型生成摘要"] E --&gt; F["601 compaction/summary
保存压缩记录"] F --&gt; G["602 user/message
执行 replace"] B --&gt; H["压缩后 Surface
[7, 602, 594]"] G --&gt; H D --&gt; H H --&gt; I["下一次模型请求"] style C fill:#ffdddd,color:#333 style G fill:#c8f5cf,color:#333 style H fill:#cce5ff,color:#333
-->

---
title: "DSH重启后，可以根据原始日志，重建出surface"
layout: none
clicks: 4
---

<DshTalk :page="37" :step="$clicks" :active="$nav.currentSlideNo === 37" @seek="$nav.go(37, $event)" @jump="$nav.go($event)" />

<!--
DSH重启后，可以根据原始日志，重建出surface 只要事件日志相同，就可以建出相同的 Surface 顺序

// 简化后的重建逻辑 const surface = [] for (const event of eventLog) { const operation = event.surfaceOp if (!operation) { continue } if (operation === 'append') { surface.push(event.seq) } if (operation.op === 'replace') { const start = surface.indexOf(operation.startSeq) const end = surface.indexOf(operation.endSeq) surface.splice(start, end - start + 1, event.seq) } }

flowchart TD A["Agent Loop
正常对话"] --&gt;|append| D B["Compaction
上下文压缩"] --&gt;|replace| D C["Tool Result Pruner
工具结果裁剪"] --&gt;|replace| D D["Session Event Log
持久化事件及操作"] D --&gt; E["SurfaceManager"] E --&gt; F["Session Surface
当前有效的消息顺序"] F --&gt; G["deriveMessages()"] G --&gt; H["Message[]"] H --&gt; I["组装下一次模型请求"]
-->

---
title: "参考文档"
layout: none
clicks: 0
---

<DshTalk :page="38" :step="$clicks" :active="$nav.currentSlideNo === 38" @seek="$nav.go(38, $event)" @jump="$nav.go($event)" />

<!--
参考文档

官方（AI生成，看不下去）

Agent Note: 会话 surface：事件日志上的有序投影

<https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/archived/architecture/2026-06-18-session-surface.zh.md>

Agent Note: 每个 LLM 请求都可从会话日志重建

<https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/implemented/architecture/2026-07-05-reconstructable-requests.zh.md>

社区(也是ai生成，但能看一点)

<https://github.com/Ai01/deepseek-harness-architecture/blob/main/03-session-log.md>
-->

---
title: "压缩代码"
layout: none
clicks: 1
---

<DshTalk :page="39" :step="$clicks" :active="$nav.currentSlideNo === 39" @seek="$nav.go(39, $event)" @jump="$nav.go($event)" />

<!--
压缩代码

实际就这一段

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/compaction/compaction-basic/src/summarizer.ts#L35>

const messages = [ systemPrompt, ...需要压缩的历史消息, { role: 'user', content: '请将上述对话整理成结构化摘要……' } ] const summary = await llm.generate({ messages, tools: 原来的工具定义 })

你现在充当这个 AI 编程助手的压缩引擎（compaction engine）。请把「上方」的对话压缩成一个结构化检查点（checkpoint），使另一个模型能够在零关键上下文损失的情况下继续这项工作。 严格按下面的 Markdown 结构输出：保留每一个小节，顺序不变。使用简练的要点（bullets），不要使用散文段落。空的小节写 "(none)"——绝不丢弃任何一个小节。 ## Primary Request and Intent - [用户的原始目标与演变中的目标；在措辞本身重要的地方逐字引用] ## Key Technical Concepts - [涉及的技术、框架、模式与约定] ## Files and Code - [精确路径：为什么重要、关键变更或代码片段] ## Errors and Fixes - [错误：如何解决的，以及任何相关的用户反馈] ## Pending Jobs - [明确要求但尚未完成的工作] ## Current Work - [此检查点时刻正在进行的确切工作] ## Next Step - [与最近一次请求直接一致的单一下一步行动，或 "(none)"] ## Critical Context - [决策及其理由、约束、用户偏好、未决问题、继续工作所需的数据] 规则： - 撰写简洁的英文工程文体。保留精确的文件路径、命令、错误字符串、标识符、数值、函数签名和语法片段。 - 忠实地记录用户反馈与明确指令，尤其是纠正性的内容。 - 不要提及本次总结请求，也不要提及上下文已被压缩。 - 只输出检查点文本：不要调用任何工具，也不要采取任何其他行动。 - 如果对话中已经包含
-->

---
title: "日志系统"
layout: none
clicks: 2
---

<DshTalk :page="40" :step="$clicks" :active="$nav.currentSlideNo === 40" @seek="$nav.go(40, $event)" @jump="$nav.go($event)" />

<!--
事件日志保存变化的过程。 Surface 决定特定时间点的消息历史。 请求重建让我们能够站在过去的时间点，重新观察当时的模型输入。
-->

---
title: "工具: 连接现实世界"
layout: none
clicks: 2
---

<DshTalk :page="41" :step="$clicks" :active="$nav.currentSlideNo === 41" @seek="$nav.go(41, $event)" @jump="$nav.go($event)" />

<!--
工具: 连接现实世界

在日志中我们注意到，如果Harness只分成两部分的话，那只会是日志(上下文)管理和工具调用。现在日志管理搞定，接下来就是工具调用了

我们主要讨论三个灵魂问题

什么是工具(tool)

大模型怎样调用工具

都有哪些工具
-->

---
title: "首先第一个问题：什么是工具"
layout: none
clicks: 2
---

<DshTalk :page="42" :step="$clicks" :active="$nav.currentSlideNo === 42" @seek="$nav.go(42, $event)" @jump="$nav.go($event)" />

<!--
首先第一个问题：什么是工具

概括来说，凡是LLM本身无法直接实现，需要通过外部接口实现的功能，都属于工具(tool call)。所以

网页搜索显然是工具

web_search

queries:["deepseek-harness 上下文管理 解析", "DeepSeek Harness context management blog", "deepseek harness 压缩 compaction 上下文"]

执行skill / MCP 也是工具

skill

{ name:"dsh-doc" }

用代码执行工作显然也是工具

PTC / Programmatic Tool Calling

run_code
-->

---
title: "调用SubAgent在主进程视角下也是工具"
layout: none
clicks: 4
---

<DshTalk :page="43" :step="$clicks" :active="$nav.currentSlideNo === 43" @seek="$nav.go(43, $event)" @jump="$nav.go($event)" />

<!--
调用SubAgent在主进程视角下也是工具

TOOL_SUBAGENT

const definition = defineTool({ name: toolName, guidance: { section: DELEGATION_SECTION, order: 'TOOL_SUBAGENT', retirement: 'The subagent delegation tools are no longer available. Their instructions no longer apply.',

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/subagent/tool-subagent/src/index.ts#L223>

只不过SubAgent在调用方视角下是tool call，但在自身视角下是一个独立Agent Session会话，也会单独记录日志。只是要将执行结果作为tool_result 返回给调用方而已
-->

---
title: "所以，一切皆tool call"
layout: none
clicks: 1
---

<DshTalk :page="44" :step="$clicks" :active="$nav.currentSlideNo === 44" @seek="$nav.go(44, $event)" @jump="$nav.go($event)" />

<!--
所以，一切皆tool call，不同tool call之间只有响应时长和负责功能的区别，在模型视角下，并没有其他区分

扩展一下：人类决策也可以视为一种tool call
-->

---
title: "那么第二个问题：大模型怎样调用工具"
layout: none
clicks: 2
---

<DshTalk :page="45" :step="$clicks" :active="$nav.currentSlideNo === 45" @seek="$nav.go(45, $event)" @jump="$nav.go($event)" />

<!--
那么第二个问题：大模型怎样调用工具

其实我们在日志章节中已经看到了，工具调用分三步

在系统提示词中，注入调用工具的格式----一般是一个json，需要注明工具名和参数

根据模型返回的tool_use 字段，确认待调用工具并执行

将工具执行结果作为tool_result注入上下文，提交给LLM
-->

---
title: "第三个问题：都有哪些工具可调用"
layout: none
clicks: 0
---

<DshTalk :page="46" :step="$clicks" :active="$nav.currentSlideNo === 46" @seek="$nav.go(46, $event)" @jump="$nav.go($event)" />

<!--
第三个问题：都有哪些工具可调用

由于工具本身包罗万象，所以这里仅展示，不再详细列举

codex

<https://developers.openai.com/zh-Hans/api/docs/guides/tools#available-tools>

claude code

<https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/define-tools>
-->

---
title: "DeepSeek Harness　注册在ctx.tools下"
layout: none
clicks: 3
---

<DshTalk :page="47" :step="$clicks" :active="$nav.currentSlideNo === 47" @seek="$nav.go(47, $event)" @jump="$nav.go($event)" />

<!--
DeepSeek Harness

注册在ctx.tools下

<https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/tool-catalog.zh.md>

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
-->

---
title: "第四个问题：工具太多怎么办"
layout: none
clicks: 0
---

<DshTalk :page="48" :step="$clicks" :active="$nav.currentSlideNo === 48" @seek="$nav.go(48, $event)" @jump="$nav.go($event)" />

<!--
第四个问题：工具太多怎么办

此处诚意推荐

工具搜索工具

claude code实现

<https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/tool-search-tool>

codex实现

<https://developers.openai.com/api/docs/guides/tools-tool-search>

工具搜索prompt

<https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/handlers/tool_search_spec.rs?utm_source=chatgpt.com>

工具搜索源码

<https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/handlers/tool_search.rs?utm_source=chatgpt.com>

DeepSeek harness的实现

<https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/mcp/mcp-client/README.zh.md#%E6%8C%89%E9%9C%80%E5%8A%A0%E8%BD%BD%E5%B7%A5%E5%85%B7>

deepseek 的模型api支持

<https://api-docs.deepseek.com/zh-cn/guides/tool_calls/?utm_source=chatgpt.com#deferred-tool-loading>
-->

---
title: "工具搜索工具"
layout: none
clicks: 2
---

<DshTalk :page="49" :step="$clicks" :active="$nav.currentSlideNo === 49" @seek="$nav.go(49, $event)" @jump="$nav.go($event)" />

<!--
实现原理：在工具注册表中的描述进行检索，找到匹配工具

正则匹配

bm25

或者自定义实现方案
-->

---
title: "Cordis 插件: Harness的操作系统"
layout: none
clicks: 1
---

<DshTalk :page="50" :step="$clicks" :active="$nav.currentSlideNo === 50" @seek="$nav.go(50, $event)" @jump="$nav.go($event)" />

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

---
title: "Codex"
layout: none
clicks: 0
---

<DshTalk :page="51" :step="$clicks" :active="$nav.currentSlideNo === 51" @seek="$nav.go(51, $event)" @jump="$nav.go($event)" />

<!--
可以看到，新版流程明显复杂多了，而这也符合我们对Agent 开发的原始印象

例如Code的架构长这样

<https://github.com/hqhq1025/how-codex-works#%E7%B3%BB%E7%BB%9F%E6%9E%B6%E6%9E%84>
-->

---
title: "Claude Code"
layout: none
clicks: 0
---

<DshTalk :page="52" :step="$clicks" :active="$nav.currentSlideNo === 52" @seek="$nav.go(52, $event)" @jump="$nav.go($event)" />

<!--
Claude Code的架构长这样

<https://github.com/VILA-Lab/Dive-into-Claude-Code/blob/main/assets/layered_architecture.png>
-->

---
title: "事实也的确如此，毕竟一个Agent系统至少包含以下模块"
layout: none
clicks: 2
---

<DshTalk :page="53" :step="$clicks" :active="$nav.currentSlideNo === 53" @seek="$nav.go(53, $event)" @jump="$nav.go($event)" />

<!--
事实也的确如此，毕竟一个Agent系统至少包含以下模块

系统提示词注入 - 技能加载 - 上下文压缩 - 工具注册 - 权限审批 - 沙箱隔离 - 日志持久化 - Token 统计 - 子 Agent 管理
-->

---
title: "所以我们的实现代码"
layout: none
clicks: 1
---

<DshTalk :page="54" :step="$clicks" :active="$nav.currentSlideNo === 54" @seek="$nav.go(54, $event)" @jump="$nav.go($event)" />

<!--
所以我们的实现代码

也从

while (true) { const response = await llm.generate(messages) if (!response.toolCalls.length) { return response.text } const results = await executeTools(response.toolCalls) messages.push(response, ...results) }

提升到了

while (true) { await loadSkills() await injectTime() await injectWorkspaceContext() await checkCompaction() await prepareTools() const response = await llm.generate(messages) await recordUsage() await saveLog() for (const tool of response.toolCalls) { await checkPermission(tool) await checkSandbox(tool) await executeTool(tool) } // 越来越多的业务逻辑…… }
-->

---
title: "那么问题来了。"
layout: none
clicks: 1
---

<DshTalk :page="55" :step="$clicks" :active="$nav.currentSlideNo === 55" @seek="$nav.go(55, $event)" @jump="$nav.go($event)" />

<!--
那么问题来了。如果我们也需要实现如此多的工程能力，该如何组织这些代码？如何保证增加一个新功能时，不需要频繁修改已有的核心流程？

DeepSeek Harness 给出的答案是 Cordis —— 一切皆插件
-->

---
title: "Cordis"
layout: none
clicks: 0
---

<DshTalk :page="56" :step="$clicks" :active="$nav.currentSlideNo === 56" @seek="$nav.go(56, $event)" @jump="$nav.go($event)" />

<!--
Cordis发布于22年4月，是由@Shigma 编写的只有2000行代码的项目。本意是用于维护QQ机器人繁多的插件，26年被引入DeepSeek Harness框架中，成为模型基座

子主题1
-->

---
title: "在这个基座下，DeepSeek所有功能都可以通过插件实现"
layout: none
clicks: 9
---

<DshTalk :page="57" :step="$clicks" :active="$nav.currentSlideNo === 57" @seek="$nav.go(57, $event)" @jump="$nav.go($event)" />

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

---
title: "Cordis 插件"
layout: none
clicks: 0
---

<DshTalk :page="58" :step="$clicks" :active="$nav.currentSlideNo === 58" @seek="$nav.go(58, $event)" @jump="$nav.go($event)" />

<!--
业务方只需要编写功能，在目标槽位上注册回调，就能直接进行功能开发，一般不需要考虑和其他组件的耦合

具体实现可以参考公众号文章，这里不再额外赘述

<https://mp.weixin.qq.com/s/3vtCkp6EbA5MhRERD6f17A>
-->

---
title: "我们下次再聊"
layout: none
clicks: 0
---

<DshTalk :page="59" :step="$clicks" :active="$nav.currentSlideNo === 59" @seek="$nav.go(59, $event)" @jump="$nav.go($event)" />

<!--
收尾

写到这里发现内容已经太多太多，所以剩下来的L3 / L4 暂先略过，我们下次再聊

L3 实现细节

RAG工程

Agent测评

L4 底层原理: 那些没有提到的事

Loss计算

LoRA原理

PD分离
-->

---
title: "参考资料"
layout: none
clicks: 0
---

<DshTalk :page="60" :step="$clicks" :active="$nav.currentSlideNo === 60" @seek="$nav.go(60, $event)" @jump="$nav.go($event)" />

<!--
参考资料

DeepSeek Harness 术语表

<https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/glossary.zh.md>

猫猫观察员的AI思考

<https://jiaxuanstudio.com/zero-to-one/agent>

锦恢的 AI Agent 小白教程

<https://mp.weixin.qq.com/s/fiszF09DVLdahd6IxJNzcQ>
-->

---
title: "Agent知识框架"
layout: none
clicks: 0
---

<DshTalk :page="61" :step="$clicks" :active="$nav.currentSlideNo === 61" @seek="$nav.go(61, $event)" @jump="$nav.go($event)" />

<!--
Agent知识框架

你不知道的 Agent：原理、架构与工程实践

<https://tw93.fun/2026-03-21/agent.html>

最好的一篇索引类文章

Building Reliable AI Agents with Gemini Neon 4

谷歌出品的Agent构建指南，可以作为框架 https://docs.google.com/document/d/1hf0lKt1NqZoJ8pdXcOgArjJULEgaFw5a/edit

Agent测评

美团Agent测评经验汇总

《Agent 评测白皮书》系列01：Agent 评测全览

<https://tech.meituan.com/2026/09/10/Agent-Evaluation-White-Paper-01.html>

《Agent评测白皮书》系列02：商家 AI 助手的评测与优化闭环实践

<https://tech.meituan.com/2026/11/17/Agent-Evaluation-White-Paper-02.html>

Agent测评文章汇总

<https://jiaxuanstudio.com/zero-to-one/agent/16-1>
-->

---
title: "代码review、AI Infra、RAG工程详解"
layout: none
clicks: 0
---

<DshTalk :page="62" :step="$clicks" :active="$nav.currentSlideNo === 62" @seek="$nav.go(62, $event)" @jump="$nav.go($event)" />

<!--
代码review

阿里巴巴-Open Code Review：百万真实任务验证的确定性工程与 Agent 协同

演讲原文： https://aihaoji.com/dashboard/notebook-subscriptions/share_de39a2b9-a41b-caf7-c3cc-d86637fac429/note/d06a7417-0c32-eaef-4c35-bac9ca21f288?share_return_url=%2Fshare%2Fnotebook%2Fshare_de39a2b9-a41b-caf7-c3cc-d86637fac429%3Flogin_from%3Dshare

项目文档

<https://github.com/alibaba/open-code-review/blob/main/docs/i18n/README.zh-CN.md#%E5%9F%BA%E5%87%86%E6%B5%8B%E8%AF%95>

hugging face上基于真实MR生成的测评集

<https://github.com/alibaba/open-code-review/blob/main/docs/i18n/README.zh-CN.md#%E5%9F%BA%E5%87%86%E6%B5%8B%E8%AF%95>

AI Infra

DPO 直接偏好优化：你的语言模型其实也是一个奖励模型 Direct Preference Optimization: Your Language Model is Secretly a Reward Model

<https://arxiv.org/pdf/2305.18290v2>

RAG工程详解

<https://inferloop.dev/llm-infra/rag-infra/>
-->
