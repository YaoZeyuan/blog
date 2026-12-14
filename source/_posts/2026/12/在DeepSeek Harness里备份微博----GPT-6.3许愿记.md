---
title: 在DeepSeek Harness里备份微博----GPT-6.3许愿记
tags: 工作分享
date: 2026-12-14 21:00:00
# 先屏蔽，待写完后再放出来
# hidden: true
# published: false
---

> AI提效分为`节约人力`和`极致体验`两条路径，`节约人力`我们非常熟悉，那么，是否有`极致体验`的案例?
>
> 感谢GPT-6.3-Astra，两天时间搞定问题

# 功能简介

1.  粘贴微博主页地址(如`https://weibo.com/tombkeeper`)，点击`创建备份任务`，即开始启动微博备份
2.  完成后在`任务中心`，可以将文件保存在本地。支持导出为pdf、markdown、html三种格式。pdf可在**多看阅读**中浏览，markdown是纯文字，可以交给AI分析，html和网页版样式一样，可以本地查阅。

| 步骤            | 预览                                                                                                                        |
| :-------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| 操作界面        | ![执行抓取](https://mirror-4-web.bookflaneur.cn/https://tvax2.sinaimg.cn/large/006GAeg6ly1ijyyq5y97vj313u115qj8.jpg)        |
| --------------  | --------------                                                                                                              |
| 效果预览-目录页 | ![效果预览-目录页](https://mirror-4-web.bookflaneur.cn/https://tvax2.sinaimg.cn/large/006GAeg6ly1ik0pwvbpg7j31el0y0nid.jpg) |
| 效果预览-微博页 | ![效果预览-微博页](https://mirror-4-web.bookflaneur.cn/https://tvax2.sinaimg.cn/large/006GAeg6ly1ik0pwalxcbj30xb10rn97.jpg) |


# 安装与使用

分为安装包和DeepSeek Harness插件两种

安装包点击[这里](https://stablog.yaozeyuan.online/)下载，支持windows/mac系统。DSH插件更简单些

1. 下载[Deepseek Harness](https://www.deepseek.com/harness/), 
2. 在对话框中输入这段话

> 请在当前 DSH profile 安装并启用稳部落。仅使用 plugin_manager，直接执行下面的安装请求。
> {"action":"install_bundle","target":"dsh-plugin-stablog@latest","enabled":true,"registry":"https://registry.npmmirror.com"}
> 仅当返回 already-installed 时，调用一次 set_bundle，target 为 dsh-plugin-stablog，enabled 为 true。保留已有版本。
> 需要审批时等我确认。成功后只按返回值报告版本、启用状态和是否提示重启，未提供的字段可省略，然后结束。
> 其他错误只报告原始错误和下一步。不要列出所有插件、运行命令、扫描文件、检查兼容性、卸载或升级。
> 若没有 plugin_manager，告诉我在「插件 → 添加插件」中输入 dsh-plugin-stablog@latest，然后结束。

然后你会看到

![稳部落-Harness配图](https://mirror-4-web.bookflaneur.cn/https://tvax1.sinaimg.cn/large/006GAeg6ly1ik0pzqutmqj31hb0y84f0.jpg)

按界面操作提示即可

----

# 开发(许愿)感悟

> 我做了什么

## 背景

稳部落其实是一个2019年就有的Electron项目，调用m.weibo.cn的接口展示数据，但存在这么几个问题

- 速度慢：m.weibo.cn 接口每次只返回10条数据，且有严格的访问频率限制: 需要限制30s请求一次才能避免被封。而微博又是一个从09年就有的项目，普通人轻轻松松五千条微博----**备份一次起码4小时，用户体验差**
- 分发难：项目本身只是一个30mb的node小项目，但为了能运行，被迫套上Electron的壳用来展示前端界面，体积奔着100mb去了，而且还要安装
- 体积大: 为了保证可用性，微博以pdf的格式导出。但为了展示效果，用的是Electron渲染成图片再嵌入pdf的方式进行----这个产物体积就太大了

## 前期准备

我在今年8月时，尝试过借助codex对项目进行[重构](https://github.com/YaoZeyuan/stablog/tree/yaozeyuan/improve/by-codex)，切换到微博的新api，但**代码中有绵密的bug**且测不过来，所以一直搁置

两周前发现DeepSeek Harness本身就是Electron运行环境，而且自称是`未来的操作系统`----于是指派GPT-6.2-Sol移除Electron框架，实现了第一版运行在DSH上的代码，以验证操作系统的成色(**但还是有明显bug**)

## 对GPT-6.3的许愿过程

AI Coding 核心难点是如何准确清晰的许愿，这里举三个例子

#### 补全日志: 为AI的自我迭代提供基建

就编程开发而言，只要AI能够观察到错误发生过程，就能完成逻辑修复。所以问题只在于如何让AI看到错误，所以我优先进行了日志相关的许愿

> - 方便查阅: 使用jsonl记录日志(python项目用structlog, node用pino)
> - 链路覆盖: 梳理项目中存在的执行链路，按对业务功能影响的重要度，区分P0~P4不同等级，并界定出P0/P1的核心链路，并更新到文档站中
> - 链路区分: 对于进入系统的每条链路，通过trace_id进行区分
> - 记录性能: 借助trace_id，记录执行到这一步时，总耗时(total_during_ms)和相较上一步的耗时(step_during_ms)
> - 日志覆盖: 对于关键链路中的关键操作，请记录日志
> - 出入覆盖: 对于进入系统的请求，记录入口提交参数；对于离开系统访问外部的请求(http接口调用, sql查询)，记录请求参数，接口响应值
> - 识别异常: 对于非预期日志，使用warn/error/fatal等级进行记录。生产项目中，出现warn及以上等级日志即需要触发报警，进行排查。因此为保证报警有效率，每个warn及以上日志都要附上理由，通过message字段进行记录
> - **异常排查**: 出现异常日志后，请在运行界面上为我提供一段prompt和一个按钮，让我只要点击按钮就能复制文本粘贴到DeepSeek Harness的对话里，而对话可以依靠这段文本，完成完整的排障流程，告知我原因并且给出修复建议

其中最后一部分`异常排查`可以反复迭代改进----可以想象，未来所有AI Coding项目都会配上这么一套流程。实际效果如下

![自动化排障](https://mirror-4-web.bookflaneur.cn/https://tvax1.sinaimg.cn/large/006GAeg6ly1ik0r2kpdi9j31520vnnok.jpg)

#### 讲清需求: 由AI设计方案，进行评审

迁移新API最难的是如何查找可用接口: 接口地址、参数、响应值适配**过去**都需要人来进行，成本很高，这也是26年8月借助codex的尝试最终搁浅的原因

但6.3推出后，只要明确说出要求，就可以让 AI 进行自主排查:

- 由 AI 寻找可用的新接口
  
> 请使用compute use功能，用浏览器打开`https://weibo.com/tombkeeper`, 用F12查看调用了哪些api获取的微博/微博文章内容，并替换当前的m.weibo.cn的接口
> 注意: 为避免触发风控，目前每次请求要间隔30s，成本极高。所以我们的目标是尽量减少请求次数，为此可以调整参数，以让接口尽可能多的返回内容
> 
> 请寻找对应接口并在项目中进行替换

- 由 AI 复刻前端样式

> 还有一个问题，目前渲染支持markdown样式了吗
>
> 如果不支持，请参照微博的样式，加上对markdown博文的支持，样式上以微博桌面版为准。对于前端样式，可直接用开发者工具，将微博的markdown相关css下载下来，这样复用起来会方便
> [https://weibo.com/1727858283/Rv7E4imXo?pagetype=homefeed](https://weibo.com/1727858283/Rv7E4imXo?pagetype=homefeed)


### 人工对齐: 反复执行-排查

对于可整理为SOP的过程，描述之后由AI进行是最方便的。但对AI产物的审阅、测试，确保界面实现和预期一致，这是目前项目最大的成本(注意力)消耗点。

建议如下:

-  参考工作中的实际开发流程。设定好版本目标，达到目标后即定稿发布，避免无休止迭代-不满意-迭代循环
-  如果和美观相关，不要使用Sol，而是使用Astra。6.2及以下的sol，写出的界面毫无美观可言

----


# 发布后的感慨: AI 编码为什么这么强

其实核心在于，如果**需求能够被准确量化，产出benchmark测评集，AI就能解决**

AI编码的突飞猛进来自两个概念: `Agent Loop`和`测评集`。

Agent Loop其实和人一样，AI需要通过`观察-思考-行动-反馈`的循环强化自身表现，而强化需要`做题-反馈`过程，也就是测评集

软件开发的测评集起源于2024年提出的[swe-bench](https://github.com/SWE-bench/SWE-bench/blob/main/docs/other_languages/README_CN.md)，一套检测大模型在「真实世界软件问题上表现的基准测试」。评测的思路也很简单：

1. 量变引起质变
2. 软件开发的日常工作都是小功能的添加与修复
3. 大量小功能会形成质变---也就是大版本迭代

那么，**如果大模型能够完成一个个小任务，是不是累加起来，就能拿到大结果**? 而这些小任务: 简单描述的问题以及配套的git仓库，就是`swe-bench`的内容，然后就有了[这张表](https://www.swebench.com/)

| 时间    | 模型                 | swe-bench通过率      |
| :------ | :------------------- | :------------------- |
| 2023-10 | ChatGPT              | 0.40%                |
| 2024-04 | GPT-4                | 2.28%                |
| 2024-04 | GPT-4(配套SWE-agent) | **22.40%**           |
| 2025-02 | Claude 3.7 Sonnet    | 63.20%               |
| 2025-12 | Claude 4.5 Opus      | 79.20%(**比赛结束**) |

可以看到，25年12月，Claude 4.5第一次达到79%的通过率，AI编程抵达可用状态，一年之后，软件开发行业即天翻地覆。

所以，AI提效的关键在于任务完成状态能否量化，测评集是预警，而当我们感到AI能帮忙干活还挺好用时----离最后的替代最多只剩半年时间。

好好准备Agent相关知识吧，这样等巨浪真正到来时，我们可以像艾莉亚·史塔克一样，狡黠的说上一句：「Not Today」

加油💪

<!-- 
来自[@宝玉xp](https://weibo.com/1727858283/Lgrp0r1Ea)的推荐

![宝玉xp在22年的推荐](https://mirror-4-web.bookflaneur.cn/https://tvax1.sinaimg.cn/large/006GAeg6ly1ijye6ooa1tj30rc0lc0y5.jpg) -->