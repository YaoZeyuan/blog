export default {
  // Slidev 按需加载页面布局，提前发现 Markdown 依赖可避免首次打开时重新打包。
  optimizeDeps: { include: ['markdown-it'] },
}
