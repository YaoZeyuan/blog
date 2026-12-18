// Teaching data for one fixed LoRA run, measured against a prompt-adjusted baseline.
// A column is revealed only when the corresponding evidence is available.
export const snapshots = [
  { epoch: 0, name: '原模型', loss: 1.10, facts: 96, both: 66 },
  { epoch: 1, name: '第 1 轮', loss: 0.72, facts: 96, both: 85 },
  { epoch: 2, name: '第 2 轮', loss: 0.46, facts: 97, both: 92 },
  { epoch: 4, name: '第 4 轮', loss: 0.25, facts: 93, both: 89 }
]
export function selectCandidate(rows) {
  const baseline = rows[0]
  return rows.filter(r => r.facts >= baseline.facts)
    .reduce((best,r) => r.both > best.both ? r : best, baseline)
}
export const candidate = selectCandidate(snapshots)
export const testSet = [
  { name: snapshots[0].name, facts: 95, both: 68 },
  { name: candidate.name, facts: 96, both: 90 }
]
export const voteOptions = [...snapshots.map(r => r.name), '证据不足']
export const grades = [
  { name:'巴黎', fact:true, form:true },
  { name:'法国的首都是巴黎。', fact:true, form:false },
  { name:'里昂', fact:false, form:true }
]
export const soft = [
  { name:'法国', hard:100, teacher:55 },
  { name:'巴黎', hard:0, teacher:42 },
  { name:'其他合计', hard:0, teacher:3 }
]
export const rowVector = [[1, -1, 2, 0]]
export const column = [[1], [2], [-1], [0]]
export function product(b,a) {
  return b.map(row => a[0].map((_,j) => row.reduce((sum,v,k)=>sum+v*a[k][j],0)))
}
export const shared = product(column,rowVector)
export const firstRow = shared.map((row,i) => i===0 ? row : row.map(()=>0))
// Keep the first r orthogonal directions of a 4-by-4 identity update.
export function independent(rank) {
  return Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>Number(i===j && i<rank)))
}
export const requests = [
  { id:'B', time:500, detail:'输入材料很长' },
  { id:'C', time:500, detail:'生成的回答很长' },
  { id:'D', time:500, detail:'在队列里等得久' }
]
