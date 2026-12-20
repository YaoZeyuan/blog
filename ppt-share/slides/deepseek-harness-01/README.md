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

## 调整页面

- [01-封面.md](./pages/01-封面.md) 的 `heading` 控制封面大标题，`series` 同时用于后续页面的页眉。浏览器标题和博客列表标题取自 [slides.md](./slides.md) 开头的 `title`。
- 各内页的 `title` 是页标题，`section` 是章节，`view` 选择演示组件。`clicks` 是从初始状态到最后一步的点击次数，五个状态对应 `clicks: 4`。
- [slides.md](./slides.md) 中的 `src` 顺序决定放映顺序。添加页面时可以复制一份同类页面，再在入口文件相应位置添加一组 `src`，无需改动其他页的文件名。
- 图片编号对应 `public/figures/<编号>.png`。轨迹回放和 Surface 演示使用 [trace.json](./lib/trace.json) 的事件数据，第 47 页和第 49 页共用 [toolCatalog.ts](./lib/toolCatalog.ts) 的工具记录。
- 需要改交互或排版时，从 [layouts/talk.vue](./layouts/talk.vue) 和 [DshTalk.vue](./components/DshTalk.vue) 查找对应的 Vue 组件。

## 本地预览

在 `ppt-share` 目录运行以下命令，打开 [第 2 页](http://localhost:3030/#/2)。

```sh
pnpm dev slides/deepseek-harness-01/slides.md --port 3030
```
