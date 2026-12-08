---
title: DeepSeek Harness 运行流程解析
tags: 工作分享
date: 2026-12-01 13:00:00
# 先屏蔽，待写完后再放出来
hidden: true
published: false
---

>  现在再去纠结“LLM 有没有智能”已经越来越没什么意思了。AI 没智能，你有智能吗？AI 有幻觉，你没幻觉吗？AI 上下文不够，你的上下文又有多长？
>
> by [tombkeeper](https://m.weibo.cn/status/5277120470714550), 2026-03-16

# 起因

作为Codex的重度使用者，我一直震撼于三件事:

1.  我明确知道AI存在上下文长度限制，最多只能读取 1M token
2.  代码库token数显然大于1M
3.  但 Codex 真可以写出代码，质量相当高 
  
所以自然有个问题: 这中间发生了什么，它是怎么进行的上下文管控? 最近基于[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)源码，我研究了下这套机制的流程----远比我想象的要简单

# 概要

基本流程如下






# 参考资料

> 目前最好的大模型也只能读取 1M token。且随着输入文本量增加----按Claude的说法----超过[300k](https://x.com/trq212/status/2044548257058328723#:~:text=rot%20happen%20around%20~-,300%2D400k%20tokens%2C,-but%20it%20is)就能观察到性能衰减；抵达1M上限，[Sonnet4.5得分只有正常的18%](https://www.claudecodecamp.com/p/claude-code-1m-context-window#:~:text=Opus%20scores%2093%25%20at%20256K%20and%2076%25%20at%201M.%20Sonnet%204.5%20drops%20to%2018.5%25%20at%201M.%20Just%20having%20a%201M%20window%20doesn%27t%20mean%20the%20model%20can%20use%20it.)
![Gemini-1.5Pro-Opus4.6-Sonnet4.5抵达1M上下文时的得分](https://mirror-4-web.bookflaneur.cn/https://tvax2.sinaimg.cn/large/006GAeg6ly1ijl1sfsnmjj30k008cq4u.jpg)

- [你不知道的 Agent：原理、架构与工程实践](https://tw93.fun/2026-03-21/agent.html)：建立Agent开发知识地图，看这一篇就够了
- [Claude Code对于其原理介绍的官方文档](https://platform.claude.com/docs/zh-CN/agents-and-tools/tool-use/overview#anthropic-schema-client-tools)