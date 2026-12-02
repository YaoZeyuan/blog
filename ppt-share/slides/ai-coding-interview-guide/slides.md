---
theme: default
title: AI Coding 面试官指南
description: 从面试官视角，优化我们的 AI Coding 过程
author: 姚泽源
class: cover
layout: default
aspectRatio: 16/9
canvasWidth: 980
colorSchema: light
routerMode: hash
transition: none
download: false
drawings:
  persist: false
fonts:
  sans: Microsoft YaHei
  mono: Consolas
  webfonts: false
---

# AI Coding<br>面试（官）指南

<div class="cover-answer">从面试官视角，优化我们的 AI Coding 过程</div><div class="cover-meta">研发实践分享 · 姚泽源</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>01</span></div>

<!--
原稿开篇：AI Coding 又称许愿式编程。我们知道自己和技术大牛有差异，但不知道差在哪里。这次分享通过面试官视角反向思考。
-->

---

# 为什么从面试官视角看 AI Coding？

<div class="statement">我们知道自己和技术大牛之间差异巨大，<br>但不知道<strong>差在哪里</strong>。</div>
<div class="two-cols"><div><h2>工程师的基本功</h2><p>需求拆解、方案设计</p><p>边界场景与工程化考量</p></div><div><h2>与 AI 协作的能力</h2><p>引导 AI、主动验证输出</p><p>合理分配人机分工，提高效率</p></div></div>
<div class="note">借助面试官视角，量化我们的能力</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>02</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# AI Coding 的五个考察环节

