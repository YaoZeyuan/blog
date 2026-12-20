# DeepSeek Harness 解析 1️⃣

每页一个 Markdown 文件，按页码在 [pages](./pages/) 下找。直接改文件顶部的 YAML，末尾的 `<!-- ... -->` 单独存放讲者逐字稿。修改屏幕上的文字不会改动讲稿。

## 改第 2 页的蓝字和说明

打开 [02-五层视角.md](./pages/02-五层视角.md)，找到 `levels` 中的对应层级。

```yaml
- level: L0
  label: 表面现象
  highlight: 发出消息-模型处理-收到回复
  explanation: 也是我们的日常体验
```

`label` 显示在左侧，右侧上方的蓝字取自 `highlight`，下方白字取自 `explanation`。多行内容可以沿用 L1 的 `|-` 和缩进。含英文冒号加空格的短句建议用引号包住。

## 行内 Markdown

标题、说明、图注、列表、图中的文字和交互步骤默认支持 **加粗**、*斜体* 和链接。例如 [第 4 页的分步正文](<./pages/04-L4 底层原理.md>)。

```yaml
label: "[国内](https://example.com/)"
text: "Agent 工程是一个诞生只有 **3年** 的概念。"
```

以 `[` 或 `*` 开头的值要给整段加引号，避免 YAML 把它当成数组或别名。长段落可以用 `|-`。普通链接在新标签页打开。按钮和已有链接中的文字可以加粗，点击时沿用原有动作。

代码、原始日志和提示词保留字面内容。图片替代文字和无障碍标签只读出文字。讲者备注仍由 Slidev 处理。

新增展示组件时，在模板中用 `<SlideText :text="item.label" />` 展示文案。父元素是按钮或链接时加上 `label-only`。组件和 `plainText` 都从 [paragraphMarkdown.js](./lib/paragraphMarkdown.js) 导入。

## 调整页面

- [01-封面.md](./pages/01-封面.md) 的 `heading` 控制封面大标题，`series` 同时用于后续页面的页眉。浏览器标题和博客列表标题取自 [slides.md](./slides.md) 开头的 `title`。
- 各内页的 `title` 是页标题，`section` 是章节，`view` 选择演示组件。`clicks` 是从初始状态到最后一步的点击次数，五个状态对应 `clicks: 4`。
- [slides.md](./slides.md) 中的 `src` 顺序决定放映顺序。添加页面时可以复制一份同类页面，再在入口文件相应位置添加一组 `src`，文件名采用「放映页码-页面标题.md」。标题以每页 YAML 中的 `title` 为准。文件名里的 Windows 禁用符号与 Slidev 引用中的 `#` 用全角字符代替。
- 图片编号对应 `public/figures/<编号>.png`。轨迹回放和 Surface 演示使用 [trace.json](./lib/trace.json) 的事件数据，第 46 页和第 48 页共用 [toolCatalog.ts](./lib/toolCatalog.ts) 的工具记录。
- 需要改交互或排版时，从 [layouts/talk.vue](./layouts/talk.vue) 和 [DshTalk.vue](./components/DshTalk.vue) 查找对应的 Vue 组件。

## 本地预览

在 `ppt-share` 目录运行以下命令，打开 [第 2 页](http://localhost:3030/#/2)。

```sh
pnpm dev slides/deepseek-harness-01/slides.md --port 3030
```
