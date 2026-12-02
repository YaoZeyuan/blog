# 欢迎来到 647 宇宙的源码世界

使用最新版 pnpm 安装依赖。

```bash
pnpm install --frozen-lockfile
pnpm --dir ppt-share install --frozen-lockfile
pnpm preview
```

本地博客地址为 `http://localhost:4001/`，演示目录为 `/ppt-share/`。

### 添加 Slidev 演示

在 `ppt-share/slides/<slug>/` 下添加 `slides.md`。目录名使用小写英文、数字和连字符，例如 `how-to-win-poke-in-a-stock`。组件、布局和本地资源可以随演示放在同一目录。目录页自动读取 `slides.md` 开头 YAML 中的 `title`，演示地址为 `/ppt-share/<slug>/`。同一段 YAML 中设置 `routerMode: hash`，这样翻页后的链接也可以直接打开。

```bash
pnpm --dir ppt-share dev slides/how-to-win-poke-in-a-stock/slides.md
pnpm build
```

第一条命令用于实时预览某套演示。第二条命令将博客和全部演示生成到 `public/`。如果博客预览已启动，修改演示后重启 `pnpm preview` 即可查看更新。

Vercel 使用 `pnpm@latest` 安装博客和演示依赖，再运行 `pnpm run build` 发布 `public/`。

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