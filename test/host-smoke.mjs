/**
 * Offline harness for the work-watch host half: mounts `apply` against a fake Cordis context,
 * captures the registered connection route, and exercises the request/response envelope.
 * Run with the bundled node runtime: node test/host-smoke.mjs
 */
import assert from 'node:assert/strict'

const plugin = await import('../index.js')

function makeEvents() {
  return [
    { type: 'turn/start', seq: 1, time: 1000, data: { turn: 1 } },
    { type: 'user/message', seq: 2, time: 1100, data: { content: [{ type: 'text', text: '把首页改成深色，并修好构建' }] } },
    { type: 'assistant/message', seq: 3, time: 1200, data: { message: { content: [{ type: 'text', text: '我先看下样式文件。' }] } } },
    { type: 'tool/call', seq: 4, time: 1300, data: { name: 'glob', arguments: '{"pattern":"**/*.css"}' } },
    { type: 'tool/result', seq: 5, time: 1400, data: { message: { content: [{ type: 'text', text: 'src/app.css\nsrc/theme.css' }] } } },
    { type: 'tool/call', seq: 6, time: 1500, data: { name: 'bash', arguments: '{"command":"pnpm build"}' } },
    { type: 'tool/result', seq: 7, time: 1600, data: { message: { content: [{ type: 'text', text: 'build failed: missing dep' }], isError: true }, error: { name: 'ExitError', code: 'exit-1' } } },
    { type: 'turn/end', seq: 8, time: 1700, data: { turn: 1, reason: { kind: 'completed' } } },
  ]
}

function mount({ events, sessionQuery, stream, llmPresent = true, config = {}, prepareCall }) {
  const captured = {}
  const llmStub = llmPresent
    ? {
      stream: options => stream(options, captured),
      listProviders: async () => [{ id: 'deepseek-account', name: 'DeepSeek' }],
      listModels: async () => [{ id: 'deepseek-flash', name: 'DeepSeek Flash' }],
      ...(prepareCall === undefined ? {} : { prepareCall: (config, signal, configure) => prepareCall(config, signal, configure, stream) }),
    }
    : undefined
  const ctx = {
    logger: { warn() {} },
    get(name) {
      if (name === 'sessions') {
        if (events === undefined) return undefined
        return {
          get: id => ({
            header: { cwd: 'E:\\demo' },
            requestContext: () => ({ provider: 'deepseek-account', model: 'deepseek-flash' }),
            snapshotEvents: () => events,
          }),
        }
      }
      if (name === 'agents') {
        return { get: () => ({ status: 'running' }) }
      }
      if (name === 'sessionQuery') return sessionQuery
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'p', model: 'm' }) }
      if (name === 'llm') return llmStub
      return undefined
    },
    inject(names, callback) {
      const scope = {
        connection: {
          fetch: {
            register(route) {
              captured.routes ??= {}
              captured.routes[route.path] = route
              if (route.path === '/api/dsh-compass/summarize') captured.route = route
              return () => {}
            },
          },
        },
        effect(cb) {
          const dispose = cb()
          captured.scopeDispose = dispose
          return dispose
        },
      }
      callback(scope)
    },
    effect(callback) {
      const dispose = callback()
      captured.dispose = dispose
      return dispose
    },
    llm: llmStub,
  }
  plugin.apply(ctx, config)
  return captured
}

