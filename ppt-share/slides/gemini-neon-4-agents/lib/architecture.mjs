export const criteria = [
  '一个模型配 2～5 个工具就能可靠完成吗？',
  '职责是否稳定且彼此独立？',
  '涉及资金、必经步骤、审批或强制策略吗？',
  '有可以独立完成的查询或调研吗？',
  '需要反复改进，直到满足客观标准吗？',
]

export const presets = [
  ['查物流', [true,false,false,false,false]],
  ['申请退款', [false,false,true,true,false]],
  ['跨部门核查', [false,true,true,true,true]],
]

// Obligations apply even if a single model is sufficient for the reasoning.
export function plan([simple, specialists, required, independent, iterate]) {
  const result = []
  if (simple) result.push(['单智能体',specialists?'先验证单智能体的表现。等职责之间的干扰可测时再拆分。':'工具少、验证通过，先保留一个智能体。'])
  else if (specialists) result.push(['专职智能体','按职责分开物流与账务，交接时传递证据和待办。'])
  if (required) result.push(['图工作流','把资格检查和审批做成必经节点，由代码验证后才能写入。'])
  if (independent) result.push(['并行与汇合','独立读取可以并行。收齐必要结果再判断，比较延迟收益和额外成本。'])
  if (iterate) result.push(['有界循环','外部评测器判断目标是否达成，同时限制轮数、时间和成本。'])
  if (!result.length) result.push(['定位失败步骤','先看失败记录。如果顺序固定，用顺序工作流串起步骤。否则先修正工具或上下文，再做评测。'])
  return result
}
