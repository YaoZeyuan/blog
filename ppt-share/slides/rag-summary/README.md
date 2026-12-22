# RAG 落地指南

这是一份原生 Slidev 讲稿。改文案直接打开 [pages](./pages/) 下对应的 Markdown 文件，调顺序只改 [slides.md](./slides.md) 中的 `src` 顺序。文件名前的数字方便查找，不参与页码计算。

## 预览与构建

在仓库根目录安装依赖后，从根目录进入本项目。

```powershell
cd project-ppt/rag-summary
pnpm dev
```

打开终端打印的地址，保存 Markdown 或 Vue 文件即可预览改动。需要指定端口时用 `pnpm dev --port 3051`。

- 在本目录执行 `pnpm build`，产物写入本项目的 `dist/`。执行 `pnpm preview` 可单独预览构建结果。
- 主站开发服务只读取已构建的页面。在本目录重新构建后刷新[主站演示页](http://localhost:5173/project-ppt/rag-summary/#/1)。
- 根目录的 `pnpm build` 会连同本项目一起构建。

## 现场演示

点击正文或按右方向键前进一步，按左方向键退回。技术对照表紧随对应知识点，翻一页即可跳过。顶部圆点可以跳到任意页。目录可以进入章节，章首页右侧可以直达知识点，章首页和总结页左下角可返回目录。

鼠标移到左下角可呼出 Slidev 工具栏。开发模式下可用演讲者视图查看带备注的页面。第 15 页支持拖动滑块查看夹角与余弦值，点击正文可切换 90°、30° 和 150°。

## 修改一页

| 要修改的内容 | 可以参考 |
| --- | --- |
| 标题、引言和列表 | [多路召回](./pages/27-多路召回.md) |
| 表格和列宽 | [切分策略](./pages/07-Chunking工程.md)，`widths` 按百分比设置 |
| 左右对照、逐次出现的段落 | [RRF](./pages/28-RRF.md) |
| 随点击变化的图示 | [余弦相似度](./pages/15-Embedding入库.md) 和 [VectorSpace.vue](./components/VectorSpace.vue) |
| 章节摘要和章内跳转 | [离线建库](./pages/05-离线建库.md) 的 `summary` 和 `links` |

日常编辑只需要标题和正文。需要分栏时加 `::right::`，结论写在 `::bottom::`，出处写在 `::source::`。

## 增删与调整顺序

1. 在 `pages/` 新增文件，例如 `附页.md`。在页头写明 `title` 和唯一的 `id`，例如 `id: extra-page`。
2. 在 [slides.md](./slides.md) 的目标位置插入一段独立的引用。

   ```md
   ---
   src: ./pages/附页.md
   ---
   ```

3. 如需从章首页直达，在该章的 `links` 中添加 `to: extra-page`，同时填写 `label` 与 `detail`。删除页面时一并移除相关链接。
4. 新章可复制现有的章首页，保留 `view: chapter` 和 `level: 1`。目录、章节编号、所属章节与页脚自动按入口顺序生成。

## 样式与动画

[guide.vue](./layouts/guide.vue) 负责封面、章节、正文和导航，[guide.css](./layouts/guide.css) 管理 1920 × 1080 画布的字体、间距和颜色。表格内容较多时可用 `density: compact` 或 `density: dense`。

普通逐步显示直接使用 Slidev 的 `<v-click>` 或 `<v-clicks>`。需要重绘的图示放在 [components](./components/)，页面通过 `:step="$clicks"` 传入当前步骤，并在页头写明 `clicks`。初始状态为第 0 步。

内容主要来自 [XMind 原稿](./参考资料/RAG落地指南：以厦门国际银行RAG初赛方案为例.xmind)，取舍见[评审记录](./对话记录/轮次1.md)。`artifacts/` 保留历史 HTML 稿供对照，开发和播放均不读取它。
