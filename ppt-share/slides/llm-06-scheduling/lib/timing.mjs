// Units: ms since the client submitted the model request. Timings are illustrative.
export const overhead = { before: 10, after: 10 }
export const interval = 25
export const retrieval = 80
export const arrivalF = 120
export const words = ['法国', '首都', '是', '巴黎', '。', '材料', '中', '的', '首都', '一栏', '列出', '了', '这座', '城市', '的', '名称', '。']
export const ms = v => v.toLocaleString('en-US')
export const pct = (t, end, start = 0) => ((t - start) * 100 / (end - start)) + '%'

export function request(id, { input = 128, count = 5, queue = 10, prefill = 70,
                              gaps = Array(count - 1).fill(interval) } = {}) {
  const ttft = overhead.before + queue + prefill + overhead.after
  const tokens = [ttft]
  for (const gap of gaps) tokens.push(tokens.at(-1) + gap)
  const end = tokens.at(-1)
  const span = end - ttft
  const mean = gaps.length ? span / gaps.length : null
  const longest = gaps.length ? Math.max(...gaps) : null
  const segments = [
    ['other', overhead.before], ['wait', queue], ['prompt', prefill],
    ['other', overhead.after], ['stream', span],
  ]
  return { id, input, queue, prefill, ttft, tokens, count: tokens.length, end, span,
           mean, longest, gaps, segments }
}
export const A = request('A')
export const B = request('B', { input:4096, prefill:370 })
export const C = request('C', { count:17 })
export const D = request('D', { queue:310 })
export const E = request('E', { gaps:[10,10,70,10] })
export const incident = [B,C,D]
export const baseline = [A,...incident]
export const budget = Math.max(...baseline.map(r=>r.end))
export const answer = (r, time) => words.slice(0, r.tokens.filter(t=>t<=time).length).join('')