async function post(route, body, headers = { 'content-type': 'application/json', 'x-dsh-compass': '1' }) {
  const request = new Request('http://127.0.0.1:0/api/dsh-compass/summarize', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  const response = await route.fetch(request)
  return { status: response.status, body: await response.json() }
}

// 1. Happy path: mock model returns three text deltas, then stop.
{
  const prompts = []
  const route = mount({
    events: makeEvents(),
    stream: async function* (options) {
      prompts.push(options)
      yield { type: 'text-delta', index: 0, text: '**正在做什么**\n' }
      yield { type: 'text-delta', index: 0, text: '正在把首页改成深色。\n' }
      yield { type: 'text-delta', index: 0, text: '**是否跑偏**\n正常。' }
      yield { type: 'usage', usage: { inputTokens: 120, outputTokens: 40 } }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route

  const { status, body } = await post(route, { sessionId: 'session-1' })
  assert.equal(status, 200)
  assert.equal(body.ok, true)
  assert.match(body.value.summary, /正在把首页改成深色/)
  assert.equal(body.value.route.provider, 'deepseek-account')
  assert.equal(body.value.route.source, 'session')
  assert.equal(body.value.snapshot.running, true, 'turn 1 is closed but the agent status is running')
  assert.equal(body.value.snapshot.toolCalls, 2)
  assert.equal(body.value.snapshot.failures, 1)
  assert.equal(body.value.snapshot.lastTool, 'bash')
  assert.equal(prompts[0].system.includes('【正在做什么】'), true, 'a Chinese session gets the Chinese headings')
  assert.equal(prompts[0].system.includes('【是否跑偏】'), true)
  assert.equal(prompts[0].messages[0].role, 'user')
  assert.match(prompts[0].messages[0].content[0].text, /USER: 把首页改成深色/)
  assert.match(prompts[0].messages[0].content[0].text, /TOOL_RESULT ERROR exit-1/)
  assert.equal(prompts[0].sessionId, undefined, 'the check must not be attributed to the session')
  console.log('ok 1 — happy path envelope and prompt')
  console.log('---- prompt preview ----')
  console.log(prompts[0].messages[0].content[0].text.split('\n').slice(0, 8).join('\n'))
  console.log('-------------------------')
}

// 2. Missing request marker is refused.
{
  const route = mount({ events: makeEvents(), stream: async function* () {} }).route
  const { status, body } = await post(route, { sessionId: 'session-1' }, { 'content-type': 'application/json' })
  assert.equal(status, 403)
  assert.equal(body.ok, false)
  console.log('ok 2 — marker required')
}

// 3. Empty sessionId is a 400.
{
  const route = mount({ events: makeEvents(), stream: async function* () {} }).route
  const { status, body } = await post(route, { sessionId: '' })
  assert.equal(status, 400)
  assert.equal(body.ok, false)
  console.log('ok 3 — sessionId required')
}

// 4. A terminal model error becomes a 500 with the provider code.
{
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      yield { type: 'finish', reason: { kind: 'error', failure: { message: 'quota', code: 'insufficient-balance' } } }
    },
  }).route
  const { status, body } = await post(route, { sessionId: 'session-1' })
  assert.equal(status, 500)
  assert.equal(body.ok, false)
  assert.equal(body.error.code, 'insufficient-balance')
  console.log('ok 4 — model failure surfaced')
}

// 5. A cold session with no query service explains itself.
{
  const route = mount({ events: undefined, stream: async function* () {} }).route
  const { status, body } = await post(route, { sessionId: 'session-cold' })
  assert.equal(status, 500)
  assert.equal(body.ok, false)
  assert.equal(body.error.code, 'not-live')
  console.log('ok 5 — cold session without sessionQuery')
}

// 6. A cold session reads through sessionQuery instead.
{
  const route = mount({
    events: undefined,
    sessionQuery: {
      readSession: async () => ({ session: { cwd: 'E:\\demo' }, inheritedEventCount: 0, events: makeEvents() }),
    },
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { status, body } = await post(route, { sessionId: 'session-cold' })
  assert.equal(status, 200)
  assert.equal(body.value.summary, 'ok')
  console.log('ok 6 — cold session via sessionQuery')
}


// 7. A request-level custom instruction is appended to the system prompt.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  await post(route, { sessionId: 'session-1', instructions: '重点看有没有重复跑同一个命令' })
  assert.match(system, /重点看有没有重复跑同一个命令/)
  assert.match(system, /【正在做什么】/)
  console.log('ok 7 — per-request custom instruction')
}

// 8. Config instructions are the default when the request sends none.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    config: { instructions: '只用一句话回答' },
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  await post(route, { sessionId: 'session-1' })
  assert.match(system, /只用一句话回答/)
  console.log('ok 8 — config-level default instruction')
}

// 9. An English session gets English headings.
{
  const english = makeEvents().map(event => (event.type === 'user/message'
    ? { ...event, data: { content: [{ type: 'text', text: 'make the landing page dark' }] } }
    : event))
  let system = ''
  const route = mount({
    events: english,
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  await post(route, { sessionId: 'session-1' })
  assert.match(system, /\[What it is doing\]/)
  console.log('ok 9 — English session headings')
}


// 10. A custom prompt body replaces the default one but keeps the fixed contract.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  await post(route, { sessionId: 'session-1', prompt: '你是严格的代码评审员。', language: 'zh' })
  assert.match(system, /^你是严格的代码评审员。/)
  assert.match(system, /【纠正建议】/)
  console.log('ok 10 — custom prompt body keeps the contract')
}

// 11. Five sections are parsed out of a well-formed answer.
{
  const answer = [
    '【正在做什么】在改 CSS。',
    '【进度与下一步】已经改完一半，接下来跑构建。',
    '【是否跑偏】有风险 —— 反复重跑同一个命令。',
    '【遇到的问题】build 失败两次。',
    '【纠正建议】先看 build 输出里的缺失依赖，再重跑。',
  ].join('\n')
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: answer }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', language: 'zh' })
  const byId = Object.fromEntries(body.value.sections.map(section => [section.id, section.text]))
  assert.equal(byId.doing, '在改 CSS。')
  assert.match(byId.correction, /缺失依赖/)
  assert.equal(body.value.severity, null, 'no marker in this answer')
  assert.equal(body.value.language, 'zh')
  console.log('ok 11 — sections parsed, correction exposed')
}

// 12. A plain answer yields no sections so the panel falls back to raw text.
{
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: '一切正常，没有问题。' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.equal(body.value.sections, null)
  console.log('ok 12 — unparsed answer stays raw')
}

// 13. The settings route returns the default prompt, the contract and the model catalogue.
{
  const captured = mount({ events: makeEvents(), stream: async function* () {} })
  const settings = captured.routes['/api/dsh-compass/settings']
  assert.ok(settings !== undefined, 'settings route registered')
  const response = await settings.fetch(new Request('http://127.0.0.1:0/api/dsh-compass/settings?language=zh', {
    method: 'GET',
    headers: { 'x-dsh-compass': '1' },
  }))
  const payload = await response.json()
  assert.equal(payload.ok, true)
  assert.match(payload.value.prompt, /旁路观察员/)
  assert.match(payload.value.contract, /【纠正建议】/)
  assert.equal(payload.value.routes[0].provider, 'deepseek-account')
  assert.equal(payload.value.routes[0].models[0].id, 'deepseek-flash')
  console.log('ok 13 — settings route contract and catalogue')
}

// 14. A request-level model override wins over the session route.
{
  let used = null
  const route = mount({
    events: makeEvents(),
    stream: async function* (options) {
      used = { provider: options.provider, model: options.model }
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', provider: 'pi-ai', model: 'gpt-x' })
  assert.equal(body.value.route.source, 'request')
  assert.deepEqual(used, { provider: 'pi-ai', model: 'gpt-x' })
  console.log('ok 14 — request model override')
}


// 15. A config-level prompt body is the default instruction when the request sends none.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    config: { prompt: '你是团队约定的评审员。' },
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.match(system, /^你是团队约定的评审员。/)
  console.log('ok 15 — config prompt body')
}


// 16. The severity marker is parsed out and never reaches the displayed text.
{
  const answer = [
    '【正在做什么】在换数据源。',
    '【是否跑偏】有风险 —— 已经连续两次超时。',
    '[[severity:risky]]',
  ].join('\n')
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: answer }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.equal(body.value.severity, 'risky')
  assert.equal(body.value.summary.includes('severity'), false)
  assert.equal(body.value.sections.some(section => section.text.includes('severity')), false)
  console.log('ok 16 — severity marker parsed and stripped')
}

// 17. Config sections replace the built-in list, keep their order and the insertable flag.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    config: {
      sections: [
        { id: 'status', title: '状态', hint: '一句话概括。' },
        { id: 'fix', title: '下一步', hint: '给出下一步。', insertable: true },
      ],
    },
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: '【状态】在跑测试。\n【下一步】先修 import。' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.match(system, /【状态】 一句话概括。/)
  assert.equal(system.includes('【进度与下一步】'), false)
  assert.deepEqual(body.value.sections.map(section => section.id), ['status', 'fix'])
  assert.equal(body.value.sections[0].title, '状态')
  assert.equal(body.value.sections[1].insertable, true)
  console.log('ok 17 — config sections drive the contract and the parse')
}

