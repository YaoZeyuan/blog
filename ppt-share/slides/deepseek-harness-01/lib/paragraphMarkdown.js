import MarkdownIt from 'markdown-it'
import { h } from 'vue'

const md = new MarkdownIt('zero', { html: false }).enable(['link', 'emphasis'])

function tokens(value) {
  return md.parseInline(value, {})[0].children
}

// 图片替代文字、无障碍标签和字号计算只需要读者能看到的字。
export function plainText(value) {
  const text = String(value ?? '')
  if (!/[\[*_]/.test(text)) return text
  return tokens(text).map(token => token.content).join('')
}

// 直接渲染文本与行内元素，保留父组件的排版。按钮和已有链接保留自身的点击动作。
export function SlideText({ text, labelOnly }) {
  const value = String(text ?? '')
  if (!/[\[*_]/.test(value)) return value

  const root = []
  const stack = [root]
  for (const token of tokens(value)) {
    if (labelOnly && token.tag === 'a') continue
    const children = stack[stack.length - 1]
    if (token.nesting === 1) {
      const inner = []
      const attrs = token.tag === 'a' ? {
        href: token.attrGet('href'),
        title: token.attrGet('title'),
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: event => event.stopPropagation(),
      } : null
      children.push(h(token.tag, attrs, inner))
      stack.push(inner)
    } else if (token.nesting === -1) {
      stack.pop()
    } else if (token.content) {
      children.push(token.content)
    }
  }
  return root
}

SlideText.props = { text: [String, Number], labelOnly: Boolean }
