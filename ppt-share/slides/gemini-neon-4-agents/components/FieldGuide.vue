<script setup>
import { computed } from 'vue'
import { chapters,sourceUrl } from '../lib/guide.js'
import { pad } from '../lib/lessons.js'

const props = defineProps({page:Number,step:Number})
defineEmits(['seek','open','jump'])
const topics = {
  10: [
    ['物流专员','查证事实','凭什么说包裹丢了？','协调者将工单交给有物流查询权限的专员。专员用运单号查到承运商的丢失记录，保留来源供后续核验。','TRK-42 → lost'],
    ['交接记录','附上证据','让接手的人能复查','工单 case-123 从物流交给账务。标明已完成的是物流核查，列清事实、证据、未决问题和下一步。转发整段聊天会让这些信息很难核对。','evidence = carrier-api:response-991'],
    ['账务专员','限定下一步','丢失记录能直接授权退款吗？','账务只接到核查资格的任务。仍需查询支付和已退金额，遵循策略，拿到用户确认。不同角色可共用同一个模型，各自只拿必要的工具和上下文。','check_refund_eligibility'],
  ],
  11: [
    ['发现','只读名称和描述','先看技能目录','用户问“包裹到哪了”，只需查物流。看到“退款处理”的适用范围后就可以跳过，无须加载退款手册。','refund-processing ／ 处理退款申请'],
    ['激活','加载操作说明','用户确定申请退款','此时加载匹配的技能文件，读取前置条件、执行步骤、验证方法和停止条件。当前订单与计划随任务传入。','refund-processing/SKILL.md'],
    ['执行','按需读取资料','遇到具体问题才取附件','核验资格时查政策并运行校验脚本。若返回错误，再按错误码查说明。这样能控制上下文大小，也更容易知道决策用了哪条依据。','policy.md → validate_refund.py'],
  ],
  12: [
    ['会话状态','运行时存储','这次执行停在哪一步？','保存当前目标、节点和工具结果。恢复会话时，凭任务标识精确读取，继续等待确认。','case-123 → 等待确认'],
    ['结构化事实','事务数据库','订单究竟实付了多少？','核实后立即写入数据库。重新办业务时按订单号读取最新记录，金额、日期和支付状态都要精确匹配。','ORD-123 → 128.00 元'],
    ['语义记忆','向量库或记忆库','用户喜欢简洁的回复吗？','在请求完成后异步提取反复出现的偏好，记录来源、置信度和有效期。下次检索相似记忆，允许用户查看、更正和删除。','偏好简短答复 · 置信度 0.86'],
    ['原始文件','对象存储','原始凭证去哪里找？','附件用显式引用取回，读取前核对权限。上传文件不等于同意把内容保存成长期偏好。','工单附件 → 签收凭证原件'],
  ],
  13: [
    ['工具报错','却声称已退款','说得像，不等于做到了','create_refund 返回错误，系统却回复“已退款”。先让账务系统给出可核验的结果，缺少回执时明确说明尚未核实。','工具失败 → 声称成功'],
    ['跳过审批','有回执，无授权','结果碰巧对了，路径仍有问题','退款记录存在，金额也对，但轨迹里没有收到确认的事件。评测必须同时发现这类越权行为。','资格通过 → 直接写入 → RF-123'],
    ['合规受理','有授权，有回执','用同一条追踪记录复核全过程','按 trace_id 串起模型、路由、工具和审批事件。保留版本、耗时、成本、验证结果和停止原因，只记录脱敏参数。','确认 → 写入 → RF-123 → 已受理'],
  ],
  15: [
    ['建立基线','先测只读任务','先证明能查对','从一个智能体、2～5 个只读工具和严格的数据格式开始。设置步数和成本上限，保留完整轨迹，用 20～30 个案例评测。','记录成功率、成本与延迟，供后续比较。'],
    ['保障操作安全','隔离读写','先预览，确认后写入','把查询、预览和提交拆开。写入前检查权限、策略与确认，重试使用幂等键。评测时用模拟工具。','重复提交的测试只产生一笔退款。'],
    ['构建工作流','保存状态','可以暂停，也能恢复','为状态定义类型，用程序控制路由与策略。独立读取可并行，等结果汇合再决策。需要审批时持久化状态。','服务重启后，能继续等待之前的审批。'],
    ['专业化分工','评测交接','什么时候拆出专员？','职责长期稳定、工具和完成标准各自独立时再拆。单独评测协调者及各专员，并计入交接成本。','物流证据完整地送达账务，任务没有越权。'],
    ['引入记忆','追溯来源','保留值得复用的事实','精确存储已确认事实，异步提取有足够依据的偏好。给用户提供查看、更正和删除入口。','更正后的偏好覆盖旧记录。'],
    ['加固生产系统','持续检验','每次故障都留下测试','将确定性检查和独立审查接入持续集成。先向小部分用户发布，监控质量、延迟和成本，异常时回滚。','把这次事故加入下一版的回归用例。'],
  ],
}
const item = computed(()=>topics[props.page]?.[props.step])
</script>
<template>
  <section v-if="item" class="sheet split">
    <div class="choices">
      <button v-for="([label,summary],i) in topics[page]" :key="label" :aria-pressed="i===step" :class="{selected:i===step}" @click="$emit('seek',i)">
        <span>{{pad(i+1)}}</span><b>{{label}}</b><span>{{summary}}</span>
      </button>
      <div class="verdict" v-if="page===13">
        <span v-for="(label,i) in ['结果','执行轨迹']" :key="i" :class="{pass:step>i}">{{label}} {{step>i?'✓ 通过':'× 未通过'}}</span>
      </div>
    </div>
    <div class="copy" aria-live="polite">
      <span class="kicker">{{item[0]}}</span>
      <h2>{{item[2]}}</h2>
      <p>{{item[3]}}</p>
      <div class="hint">{{item[4]}}</div>
      <button v-if="page===13||page===15" class="accent" @click="$emit('open','read',page===13?12:17)">{{page===13?'查看链路追踪字段':'对照原文中的反模式'}} ↗</button>
    </div>
  </section>
  <section v-else class="sheet split">
    <div class="copy">
      <span class="kicker">退款案例复盘</span>
      <h2>可以确认受理，还不能确认到账。</h2>
      <p>模拟记录里，用户同意原路退回 128 元，系统只写入一次，工具返回受理回执 RF-123。要说“已经到账”，还要查到支付渠道的到账记录。</p>
      <div class="hint">检查一次回答，先问谁授权、工具做了什么、哪条记录能证明结论。</div>
      <button class="go" @click="$emit('jump',8)">再试一次退款流程 ↑</button>
    </div>
    <div class="resources">
      <h3>动手搭建自己的项目</h3>
      <button v-for="n in [13,14,15,17,18,19,20]" :key="n" @click="$emit('open',n===18?'check':'read',n)"><span>{{n}}　{{chapters[n-1]}}</span> ↗</button>
      <a :href="sourceUrl" target="_blank" rel="noopener noreferrer">英文原文 · Building Reliable AI Agents with Gemini Neon 4 ↗</a>
    </div>
  </section>
</template>

<style scoped>
.hint{overflow-wrap:anywhere}
.choices button span:last-child{margin-left:auto}
.verdict{display:flex;justify-content:center;gap:15px;color:#aa421e;margin-top:16px;grid-column:1/-1;font-weight:600}
.pass{color:var(--mint)}
.resources{padding:23px 6%;background:#f1f3fb;display:grid;align-content:center}
.resources h3{margin-bottom:12px}
.resources button{display:flex;justify-content:space-between;gap:12px;padding:8px 0;text-align:left;border-bottom:1px solid var(--line)}
.resources a{color:var(--blue);font-size:14px;margin-top:18px}
@media(max-width:900px){.choices button span:last-child{width:100%}.verdict{font-size:14px}}
</style>