<div class="row"><b>观察编码过程</b><p>记录后续值得追问的要点</p></div><div class="row"><b>讲解需求架构</b><p>考察拆解与取舍能力</p></div><div class="row"><b>追问过程决策</b><p>考察基础素养</p></div><div class="row"><b>检验实现细节</b><p>如何证明代码符合预期</p></div><div class="row"><b>深度话题讨论</b><p>上线之后怎么办</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>03</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 题目示例：[红杉中国笔试原题](https://github.com/hongshancapital/interview-assignments/tree/master/backend)

<div class="two-cols"><div><h2>TypeScript 实现短域名服务</h2><p><strong>存储接口</strong><br>接受长域名信息，返回短域名信息</p><p><strong>读取接口</strong><br>接受短域名信息，返回长域名信息</p><p>短域名长度最多 <strong>8 个字符</strong><br>不含域名</p></div><div><img class="source-shot" src="/images/assignment-prs.jpg"><p class="note">完成后可与<a href="https://github.com/hongshancapital/interview-assignments/pulls?q=fullstack">人类PR</a> 对照，观察代码的差异及取舍原因</p></div></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>04</span></div>

<!--
原题链接：https://github.com/hongshancapital/interview-assignments/tree/master/backend
-->

---
class: closing
---

# Part 1｜观察编码过程

<div class="closing-line">记录亮点、疑点、行为细节与思考习惯，<br>为后续追问留下线索。</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>05</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 编码过程中，重点观察什么？

<div class="row"><b>收到问题后</b><p>是直接甩给AI，还是先分析梳理、产出需求文档？</p></div><div class="row"><b>开发过程中</b><p>是主动追问业务与异常场景？还是闷头开发<br>是否会与面试官拆解问题、介绍思路、持续交流？</p></div><div class="row"><b>AI 宣布完成</b><p>直接提交，还是审阅后进行二次修改？</p></div><p class="note">例如：短网址服务的业务场景、访问量、数据储存、失败后的处理逻辑是否进行了提前准备</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>06</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 如果候选人直接召唤 AI 

<div class="two-cols"><blockquote class="prompt-excerpt"><p>这个需求是否清晰，在启动开发前，我需要明确哪些内容？比如需求背景、实际业务场景、预计数据总量、峰值 QPS、响应时长约束等，以及具体原因。</p><p>这是一道 AI Coding 面试题，我需要注意哪些事项，为什么？</p></blockquote><div><h2>让 AI 分析待确认事项</h2><p>需求是否清晰？开发前需要明确哪些内容，为什么？</p><p>作为 AI Coding 面试题，需要注意什么，为什么？</p><p><strong>“请在文档后增加，我会统一评审。”</strong></p></div></div><div class="statement compact">能否💯满分?</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>07</span></div>

<!--
原稿的思考：AI 可以辅助分析，但使用者仍需要具备识别遗漏、追问和判断的能力。
-->

---

# 先看 AI 给出的评审结果

<img class="ai-review-full" src="/images/ai-review.jpg" alt="AI 需求评审截图">
<div class="note">评审结论 → 开发前需要确认 → 待确认事项 → AI Coding 面试注意事项</div>
<div class="foot"><span>AI Coding 面试（官）指南</span><span>08</span></div>

<!--
先展示 AI 原始评审结果，再翻到下一页讨论作者补充的业务、安全与成本问题。
-->

---

# 实际: AI 回复虽然全面，但还有遗漏

<div class="two-cols"><div><h2>AI 已列出的确认项</h2><p>输入对象与业务场景 · API 契约</p><p>重复提交、冲突与生命周期</p><p>存储、交付环境、容量与性能</p><p>服务暴露范围与滥用边界</p></div><div><h2>然而漏掉了</h2><p><strong>业务：</strong>URL长度溢出</p><p><strong>安全：</strong>短码枚举风险/query信息过滤</p><p><strong>成本：</strong>投入精力、代码复杂度是否匹配业务规模</p></div></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>09</span></div>

<!--
对应原稿“如果候选人召唤 AI 该怎么办”。长表格在投屏中概括为六类；完整表格与 @todo 待确认事项保留在原稿中。
-->

---
class: closing
---

# Part 2｜讲解需求架构

<div class="closing-line">从提交一个 URL 到用短码查询，<br>这中间发生了什么？</div><p>考察需求的拆解与取舍</p><p>期望: 不多不少，正正好好</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>10</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 两个接口，三个核心动作

<div class="row"><b>确认 URL</b><p>校验输入，确定实际保存的目标地址</p></div><div class="row"><b>分配短码</b><p>已有记录复用；没有记录则分配随机短码</p></div><div class="row"><b>通过短码找回</b><p>找到则返回 URL；没有记录返回 404</p></div><div class="statement compact">关键点：如何判断是否为<strong>同一个 URL</strong>？</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>11</span></div>

<!--
原稿考察目标：核心功能的拆解是否完善，执行细节、边界条件、异常处理是否考虑到位；代码复杂度与业务场景相匹配。
-->

---

# 案例中的 URL 处理与存储方案

<div class="url-example">https://example.com/docs?id=42<span>#intro</span></div><p>校验 URL → 移除片段 → 计算 hash → 查重或分配短码</p><div class="two-cols"><div><h2>示例项目：单进程内存</h2><p><code>URL → hash</code></p><p><code>URL + hash → 短码</code></p><p><code>短码 → URL</code></p></div><div><h2>数据库方案</h2><p>单表保存 URL、hash、短码</p><p>为 hash 和短码列建立索引</p></div></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>12</span></div>

<!--
对应原稿 Part 2 的案例描述。这里展示稿件中的方案，不核对当前代码实现。移除片段按该案例的约定讲解。
-->

---
class: closing
---

# Part 3｜追问过程决策

<div class="closing-line">基于行为提问<br>考察 AI Coding 基础素养</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>13</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 示例: 可以继续追问的问题

<div class="row"><b>模型思考深度</b><p>为什么选择中等，而不是轻度或最高？<br><small>投入程度影响运行资源，但<a href="https://academy.claude.com/tutorials/choosing-the-right-effort-level-in-claude-code">不会增加模型知识储备</a></small></p></div><div class="row"><b>检索最佳实践</b><p>为什么先检索最佳实践、还要将prd记录到参考文档中<br><small>在简单面试场景下，这样做是否过于复杂？</small></p></div><div class="row"><b>如果没有 AI</b><p>你会怎么做，如何安排需求实现过程？</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>14</span></div>

<!--
原稿引述 Claude Code 的努力程度说明，用来区分模型能力与投入程度。来源链接见原稿。
-->

---

# 为什么创建 plan 文件夹？
我看到你在开始前，先创建plan文件夹，用文件和ai对话，这是为什么

<div class="two-cols screenshot-cols"><div><img class="source-shot" src="/images/requirements-review.jpg"></div><div><h2>保障代码质量，留下原始记录</h2><p>需求文档约 <strong>12000 字</strong></p><p>每千字一个评论点，每轮就是 <strong>12 个问题</strong></p><p>通过 Markdown 与 <code>@todo</code>，集中补充背景、标记疑问与回复。</p></div></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>15</span></div>

<!--
原稿回答第一层：长文档里集中批注更方便逐项评审，避免多处问题散落在聊天中。
-->

---

# 留下代码，也留下决策背景

<div class="statement">人的权衡点，是有价值的<strong>隐性知识</strong>。</div><div class="row"><b>只留下代码</b><p>后人缺少背景，很难理解为什么这样设计。</p></div><div class="row"><b>讨论纳入版本库</b><p>保留需求背景与取舍，后续可整理为项目文档。</p></div><div class="row"><b>降低交接成本</b><p>方便维护者找到决策依据</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>16</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 写文档很费时间，值得吗？

<div class="statement compact">需求边界、架构选择、设计取舍，<br>仍然需要人介入，且直接影响交付。</div><div class="row"><b>想清楚边界</b><p>通过编写和评审文档，明确需求。</p></div><div class="row"><b>按阶段拆解</b><p>让实现顺序有依据，减少走回头路。</p></div><div class="row"><b>共享上下文</b><p>后续实现、更换电脑或 Agent，都可复用记录。</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>17</span></div>

<!--
原稿观点：与 AI 交流属于开发中的必要摩擦。目标是替代低价值工作，需求判断和设计取舍本身就是工程工作。从整体看，这些投入可以降低成本。
-->

---
class: closing
---

# Part 4｜检验实现细节

<div class="closing-line">hash 会冲突，<br>你怎么证明返回的是正确短码？</div><p>深挖技术要点，试探知识边界。</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>18</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# Recall: 原实现的 URL 处理与存储方案
Q: 数据库模式下按hash对比，若两个url的hash结果一样，不引入url无法解决冲突，加入url无法节约性能，如何处理? 

<div class="url-example">https://example.com/docs?id=42<span>#intro</span></div><p>校验 URL → 移除片段 → 计算 hash → 查重或分配短码</p><div class="two-cols"><div><h2>示例项目：单进程内存</h2><p><code>URL → hash</code></p><p><code>URL + hash → 短码</code></p><p><code>短码 → URL</code></p></div><div><h2>数据库方案</h2><p>单表保存 URL、hash、短码</p><p>为 hash 和短码列建立索引</p></div></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>12</span></div>

<!--
对应原稿 Part 2 的案例描述。这里展示稿件中的方案，不核对当前代码实现。移除片段按该案例的约定讲解。
-->


---

# 查询用到 URL，不等于索引包含 URL

<p><code>WHERE hash = $1 LIMIT 1</code>：碰撞时可能返回另一条 URL 的短码。</p>

| 字段       | 存储与索引                 |
| ---------- | -------------------------- |
| hash       | 普通索引，允许对应多条记录 |
| short_code | 唯一索引                   |
| url        | 保存原文，用于精确比较     |

```sql
SELECT short_code
FROM short_links
WHERE hash = $1 AND url = $2;
```
<p class="note">hash 索引筛选候选，再用 URL 原文确认相等。</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>19</span></div>

<!--
原稿核心论点与 SQL 原样保留。原文“只有碰撞才比较 URL”的技术表述不用于投屏：该查询会对候选行检查 URL 条件。其余内容按稿件讲解。
-->

---

# 怎么证明它真的能处理碰撞？

<p>mock hash 函数，让不同 URL 总是得到同一个 hash。</p>

| 提交顺序 | 输入 | 预期结果        |
| -------- | ---- | --------------- |
| 第一次   | A    | 得到短码 m1     |
| 第二次   | B    | 得到不同短码 m2 |
| 第三次   | A    | 复用 m1         |

<div class="statement compact">最后用两个短码反查，确认分别得到 <strong>A 和 B</strong>。</div><p class="note">发现“只按 hash 取第一条”或“误把 hash 建成唯一索引”的问题。</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>20</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 再追问：两个请求同时提交 A 呢？

<div class="statement compact">两个请求可能都查到 0 行，<br>然后各自创建一条记录。</div><div class="row"><b>控制写入并发</b><p>让相关写入互斥，避免查重与插入之间的竞态。</p></div><div class="row"><b>拿到锁后</b><p>重新查重，再决定是否插入。</p></div><div class="row"><b>验证边界</b><p>原稿当前为内存版本，数据库测试待落地后验证。</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>21</span></div>

<!--
对应原稿 Part 4 末段。事务本身不自动使两个请求互斥，口头讲解需保留“拿到锁后重新查重”这个关键条件。
-->

---
class: closing
---

# Part 5｜深度话题讨论

<div class="closing-line">代码发布后，用户反馈报错，<br>你准备怎么排查？</div><p>从实现延伸到线上，观察工程素养。</p>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>22</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 先获得背景，再检查监控与日志

<div class="row"><b>用户是谁</b><p>用户名、UID</p></div><div class="row"><b>做了什么</b><p>创建链接，还是查询短码？</p></div><div class="row"><b>什么时候</b><p>大概发生的时间点</p></div><div class="statement compact">客诉：张三，UID <strong>112233</strong>，<br>2026-11-19 上午创建链接失败。</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>23</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---

# 沿着请求链路排查失败

<p>日志记录：<strong>请求参数、响应状态码、响应内容、耗时</strong>。</p><div class="row"><b>定位请求</b><p>在时间范围内找失败、超时；通过网关 UID 缩小范围。</p></div><div class="row"><b>确认过程</b><p>请求是否进入服务？处理是否正确？响应是否正常？</p></div><div class="row"><b>区分原因</b><p>业务异常：输入是否符合要求。<br>环境故障：网络转发、服务重启等。</p></div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>24</span></div>

<!--
按原稿的业务异常与环境故障两条排查路径展开。输入不是标准 URL 是业务异常示例，网络转发和单实例重启是环境故障示例。
-->

---

# 排障暴露出的下一步改进

<div class="two-cols"><div><h2>当前不足</h2><p>日志没有 trace_id 与 UID</p><p>仅凭用户名和大致时间，定位成本较高</p></div><div><h2>补充关联信息</h2><p>将 trace_id、UID 加入日志元信息</p><p>错误信息展示可供客服反馈的 trace_id</p></div></div><div class="statement">下次客服拿到 <strong>trace_id</strong>，<br>就可以直接定位对应请求。</div>

<div class="foot"><span>AI Coding 面试（官）指南</span><span>25</span></div>

<!--
按原稿本节内容讲解，投屏仅保留要点。
-->

---
class: closing trainer-ending
---

<div class="trainer-copy">

# 软件工程还在，面试考核更难

<div class="closing-line">大模型像一根魔杖，<br>驾驭它仍需要提升自身水平。</div><p>我们需要透过 Vibe Coding 的迷雾，看到真实能力所在</p><div class="cover-answer">加油吧，训练师！</div>

</div>
<img class="trainer-image" src="/images/trainer.jpg" alt="宝可梦大集结：一起当一名宝可梦训练师">

<div class="foot"><span>AI Coding 面试（官）指南</span><span>26</span></div>

<!--
原稿总结：大模型类似哈利波特中的魔杖，需要正确的 prompt 唤醒。虽然表面上人人都能通过许愿做出一个淘宝，模型赋能仍有边界。软件工程仍在，我们仍需要提升自身素养。
-->
