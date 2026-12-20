---
theme: default
title: '从敲下回车到AI响应，中间发生了什么——DeepSeek Harness解析1️⃣'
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
src: ./pages/01-封面.md
---

---
src: ./pages/02-五层视角.md
---

---
src: ./pages/03-L3 实现细节示例：RAG.md
---

---
src: ./pages/04-L4 底层原理.md
---

---
src: ./pages/05-L0：从表面现象开始.md
---

---
src: ./pages/06-发出消息-模型处理-收到回复.md
---

---
src: ./pages/07-但这会带来一个问题.md
---

---
src: ./pages/08-LLM返回时有两种选择.md
---

---
src: ./pages/09-这就形成了经典的Agent Loop.md
---

---
src: ./pages/10-当然stop reason还有其他场景.md
---

---
src: ./pages/11-实际流程变为.md
---

---
src: ./pages/12-模型第一次返回的内容就是3个工具调用.md
---

---
src: ./pages/13-＃19　assistant／message.md
---

---
src: ./pages/14-所以，Agent开发就这么简单吗.md
---

---
src: ./pages/15-L2 工程机制：Agent Loop 实现中会遇到的问题.md
---

---
src: ./pages/16-L2 工程机制：Agent Loop 实现中会遇到的问题.md
---

---
src: ./pages/17-由此，就引出了DeepSeek Harness中的关键概念.md
---

---
src: ./pages/18-前置限制：模型的无状态与有限记忆.md
---

---
src: ./pages/19-前置限制： 模型本身能力.md
---

---
src: ./pages/20-Harness的核心目标.md
---

---
src: ./pages/21-日志系统目标（互相矛盾）.md
---

---
src: ./pages/22-DSH的实现.md
---

---
src: ./pages/23-Event Log、Surface、Messages.md
---

---
src: ./pages/24-第一轮对话： 原始日志.md
---

---
src: ./pages/25-固定注入、用户提问、系统自动注入.md
---

---
src: ./pages/26-第一轮返回一段思考文本和3个工具调用.md
---

---
src: ./pages/27-接下来是21个步骤，35次工具调用…….md
---

---
src: ./pages/28-第一轮对话： Surface生成.md
---

---
src: ./pages/29-决定调用skill、web_search、pwsh三个工具后.md
---

---
src: ./pages/30-如果不发生压缩／事实重建的话.md
---

---
src: ./pages/31-压缩前的 Surface 和压缩后的 Surface.md
---

---
src: ./pages/32-关键概念： surfaceOp／sourceEventSeqs.md
---

---
src: ./pages/33-实际执行： push 和 splice.md
---

---
src: ./pages/34-sourceEventSeqs.md
---

---
src: ./pages/35-一次DSH中，实际的对话压缩过程.md
---

---
src: ./pages/36-DSH重启后，可以根据原始日志，重建出surface.md
---

---
src: ./pages/37-对话压缩的实际执行过程.md
---

---
src: ./pages/38-日志系统总结.md
---

---
src: ./pages/39-日志系统参考文档.md
---

---
src: ./pages/40-工具： 连接现实世界.md
---

---
src: ./pages/41-第一个问题：什么是工具.md
---

---
src: ./pages/42-进阶：调用SubAgent在主进程视角下也是工具.md
---

---
src: ./pages/43-所以，一切皆tool call.md
---

---
src: ./pages/44-第二个问题：大模型怎样调用工具.md
---

---
src: ./pages/45-第三个问题：都有哪些工具可调用.md
---

---
src: ./pages/46-DeepSeek Harness 工具列表：注册在ctx.tools下.md
---

---
src: ./pages/47-扩展问题：工具太多怎么办.md
---

---
src: ./pages/48-工具搜索工具的原理.md
---

---
src: ./pages/49-插件体系.md
---

---
src: ./pages/50-Agent Loop： 从完美模型到屎山代码.md
---

---
src: ./pages/51-Codex： Agent Loop模型.md
---

---
src: ./pages/52-Claude Code： Agent Loop模型.md
---

---
src: ./pages/53-事实也的确如此，毕竟一个Agent系统至少包含以下模块.md
---

---
src: ./pages/54-所以我们的实现代码.md
---

---
src: ./pages/55-那么问题来了.md
---

---
src: ./pages/56-Cordis 基本信息.md
---

---
src: ./pages/57-在这个基座下，DeepSeek所有功能都可以通过插件实现.md
---

---
src: ./pages/58-Cordis 插件体系.md
---

---
src: ./pages/59-L3／L4： 下次再聊.md
---

---
src: ./pages/60-参考资料： 博客推荐.md
---

---
src: ./pages/61-参考资料： Agent知识框架.md
---

---
src: ./pages/62-参考资料： AI Infra.md
---
