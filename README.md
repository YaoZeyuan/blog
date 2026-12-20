# 欢迎来到 647 宇宙的源码世界

使用最新版 pnpm 安装依赖。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

在博客根目录运行 `pnpm dev`，访问 `http://localhost:4001/`。开发模式跳过 PPT 构建。若 `public/ppt-share/` 中有上次构建的文件，仍可能看到旧版。

首次预览 PPT 或构建完整站点前，运行 `pnpm --dir ppt-share install --frozen-lockfile`。需要在本地查看完整的 `/ppt-share/` 目录时，先停止 `pnpm dev`，再运行 `pnpm preview`，两者都使用 4001 端口。

### 添加 Slidev PPT

在 `ppt-share/slides/<slug>/` 下添加 `slides.md`。目录名使用小写英文、数字和连字符，例如 `how-to-win-poke-in-a-stock`。组件、布局和本地资源可以随 PPT 放在同一目录。

PPT 默认加载 [共享顶部导航](ppt-share/addons/blog-navigation/global-top.vue)。圆点对应可跳转的页面，显示当前放映进度。通过 `hideInToc: true` 可以从导航中隐藏单页。

每次构建都会扫描这些目录并生成独立的 HTML 目录页。卡片使用 `slides.md` 开头 YAML 中的 `title` 和 `background`，也可以填写 `description` 和 `date`（如 `'2025-03-27'`）。本地封面图可放在该 PPT 的 `public/` 下，例如 `public/cover.jpg` 对应 `background: /cover.jpg`。默认按发布日期从新到旧排列，可在下方的排序配置中指定优先展示的分享。浏览目录时，可见卡片按需加载真实的 Slidev 第一页。每份 PPT 的播放地址为 `/ppt-share/<slug>/`，在 YAML 中设置 `routerMode: hash` 后，翻页链接也可以直接打开。

构建会按 PPT 校验 MD5。源码、组件、静态资源、构建依赖或播放路径发生变化时，重新构建受影响的 PPT。命中缓存时直接发布上次生成的 HTML、JS、CSS 和图片。缓存位于博客根目录的 `node_modules/.cache/ppt-share/`，清空缓存后会自动重新构建。

```bash
pnpm --dir ppt-share dev slides/how-to-win-poke-in-a-stock/slides.md
pnpm build
```

第一条命令用于实时预览某份 PPT。第二条命令将博客、PPT 和目录页生成到 `public/`。修改 PPT 后，重启 `pnpm preview` 可查看更新后的完整目录。

### 调整分享顺序

编辑 [ppt-share/order.json](ppt-share/order.json)，将要置顶的分享按展示顺序填入 `pinned`。每一项填写 `ppt-share/slides/` 下的文件夹名。Slidev 和 Vue 网页共用这个顺序。

```json
{
  "pinned": [
    "what-is-loss-and-why-dpo-useful",
    "gemini-neon-4-agents"
  ]
}
```

这个例子将《大模型怎样学会回答问题？》放在第一位，Gemini 图解放在第二位。其他分享按 `date` 从新到旧排列，日期相同的按文件夹名升序排列，未填日期的放在最后。重复的名字只认第一次，已不存在的文件夹会跳过。将数组改回 `[]` 可取消全部置顶。

在博客根目录运行 `pnpm run build` 更新目录，或重启 `pnpm preview` 查看效果。只改顺序时，已有的 PPT 构建缓存仍可复用。

Vercel 使用 `pnpm@latest` 安装博客和 PPT 依赖，再运行 `pnpm run build` 发布 `public/`。

已添加 github action, push 到 master 后自动部署

- 博客地址 => [https://www.yaozeyuan.online](https://www.yaozeyuan.online)
- 源站地址 => [https://github-blog.yaozeyuan.online/](https://github-blog.yaozeyuan.online/)

commit 信息规范 =>

| 关键字 | 功能          |
| ------ | ------------- |
| feat   | 添加新功能    |
| format | 调整代码格式  |
| fix    | 修复错误      |
| doc    | 修订文档/注释 |

图床: 统一使用新浪微博图床. 利用cloudflare worker 在url前添加 https://mirror-4-web.bookflaneur.cn/ 的方式实现反代

示例: 
| 原地址                                                             | 替换后地址                                                                                             |
| :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| https://tva1.sinaimg.cn/large/007Yq4pTly1heliju5wupj31ap0ay45n.jpg | https://mirror-4-web.bookflaneur.cn/https://tva1.sinaimg.cn/large/007Yq4pTly1heliju5wupj31ap0ay45n.jpg |