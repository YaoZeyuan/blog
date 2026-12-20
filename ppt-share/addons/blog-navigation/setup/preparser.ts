import { definePreparserSetup } from '@slidev/types'

export default definePreparserSetup(({ mode }) => {
  if (mode !== 'dev') return []

  // 只有入口文件的第一张幻灯片提供整套演示的配置。
  let firstSlide = true
  return [{
    name: 'blog-editor-default',
    async transformSlide(_content, frontmatter) {
      if (firstSlide) {
        firstSlide = false
        frontmatter.editor ??= frontmatter.config?.editor ?? false
      }
      return undefined
    },
  }]
})