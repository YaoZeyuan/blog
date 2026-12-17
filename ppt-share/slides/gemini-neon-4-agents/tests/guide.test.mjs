import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { compileGuide } from '../lib/compile-guide.mjs'
import { plan, presets } from '../lib/architecture.mjs'

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')

test('译文章节、模板和清单完整，代码块里的标题不拆章', () => {
  const guide = compileGuide(read('GEMINI-zh-cn.md'))
  assert.equal(guide.chapters.length, 20)
  assert.equal(guide.sections.length, 21)
  assert.equal(guide.sections.join('').match(/<pre>/g).length, 25)
  assert.equal(guide.checks.length, 6)
  assert.equal(guide.checks.flatMap(group => group.tasks).length, 29)
  assert.match(guide.sections[14], /<pre>/)
  assert.match(guide.sections[15], /<pre>/)
})

test('最简方案不会绕过强制控制，所有组合都能得到建议', () => {
  assert.deepEqual(plan(presets[0][1]).map(item => item[0]), ['单智能体'])
  assert.deepEqual(plan(presets[1][1]).map(item => item[0]), ['图工作流', '并行与汇合'])
  for(let i=0; i<32; i++) {
    const flags = Array.from({length:5}, (_, k) => Boolean(i & (1 << k)))
    const labels = plan(flags).map(item => item[0])
    assert.ok(labels.length > 0)
    assert.equal(labels.includes('图工作流'), flags[2])
    assert.equal(labels.includes('并行与汇合'), flags[3])
    assert.equal(labels.includes('有界循环'), flags[4])
  }
})

test('单文件版内联脚本和样式，保留原文出处', () => {
  const html = read('index.html')
  const meta = JSON.parse(read('page.json'))
  assert.ok(html.includes('<title>' + meta.title + '</title>'))
  assert.ok(html.includes(meta.sourceUrl))
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet/)
  assert.match(html, /<style>[\s\S]+<\/style>/)
  const script = html.match(/<script>([\s\S]+)<\/script>/)
  assert.ok(script)
  new Script(script[1])
})