// 18. A malformed sections config falls back to the built-in set instead of breaking the call.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    config: { sections: [{ title: '' }, { id: 'x', title: '' }, 'nope'] },
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: '【正在做什么】ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.match(system, /【正在做什么】/)
  assert.equal(body.value.sections[0].id, 'doing')
  console.log('ok 18 — malformed sections fall back to defaults')
}

// 19. sinceSeq skips the model call when nothing new was recorded.
{
  let calls = 0
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      calls += 1
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const first = await post(route, { sessionId: 'session-1', language: 'zh' })
  const lastSeq = first.body.value.snapshot.lastSeq
  const second = await post(route, { sessionId: 'session-1', language: 'zh', sinceSeq: lastSeq })
  assert.equal(second.body.value.skipped, true)
  assert.equal(calls, 1, 'the model is not called when nothing changed')
  console.log('ok 19 — sinceSeq skip')
}


// 20. prepareCall receives the effort selector; the lowest useful effort is chosen by default.
{
  let streamed = null
  const route = mount({
    events: makeEvents(),
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
    async prepareCall(config, signal, configure, streamFn) {
      const controls = configure(config, { reasoning: { efforts: [{ id: 'high' }, { id: 'low' }] } })
      return { config: { ...config, ...controls }, stream: options => { streamed = options; return streamFn(options) } }
    },
  }).route
  await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.equal(streamed.reasoningEffort, 'low')
  console.log('ok 20 — prepareCall picks the low effort')
}

