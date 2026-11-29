# Compass · 工作自检

<div align="center">
  <b style="font-size: 1.15em;">DSH 输入框旁的自检按钮：点一下，让另一次模型告诉你当前任务在做什么、有没有跑偏、撞上了什么问题</b><br /><br />
  <a href="https://github.com/huodian4/dsh-compass/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/huodian4/dsh-compass/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://github.com/huodian4/dsh-compass/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/huodian4/dsh-compass" /></a>
  <a href="https://opensource.org/licenses/MIT"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg" /></a>
  <a href="https://github.com/huodian4/dsh-compass/releases"><img alt="支持 DSH 0.2.2-rc.5 及以上" src="https://img.shields.io/badge/DSH-0.2.2--rc.5%2B-4d6bfe" /></a>
</div>

<div align="center">
  🌏 <a href="./README.zh.md"><b>中文</b></a> · <a href="./README.md">English</a>
</div>

<div align="center">
  <img alt="Compass 浮层与输入框右侧的脉冲按钮" src="./docs/screenshot.png" width="100%" />
  <br />
  <sub>示例数据：浮层用的就是插件自己的 CSS，周围的对话是示意图。</sub>
</div>

在 DeepSeek Harness (DSH) 里，给正在干活的会话加一个「旁路自检」按钮：点一下，让**另一次模型调用**读一遍会话记录，告诉你它此刻在做什么、进度到哪、有没有跑偏、遇到了什么问题——**完全不打断正在进行的工作**。

## 为什么需要它

长任务是不透明的。你不想为了问「你在干什么」而打断模型，也不想等一轮结束才发现它十步工具调用之前就走错了方向。

Compass 只读会话日志，然后让一次独立的模型调用做总结：不写任何会话事件、不起新 turn、不取消任何东西。结论出现在一个可拖动的小浮层里，可关闭、可重新自检、可复制。

## 用法

1. 打开一个会话，点输入框工具行右侧的脉冲图标；会话正在运行时图标右上角有绿点。
2. 浮层里除了结论，还会显示从日志读出的事实：运行状态、轮次、工具调用数、失败数、用的模型、耗时、生成时间。
3. 当观察员认为不对劲时，会多出第五块 **纠正建议**；它的按钮会把这段文字从光标处填进输入框——发不发由你决定。
4. 按住标题栏可拖动浮层（位置按浏览器记住）；双击标题栏回到右上角默认位置。
5. 图标颜色跟随上一次结论：**绿**正常、**黄**有风险、**红**已跑偏。
6. 标题栏的齿轮打开**设置**：自省用的模型、反馈语言、自省提示词、输出段落（可增删改，并标记哪一段能填进输入框），以及可选的**自动巡检**（自己填分钟数，留空即关闭；只在会话运行时生效，没有新记录时直接跳过、不耗 token）。设置只存在当前浏览器；配置里的 `prompt` 与 `sections` 给所有人设默认。

每次自检会多花一次模型请求（输入是会话尾部摘录，有上限；输出受 `maxOutputTokens` 限制）。浮层只做展示：不写工作区文件，也不写会话日志。

界面文案跟随 DSH 的语言，中文 DSH 下就是中文，不需要另装中文版；模型回答的语言则在设置里单独选（自动 / 中文 / English）。

## 安装

```bash
git clone https://github.com/huodian4/dsh-compass.git
```

然后二选一：

- **插件 → 添加插件 →** 选择克隆下来的目录；
- 或者让代理用 `plugin_manager install_bundle` 传入该目录的绝对路径。

目录安装是软链接，改完代码重启插件即生效；没有构建步骤、没有依赖。在 DeepSeek Harness
`0.2.2-rc.5`（Node 24）上验证过。

## 配置

在 profile 的 `cordis.patch.yml` 里给 `compass` 行加可选字段：

```yaml
- id: compass
  name: dsh-compass
  config:
    # 旁路调用用的模型路由，两项一起省略时跟随会话自身的路由
    # provider: deepseek-account
    # model: deepseek-flash
    language: auto          # auto | zh | en
    prompt: ''              # 默认提示词主体，面板里的编辑按浏览器覆盖它
    instructions: ''        # 追加在生成契约之后的额外要求
    # sections:             # 替换内置五段；insertable 的那段才会显示「填入输入框」
    #   - { id: status, title: 状态, hint: 一句话说清现在在干什么 }
    #   - { id: fix, title: 下一步, hint: 给出可直接执行的下一步, insertable: true }
    # reasoningEffort: low  # 默认取模型支持的最低档
    maxInputBytes: 40000    # 摘录预算（UTF-8 字节）
    maxOutputTokens: 2000    # 单次自检的输出上限
    timeoutMs: 60000        # 端到端超时
    tailEvents: 60          # 从日志尾部取多少条可读事件
```

## 实现要点

| 半边 | 文件 | 职责 |
| --- | --- | --- |
| Host | `index.js` | 通过 `ctx.connection.fetch` 注册 `POST /api/dsh-compass/summarize` 与 `GET /api/dsh-compass/settings`，读实时会话日志（冷会话读持久化日志），拼紧凑记录，调一次 `ctx.llm.stream`，并解析五段式回答。 |
| Client | `client.js` | 在 `conversation.input.right` 放按钮（会话身份通过 `inject`，输入框写入通过 `inputActions`），在 `shell.overlay` 放带设置的可拖动浮层。 |

旁路调用不传 `sessionId`，因此不计入该会话；插件从不调用 `session.append`。结论是另一个模型对摘录的推断，「是否跑偏」只当提示，不当判决。

## 已知限制

- 观察的是**已提交**的日志，正在流式输出的最后几秒可能读不到；浮层会如实标注读取位置。
- 浮层只在当前页面：刷新即消失。只有位置和自定义提问会记住（`localStorage`）。
- 没有历次自检的历史记录。
- 宿主在有 `activity` 占用（例如语音输入）时会隐藏整个输入框工具行，按钮也会一起消失。

## 开发

```bash
node test/host-smoke.mjs
```

用例用假上下文挂载 Host 半边，检查请求信封、记录渲染、中英两种语言、以及自定义要求合并，不联网。

## 许可

MIT
