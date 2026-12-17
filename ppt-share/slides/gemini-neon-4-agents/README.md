# 使用 Gemini Neon 4 构建可靠的 AI 智能体

[英文原文](https://docs.google.com/document/d/1hf0lKt1NqZoJ8pdXcOgArjJULEgaFw5a)　[中文译文](./GEMINI-zh-cn.md)　[网页](./index.html)

图解采用 Vue 单页长文。可直接双击这里的 `index.html` 离线阅读。退款、循环和发布检查均为本地模拟。

## 维护

在博客根目录运行以下命令。

- `pnpm --dir ppt-share exec vite slides/gemini-neon-4-agents` 开发预览。Vite 从 `dev.html` 加载 Vue 源码。
- `node ppt-share/slides/gemini-neon-4-agents/build.mjs` 将最新页面、样式和脚本打包到本目录的单个 `index.html`。请勿手动编辑此文件。
- `node --test ppt-share/slides/gemini-neon-4-agents/tests/guide.test.mjs` 核对译文、架构建议与单文件包。
- `pnpm run build` 构建博客。Hexo 会在临时目录重新编译源文件，把最新成品写入 `public/ppt-share/gemini-neon-4-agents/index.html`，并生成 `/ppt-share/` 的常规 PPT 卡片。推送到 master 会触发仓库的发布工作流。

在 `page.json` 修改目录卡片和英文原文链接，在 `dev.html` 调整页面标题。在 `lib/lessons.js` 编辑章节和对应的原文编号。交互图解在 `components/` 内。中文阅读、搜索和自查清单均由同一份 `GEMINI-zh-cn.md` 生成。