// 21. A configured effort wins over the automatic choice.
{
  let streamed = null
  const route = mount({
    events: makeEvents(),
    config: { reasoningEffort: 'max' },
    stream: async function* () {
      yield { type: 'text-delta', index: 0, text: 'ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
    async prepareCall(config, signal, configure, streamFn) {
      const controls = configure(config, { reasoning: { efforts: [{ id: 'high' }, { id: 'low' }] } })
      return { config: { ...config, ...controls }, stream: options => { streamed = options; return streamFn(options) } }
    },
  }).route
  await post(route, { sessionId: 'session-1', language: 'zh' })
  assert.equal(streamed.reasoningEffort, 'max')
  console.log('ok 21 — configured effort wins')
}


// 22. A request-level section list wins over the config default.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    config: { sections: [{ id: 'cfg', title: '配置段', hint: '来自配置。' }] },
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: '【临时段】ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, {
    sessionId: 'session-1',
    language: 'zh',
    sections: [{ id: 'temp', title: '临时段', hint: '来自设置。' }],
  })
  assert.match(system, /【临时段】 来自设置。/)
  assert.equal(system.includes('配置段'), false)
  assert.deepEqual(body.value.sections.map(section => section.id), ['temp'])
  console.log('ok 22 — request sections override the config')
}

// 23. An invalid request section list falls back to the config, then to the defaults.
{
  let system = ''
  const route = mount({
    events: makeEvents(),
    stream: async function* (options) {
      system = options.system
      yield { type: 'text-delta', index: 0, text: '【正在做什么】ok' }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }).route
  const { body } = await post(route, {
    sessionId: 'session-1',
    language: 'zh',
    sections: [{ id: '', title: '' }, 'nope', { id: 'x' }],
  })
  assert.match(system, /【正在做什么】/)
  assert.equal(body.value.sections[0].id, 'doing')
  console.log('ok 23 — invalid request sections fall back')
}

console.log('\nall host checks passed')
