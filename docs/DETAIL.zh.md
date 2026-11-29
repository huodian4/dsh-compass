# Compass · 工作自检

**[English →](DETAIL.md)** · 中文

在输入框旁边加一个按钮：点一下，让**另一次模型调用**读当前会话，告诉你它在做什么、进度到哪、
有没有跑偏、撞上了什么问题；跑偏时还会给出一段可以直接填进输入框的纠正建议。

正在进行的那一轮完全不受影响：不写会话事件、不起新 turn、不取消任何东西。结论显示在一个可拖动、
可关闭、可刷新、可复制的浮层里。

## 用法

1. 打开一个会话，点输入框工具行右侧的脉冲图标。
2. 浮层里除了分段结论，还会显示从日志读出的事实：运行状态、轮次、工具调用数、失败数、用的模型、
   耗时、生成时间。
3. 观察员认为不对劲时，标记为「可填入输入框」的那一段（默认是「纠正建议」）会出现按钮；点它会把
   这段文字从光标处填进输入框——**发不发由你决定**。
4. 图标颜色跟随上一次结论：**绿**正常、**黄**有风险、**红**已跑偏。第一次自检之前保持中性色。
5. 按住标题栏可拖动浮层（位置按浏览器记住）；双击标题栏回到右上角。

## 设置

标题栏右上角的齿轮打开设置：

| 设置 | 作用 |
| --- | --- |
| **自省使用的模型** | 从已注册的 provider / model 里选，或保持「跟随当前会话」。 |
| **反馈语言** | `auto` 跟随界面语言；`中文` / `English` 固定。 |
| **自动巡检（分钟）** | 自己填分钟数；留空或 0 为关闭。只在会话运行中生效，且日志没有新增时直接跳过、不调模型。只更新灯色和已打开的面板，不弹窗。 |
| **自省提示词** | 角色、关注点、口吻。固定输出格式在下方只读展示，并始终追加，保证结果可解析。 |
| **输出段落** | 增删改小标题、写每段要什么、勾选哪一段能填进输入框。只影响当前浏览器；不改动时继续跟随内置默认（中英文各自一套）。 |

设置存在当前浏览器（`localStorage`）；配置里的 `prompt` 与 `sections` 用作团队默认。

## 已知限制

- 每次自检多花一次模型请求（输入是会话尾部摘录，有上限；输出受 `maxOutputTokens` 限制），按正常
  模型调用计费。
- 读的是**已提交**的日志，正在流式输出的最后几秒可能读不到；浮层会如实标注读取位置。
- 结论是另一个模型对摘录的推断，「是否跑偏」只当提示，不当判决。
- 自动巡检只在页面打开、会话运行时跑。
- 浮层只存在当前页面：刷新即消失。只有位置和设置会记住，没有历次自检的历史。
- 宿主在有 `activity` 占用（例如语音输入）时会隐藏整个输入框工具行，这个按钮也会一起消失。

## 配置

在 profile 的 `cordis.patch.yml` 里给 `compass` 行加可选字段：

| 字段 | 默认 | 含义 |
| --- | --- | --- |
| `provider` | 跟随会话 | 旁路调用的 provider 路由；必须与 `model` 一起设置。 |
| `model` | 跟随会话 | 旁路调用的模型 id。 |
| `language` | `auto` | `auto` 跟随最后一条人类指令的语言；`zh` / `en` 固定。 |
| `prompt` | 内置 | 默认提示词主体；面板里的编辑按浏览器覆盖它。 |
| `instructions` | 空 | 追加在生成契约之后的额外要求。 |
| `sections` | 内置 | 段落列表，见下。 |
| `reasoningEffort` | `low` | 推理档位；未设置时取模型支持的最低档。 |
| `maxInputBytes` | `40000` | 摘录预算（UTF-8 字节），先丢最旧的。 |
| `maxOutputTokens` | `2000` | 单次输出上限（包含推理 token）。 |
| `timeoutMs` | `60000` | 端到端超时。 |
| `tailEvents` | `60` | 从日志尾部取多少条可读事件。 |

自定义段落示例（`insertable: true` 的那段才会显示「填入输入框」）：

```yaml
- id: compass
  name: dsh-compass
  config:
    sections:
      - id: status
        title: 状态
        hint: 一句话说清现在在干什么。
      - id: drift
        title: 是否跑偏
        hint: 只给一个判断：正常 / 有风险 / 已跑偏。
      - id: fix
        title: 下一步
        hint: 给出可直接执行的下一步。
        insertable: true
```

坏条目会被丢掉；整个列表无效则回退内置段落。回答末尾会有一行隐藏的严重程度标记
（`[[severity:normal|risky|offtrack]]`），驱动图标颜色，显示前会被剥掉。

## 接口

- Host `POST /api/dsh-compass/summarize`：接受
  `{ sessionId, prompt?, language?, provider?, model?, sections?, sinceSeq? }`，要求 JSON 内容类型与
  `x-dsh-compass: 1` 请求头。返回 `{ ok: true, value: { summary, sections, severity, language, route,
  elapsedMs, snapshot } }`；当 `sinceSeq` 已覆盖日志时返回 `value: { skipped: true, reason:
  'no-new-events' }`。
- Host `GET /api/dsh-compass/settings?language=zh|en`：默认提示词、生成的契约、段落列表，以及模型目录。
- Client：`conversation.input.right` 里的按钮（会话身份来自注册时的 `inject`，输入框写入来自
  `inputActions`），以及 `shell.overlay` 里的可拖动浮层。
