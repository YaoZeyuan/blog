export interface ToolRecord {
  packageName: string
  modelTools: string
  dependencies: string
  effects: string
  aliases: string
  deploymentNotes: string
}

export const toolColumns = [
  {
    "key": "packageName",
    "label": "工具包"
  },
  {
    "key": "modelTools",
    "label": "模型可见名称"
  },
  {
    "key": "dependencies",
    "label": "依赖"
  },
  {
    "key": "effects",
    "label": "写入／影响"
  },
  {
    "key": "aliases",
    "label": "随产品发布的别名"
  },
  {
    "key": "deploymentNotes",
    "label": "部署说明"
  }
] as const satisfies readonly { key: keyof ToolRecord; label: string }[]

export const toolCatalog: readonly ToolRecord[] = [
  {
    "packageName": "@deepseek-ai/dsh-im",
    "modelTools": "im_history, im_members, im_read, im_read_file, im_read_image, im_reply, im_send, im_send_file",
    "dependencies": "ctx.tools, ctx.im, ctx.systemPrompt, ctx.fs + ctx.workingDirectory (im_send_file)",
    "effects": "tool/call, IM send receipts for publication, tool/result",
    "aliases": "-",
    "deploymentNotes": "读取调用方可使用的聊天中的消息、历史页与媒体，显式发布 markdown 消息、回复或文件，并读取消息中的一张图片或一个文件。tools.readOnly 只注册读取工具。除非会话以流式方式回复，否则助手输出保持私有；结果不确定的发送绝不会自动重试。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-session-control",
    "modelTools": "session_send_message",
    "dependencies": "ctx.tools、ctx.sessionController、ctx.workspaceRegistry、调用 Agent",
    "effects": "tool/call、接收方的 agent/inbox/spliced、tool/result",
    "aliases": "-",
    "deploymentNotes": "dsh-web-app bundle 以禁用行挂载本包；Web Session controller 负责激活每个目标。"
  },
  {
    "packageName": "@deepseek-ai/dsh-plugin-manager",
    "modelTools": "plugin_manager",
    "dependencies": "ctx.tools, ctx.pluginManager, ctx.sandboxPolicy",
    "effects": "tool/call, tool/result, user/message",
    "aliases": "-",
    "deploymentNotes": "-"
  },
  {
    "packageName": "@deepseek-ai/dsh-plugin-market",
    "modelTools": "plugin_market",
    "dependencies": "ctx.tools, ctx.pluginMarket",
    "effects": "tool/call, tool/result",
    "aliases": "-",
    "deploymentNotes": "-"
  },
  {
    "packageName": "@deepseek-ai/dsh-mcp-resources",
    "modelTools": "list_mcp_resource_templates, list_mcp_resources, read_mcp_resource",
    "dependencies": "ctx.tools, ctx.mcpResources",
    "effects": "tool/call, tool/result",
    "aliases": "-",
    "deploymentNotes": "-"
  },
  {
    "packageName": "@deepseek-ai/dsh-experimental-browser-use-stagehand-native",
    "modelTools": "stagehand_act、stagehand_extract、stagehand_navigate、stagehand_observe、stagehand_screenshot、stagehand_tabs",
    "dependencies": "ctx.browserUse、ctx.agents、ctx.tools、ctx.systemPrompt",
    "effects": "tool/call、tool/result",
    "aliases": "-",
    "deploymentNotes": "-"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-ask-user",
    "modelTools": "ask_user_question",
    "dependencies": "ctx.tools、ctx.userQuestions",
    "effects": "tool/call、tool/result after an answer or timeout、late user/message",
    "aliases": "-",
    "deploymentNotes": "ask_user_question 默认保持原有阻塞行为；设置 mode: timed 后才启用前台超时与 pending 结果，同时问题仍可回答；timed 模式内 timeout: -1 让本次调用无限期阻塞。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-registry-ptc",
    "modelTools": "run_code",
    "dependencies": "ctx.workingDirectory (Agent executions)、ctx.tools、ctx.ptcRuntime、ctx.systemPrompt",
    "effects": "tool/call、one tool/ptc-dispatch-start + tool/ptc-dispatch pair per bridged sub-call、tool/result",
    "aliases": "-",
    "deploymentNotes": "PTC 根注册表只向模型公开 run_code，并在生成的 TypeScript SDK 中声明其作用域提供的其他工具。程序绑定按提交顺序进入共享的受守卫工具流水线；并行安全的函数体最多重叠 maxParallelSubCalls 个，嵌套结果保持与外层程序关联。最终超时时间与 maxSubCallsPerMinute 决定调用总额度；超限会终止程序。"
  },
  {
    "packageName": "@deepseek-ai/dsh-plan-mode",
    "modelTools": "exit_plan_mode",
    "dependencies": "ctx.tools、ctx.systemPrompt、ctx.agents、ctx.userQuestions (execution time, opportunistic)",
    "effects": "tool/call、plan/mode inactive on an approved review、tool/result",
    "aliases": "-",
    "deploymentNotes": "规划未激活时，exit_plan_mode 仍保留在面向模型的 schema 中，这样状态转换不会在规划策略变更之外额外造成工具目录变动。其执行路径会拒绝规划模式之外的调用；在规划模式下，它通过用户交互 seam 提交计划（批准／根据反馈继续规划），批准后会在步骤边界记录规划模式已停用。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-bash",
    "modelTools": "bash",
    "dependencies": "ctx.workingDirectory、ctx.tools、ctx.shell、ctx.systemPrompt、ctx.shellEnv、ctx.jobs for run_in_background and the job-backed foreground path",
    "effects": "tool/call、tool/result",
    "aliases": "-",
    "deploymentNotes": "bash 工具是 bash 执行器 seam 面向模型的消费方。组合中有 job 注册表时，每次调用一启动就注册到通用 ctx.jobs 运行时，并通过 job_* 工具（来自 @deepseek-ai/dsh-tool-jobs）收集／停止；没有注册表或 enableRunInBackground: false 时，工具注册不带 run_in_background 参数的纯前台 schema。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-document",
    "modelTools": "document_convert、document_recalculate、document_render",
    "dependencies": "ctx.workingDirectory、ctx.tools、ctx.fs、ctx.agents、ctx.officeKit、ctx.attachments and ctx.llm for document_render",
    "effects": "tool/call、tool/result with rendered image attachments、temporary converted files in the Office kit output store",
    "aliases": "-",
    "deploymentNotes": "Agent 成功加载 Office 技能后，从下一步起向其声明这些工具；上一次请求头已声明 Office 工具时继续保留。未安装 LibreOffice Kit 时，已声明工具的调用以 Office 服务的 unavailable 错误失败。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-present",
    "modelTools": "present",
    "dependencies": "ctx.workingDirectory、ctx.tools, ctx.fs, ctx.agents",
    "effects": "tool/call, deliverables/presented 在成功的最终结果之后, tool/result",
    "aliases": "-",
    "deploymentNotes": "交付归调用方 Session 所有；Web ui-deliverables 提供源文件打开与卡片。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-pwsh",
    "modelTools": "pwsh",
    "dependencies": "ctx.workingDirectory、ctx.tools、ctx.shell、ctx.systemPrompt、ctx.shellEnv、ctx.jobs for run_in_background and the job-backed foreground path",
    "effects": "tool/call、tool/result",
    "aliases": "-",
    "deploymentNotes": "pwsh 工具是 Windows 组合中 bash 执行器 seam 的 PowerShell 方言消费方（由 @deepseek-ai/dsh-pwsh-local 等 PowerShell 执行器为 ctx.shell 提供后端）；除沙箱接口外，它逐项对应 bash 工具调用。使用 run_in_background 的运行会注册到通用 ctx.jobs 运行时，并通过 job_* 工具收集／停止；托管的 DSH_* 环境来自 @deepseek-ai/dsh-shell-env。每次调用都在新进程中运行，不使用持久 PTY 会话。路径采用原生 C:\\... 形式，变量采用 $env:NAME。"
  },
  {
    "packageName": "@deepseek-ai/dsh-tool-cordis",
    "modelTools": "cordis_inspect",
    "dependencies": "ctx.tools, ctx.cordisInspect",
    "effects": "tool/call, tool/result",
    "aliases": "-",
    "deploymentNotes": "Desktop 标准模式、创造模式和 SDK profile 提供一个只读运行时检查工具。省略 query 获取 provider 目录；传入 query 查询已声明的方法。Cordis host runner 提供检查注册表；Client 查询需要已连接页面。持久化变更编写为组合包，再通过 plugin_manager 安装。"
  }
]
