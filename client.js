/**
 * Compass — browser half.
 *
 * A compact button in the composer tool row asks the Host half for a side-channel self-check of the
 * running session. The session identity reaches the component through the slot registration's
 * `inject` face. The answer renders in a draggable frame-level panel with a settings view (model,
 * answer language, editable prompt) and, when the observer suggests a correction, a one-click
 * "insert into the composer" action that leaves the final send decision to the user.
 */
window.__ModuleLoader__.load({
  id: 'dsh-compass',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const ROUTE = 'api/dsh-compass/summarize'
    const SETTINGS_ROUTE = 'api/dsh-compass/settings'
    const BUTTON_ID = 'compass'
    const PANEL_ID = 'compass-panel'
    const POS_KEY = 'dsh-compass:pos'
    const SETTINGS_KEY = 'dsh-compass:settings'

    const DICT = {
      zh: {
        button: '自检当前进度',
        buttonHint: '旁路读取会话记录，不打断当前工作',
        buttonBusy: '正在自检…',
        title: '工作自检',
        subtitle: '旁路读取会话记录，不打断当前工作',
        dragHint: '按住标题栏可拖动，双击回到默认位置',
        settings: '设置',
        close: '关闭',
        refresh: '重新自检',
        copy: '复制',
        copied: '已复制',
        copyFailed: '复制失败',
        insert: '填入输入框',
        inserted: '已填入输入框',
        insertBlocked: '输入框暂不可用，已复制',
        running: '进行中',
        idle: '空闲',
        turn: '轮次',
        tools: '工具调用',
        failures: '失败',
        elapsed: '耗时',
        trimmed: '记录已截断',
        generatedAt: '生成于',
        stale: '结果可能已过期',
        loading: '正在读取会话并生成自检…',
        empty: '暂时没有可读的记录。',
        errorTitle: '自检失败',
        retry: '重试',
        severity: {
          normal: '正常',
          risky: '有风险',
          offtrack: '已跑偏',
        },
        settingsTitle: '自检设置',
        settingsHint: '这些设置只影响本浏览器的自检；团队默认值写在插件配置里。',
        fieldModel: '自省使用的模型',
        fieldModelHint: '留空则跟随当前会话实际使用的模型。',
        fieldLanguage: '反馈语言',
        fieldLanguageHint: 'auto 跟随界面语言；也可以固定中文或英文。',
        langAuto: '自动（跟随界面）',
        langZh: '中文',
        langEn: 'English',
        fieldPrompt: '自省提示词',
        fieldPromptHint: '这里写角色、关注点和口吻；五段式输出格式由插件固定，保证结果能被解析。',
        contract: '查看固定的输出格式',
        restorePrompt: '恢复默认提示词',
        fieldAuto: '自动巡检（分钟）',
        fieldAutoHint: '留空或 0 表示关闭；开启后只在会话运行中按间隔检查，没有新记录时跳过、不耗 token，只更新灯色不弹窗。',
        autoPlaceholder: '关闭',
        autoMinutes: '分钟',
        fieldSections: '输出段落',
        fieldSectionsHint: '这里的标题就是模型必须输出的小标题；勾选「可填入输入框」的段落才会带插入按钮。留空并保存则恢复默认。',
        sectionTitlePlaceholder: '小标题',
        sectionHintPlaceholder: '这一段要写什么（可留空）',
        insertableLabel: '可填入输入框',
        addSection: '添加段落',
        removeSection: '删除这一段',
        restoreSections: '恢复默认段落',
        sectionsEmpty: '至少保留一段；当前为空，保存后会使用默认段落。',
        autoFailed: '自动巡检失败，保留上一次结果',
        save: '保存',
        cancel: '取消',
        saved: '已保存',
        loadingSettings: '正在读取可用模型与默认提示词…',
        settingsFailed: '读取设置失败',
        followSession: '跟随当前会话',
        errors: {
          'no-route': '没有可用的模型路由：请在插件配置里同时指定 provider 与 model。',
          'not-live': '这个会话既不在运行中，也没有可读的历史记录。',
          empty: '这个会话还没有可读的记录。',
          'empty-output': '模型这次没有返回任何文字，请重试。',
          timeout: '超时：模型在限定时间内没有返回结果。',
          aborted: '这次自检被取消了。',
          unauthorized: '页面未获授权，请刷新页面后重试。',
        },
      },
      en: {
        button: 'Check current progress',
        buttonHint: 'A side read of the session that leaves the work alone',
        buttonBusy: 'Checking…',
        title: 'Compass',
        subtitle: 'A side read of the session that leaves the work alone',
        dragHint: 'Drag the title bar to move it; double-click to reset',
        settings: 'Settings',
        close: 'Close',
        refresh: 'Check again',
        copy: 'Copy',
        copied: 'Copied',
        copyFailed: 'Copy failed',
        insert: 'Fill composer',
        inserted: 'Filled the composer',
        insertBlocked: 'Composer unavailable; copied instead',
        running: 'running',
        idle: 'idle',
        turn: 'turn',
        tools: 'tool calls',
        failures: 'failures',
        elapsed: 'took',
        trimmed: 'transcript trimmed',
        generatedAt: 'checked at',
        stale: 'this result may be stale',
        loading: 'Reading the session and writing the check…',
        empty: 'Nothing readable in the session yet.',
        errorTitle: 'Check failed',
        retry: 'Retry',
        severity: {
          normal: 'on track',
          risky: 'risky',
          offtrack: 'off track',
        },
        settingsTitle: 'Self-check settings',
        settingsHint: 'These settings apply to this browser only; team defaults live in the plugin config.',
        fieldModel: 'Model for the check',
        fieldModelHint: 'Leave empty to reuse the model this session is actually using.',
        fieldLanguage: 'Answer language',
        fieldLanguageHint: 'auto follows the interface language; zh or en pins it.',
        langAuto: 'Auto (interface)',
        langZh: '中文',
        langEn: 'English',
        fieldPrompt: 'Observer prompt',
        fieldPromptHint: 'Role, focus and tone live here; the five-section output format is fixed so it stays parseable.',
        contract: 'Show the fixed output format',
        restorePrompt: 'Restore default prompt',
        fieldAuto: 'Automatic checks (minutes)',
        fieldAutoHint: 'Leave empty or 0 for off. While the session runs, check on this interval; skipped when nothing new was recorded, so an idle session costs nothing. Only the light updates; no popups.',
        autoPlaceholder: 'off',
        autoMinutes: 'min',
        fieldSections: 'Answer sections',
        fieldSectionsHint: 'These titles are the headings the model must emit; only a section marked "fills the composer" shows the insert button. Saving an empty list restores the defaults.',
        sectionTitlePlaceholder: 'Heading',
        sectionHintPlaceholder: 'What this section should say (optional)',
        insertableLabel: 'Fills the composer',
        addSection: 'Add section',
        removeSection: 'Remove this section',
        restoreSections: 'Restore default sections',
        sectionsEmpty: 'Keep at least one; saving an empty list uses the defaults.',
        autoFailed: 'Automatic check failed; kept the previous result',
        save: 'Save',
        cancel: 'Cancel',
        saved: 'Saved',
        loadingSettings: 'Reading available models and the default prompt…',
        settingsFailed: 'Could not load settings',
        followSession: 'Follow this session',
        errors: {
          'no-route': 'No model route is available: set provider and model together in the plugin config.',
          'not-live': 'This session is neither running nor readable from disk.',
          empty: 'This session has no readable events yet.',
          'empty-output': 'The model returned no text this time. Try again.',
          timeout: 'Timed out before the model answered.',
          aborted: 'The check was cancelled.',
          unauthorized: 'The page is not authorized. Reload it and try again.',
        },
      },
    }

    /** Dictionary for one language, defaulting to Chinese. */
    function dictFor(language) {
      return DICT[language] ?? DICT.zh
    }

    /** Pick the UI language without depending on the locale service's snapshot shape. */
    function pickLanguage(ctx) {
      try {
        const locale = ctx?.get?.('locale')
        const snapshot = locale?.getLocale?.()
        const id = snapshot?.id ?? snapshot?.locale ?? snapshot?.language
        if (typeof id === 'string' && id !== '') return id.toLowerCase().startsWith('zh') ? 'zh' : 'en'
      } catch {
        // fall through to the browser preference
      }
      const hint = typeof navigator === 'object' && navigator !== null ? String(navigator.language ?? '') : ''
      return hint.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    }

    /** The client session list store, when this shell exposes one. */
    function safeSessionList(ctx) {
      try {
        const list = ctx?.get?.('sessions')?.list
        if (list !== undefined && list !== null
          && typeof list.subscribe === 'function' && typeof list.getSnapshot === 'function') {
          return list
        }
      } catch {
        // a shell without the session list keeps the button static
      }
      return null
    }

    function readStored(key) {
      try {
        return window.localStorage.getItem(key)
      } catch {
        return null
      }
    }

    function writeStored(key, value) {
      try {
        if (value === null) window.localStorage.removeItem(key)
        else window.localStorage.setItem(key, value)
      } catch {
        // private mode or a storage quota keeps the value in memory only
      }
    }

    function readStoredPosition() {
      const raw = readStored(POS_KEY)
      if (raw === null) return null
      try {
        const parsed = JSON.parse(raw)
        if (Number.isFinite(parsed?.left) && Number.isFinite(parsed?.top)) {
          return { left: parsed.left, top: parsed.top }
        }
      } catch {
        // ignore a corrupt entry
      }
      return null
    }

    function readStoredSettings() {
      const empty = { provider: '', model: '', language: 'auto', prompt: '', autoCheckMs: 0, sections: [] }
      const raw = readStored(SETTINGS_KEY)
      if (raw === null) return empty
      try {
        const parsed = JSON.parse(raw)
        return {
          provider: typeof parsed?.provider === 'string' ? parsed.provider : '',
          model: typeof parsed?.model === 'string' ? parsed.model : '',
          language: parsed?.language === 'zh' || parsed?.language === 'en' ? parsed.language : 'auto',
          prompt: typeof parsed?.prompt === 'string' ? parsed.prompt : '',
          autoCheckMs: Number.isFinite(parsed?.autoCheckMs) && parsed.autoCheckMs >= 60000
            ? Math.min(Math.round(parsed.autoCheckMs), 720 * 60000)
            : 0,
          sections: Array.isArray(parsed?.sections)
            ? parsed.sections
              .filter(section => section !== null && typeof section === 'object'
                && typeof section.id === 'string' && section.id !== ''
                && typeof section.title === 'string' && section.title !== '')
              .map(section => ({
                id: section.id,
                title: section.title,
                hint: typeof section.hint === 'string' ? section.hint : '',
                insertable: section.insertable === true,
              }))
              .slice(0, 8)
            : [],
        }
      } catch {
        return empty
      }
    }

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

    const store = {
      state: {
        status: 'idle',
        open: false,
        view: 'result',
        sessionId: null,
        data: null,
        error: null,
        errorCode: null,
        startedAt: 0,
        finishedAt: 0,
        note: '',
        catalog: null,
        catalogState: 'idle',
        catalogError: '',
        settings: readStoredSettings(),
      },
      pos: readStoredPosition(),
      draft: { provider: '', model: '', language: 'auto', prompt: '', autoMinutes: '', sections: [] },
      sectionSeq: 0,
      inserters: new Set(),
      triggerEl: null,
      listeners: new Set(),
    }

    function setState(patch) {
      store.state = { ...store.state, ...patch }
      for (const listener of [...store.listeners]) listener()
    }

    function setPos(next) {
      store.pos = next
      writeStored(POS_KEY, next === null ? null : JSON.stringify(next))
      for (const listener of [...store.listeners]) listener()
    }

    function saveSettings(next) {
      writeStored(SETTINGS_KEY, JSON.stringify(next))
      setState({ settings: next })
    }

    function subscribe(listener) {
      store.listeners.add(listener)
      return () => store.listeners.delete(listener)
    }

    function useStore() {
      return React.useSyncExternalStore(subscribe, () => store.state, () => store.state)
    }

    async function fetchJson(url, init) {
      const response = await fetch(url, init)
      let payload = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }
      if (!response.ok || payload === null || payload.ok !== true) {
        const message = payload?.error?.message ?? `HTTP ${response.status}`
        throw {
          code: payload?.error?.code ?? 'failed',
          message: typeof message === 'string' ? message : `HTTP ${response.status}`,
        }
      }
      return payload.value
    }

    /** Ask the Host for the default prompt, the fixed contract and the model catalogue. */
    async function loadCatalog(language) {
      setState({ catalogState: 'loading', catalogError: '' })
      try {
        const query = language === 'en' ? '?language=en' : '?language=zh'
        const value = await fetchJson(`${SETTINGS_ROUTE}${query}`, {
          method: 'GET',
          headers: { 'x-dsh-compass': '1' },
        })
        setState({ catalog: value, catalogState: 'ready' })
        return value
      } catch (error) {
        setState({ catalogState: 'failed', catalogError: String(error?.message ?? error) })
        return null
      }
    }

    function classifyFailure(error) {
      if (error?.name === 'AbortError' || error?.name === 'TimeoutError') return 'timeout'
      return typeof error?.code === 'string' ? error.code : 'failed'
    }

    /** Copy text, returning whether it worked. */
    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        return false
      }
    }

    async function runCheck(sessionId, options = {}) {
      if (typeof sessionId !== 'string' || sessionId === '') return
      const silent = options.silent === true
      const settings = store.state.settings
      const previous = store.state.data
      const previousFinishedAt = store.state.finishedAt
      const sinceSeq = silent ? (previous?.snapshot?.lastSeq ?? 0) : 0
      setState({
        status: 'loading',
        open: silent ? store.state.open : true,
        view: silent ? store.state.view : 'result',
        sessionId,
        data: silent ? previous : null,
        error: null,
        errorCode: null,
        startedAt: Date.now(),
        finishedAt: 0,
      })
      try {
        const value = await fetchJson(ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-dsh-compass': '1' },
          body: JSON.stringify({
            sessionId,
            prompt: settings.prompt,
            language: settings.language === 'auto' ? (store.uiLanguage ?? 'zh') : settings.language,
            provider: settings.provider,
            model: settings.model,
            sections: settings.sections,
            sinceSeq,
          }),
        })
        if (value === null || typeof value !== 'object') throw { code: 'failed', message: 'malformed response' }
        if (value.skipped === true) {
          setState({ status: 'ready', data: previous, error: null, errorCode: null, finishedAt: previousFinishedAt })
          return
        }
        setState({ status: 'ready', data: value, error: null, errorCode: null, finishedAt: Date.now() })
      } catch (error) {
        const code = classifyFailure(error)
        const message = typeof error?.message === 'string' ? error.message : String(error)
        if (silent && previous !== null) {
          setState({
            status: 'ready',
            data: previous,
            error: null,
            errorCode: null,
            finishedAt: previousFinishedAt,
            note: dictFor(store.uiLanguage).autoFailed,
          })
          return
        }
        setState({ status: 'error', error: message, errorCode: code, finishedAt: Date.now() })
      }
    }

    const CSS = `
.ww-trigger {
  position: relative;
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; padding: 0; margin: 0;
  border: 1px solid transparent; border-radius: 8px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  cursor: pointer; transition: background 120ms ease, color 120ms ease;
}
.ww-trigger:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
}
.ww-trigger[data-busy='true'] { color: var(--dsw-alias-brand-primary); }
.ww-trigger[data-ready='true'] { color: var(--dsw-alias-brand-primary); }
.ww-trigger[data-running='true'] { color: var(--dsw-alias-brand-primary); }
.ww-trigger[data-severity='normal'] { color: var(--dsw-alias-state-success-primary); }
.ww-trigger[data-severity='risky'] { color: var(--dsw-alias-state-warn-primary); }
.ww-trigger[data-severity='offtrack'] { color: var(--dsw-alias-state-error-primary); }
.ww-trigger:disabled { cursor: default; opacity: .55; }
.ww-trigger svg { display: block; }
.ww-dot {
  position: absolute; top: 3px; right: 3px;
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1);
  animation: ww-pulse 1.8s ease-in-out infinite;
}
.ww-dot[data-severity='normal'] { background: var(--dsw-alias-state-success-primary); }
.ww-dot[data-severity='risky'] { background: var(--dsw-alias-state-warn-primary); }
.ww-dot[data-severity='offtrack'] { background: var(--dsw-alias-state-error-primary); }
@keyframes ww-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
.ww-spin { animation: ww-spin 1s linear infinite; transform-origin: 50% 50%; }
@keyframes ww-spin { to { transform: rotate(360deg); } }

.ww-panel {
  position: fixed; right: 20px; top: 68px; z-index: 60;
  pointer-events: auto;
  width: min(460px, calc(100vw - 40px));
  max-height: min(60vh, 580px);
  display: flex; flex-direction: column;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 18px 48px rgba(0,0,0,.28);
  overflow: hidden;
  font-size: 13px; line-height: 1.6;
}
.ww-head {
  display: flex; align-items: flex-start; gap: 8px; flex: 0 0 auto;
  padding: 12px 12px 10px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  cursor: grab; user-select: none; touch-action: none;
}
.ww-panel[data-dragging='true'] .ww-head { cursor: grabbing; }
.ww-head-text { flex: 1 1 auto; min-width: 0; }
.ww-title { font-size: 14px; font-weight: 600; }
.ww-sub { color: var(--dsw-alias-label-secondary); font-size: 11.5px; margin-top: 2px; }
.ww-icon {
  flex: 0 0 auto; width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary);
  cursor: pointer; padding: 0;
}
.ww-icon:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.ww-icon:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.ww-icon[data-active='true'] { color: var(--dsw-alias-brand-primary); }
.ww-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 9px 14px 0; flex: 0 0 auto; }
.ww-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 2px 8px; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap;
}
.ww-chip b { color: var(--dsw-alias-label-primary); font-weight: 600; }
.ww-chip[data-tone='run'] b { color: var(--dsw-alias-state-success-primary); }
.ww-chip[data-tone='fail'] b { color: var(--dsw-alias-state-error-primary); }
.ww-chip[data-tone='stale'] { color: var(--dsw-alias-state-warn-primary); }
.ww-chip[data-tone='normal'] b { color: var(--dsw-alias-state-success-primary); }
.ww-chip[data-tone='risky'] b { color: var(--dsw-alias-state-warn-primary); }
.ww-chip[data-tone='offtrack'] b { color: var(--dsw-alias-state-error-primary); }
.ww-body { padding: 10px 14px 12px; overflow: auto; flex: 1 1 auto; min-height: 0; }
.ww-text { white-space: pre-wrap; word-break: break-word; margin: 0; font: inherit; }
.ww-sec { margin-bottom: 12px; }
.ww-sec:last-child { margin-bottom: 0; }
.ww-sec-title { font-size: 11.5px; font-weight: 600; color: var(--dsw-alias-label-secondary); letter-spacing: .02em; }
.ww-sec-body { white-space: pre-wrap; word-break: break-word; }
.ww-sec[data-kind='correction'] {
  border: 1px solid var(--dsw-alias-border-l2); border-left: 3px solid var(--dsw-alias-state-warn-primary);
  border-radius: 8px; padding: 8px 10px; background: var(--dsw-alias-bg-layer-2);
}
.ww-sec[data-kind='correction'] .ww-sec-title { color: var(--dsw-alias-state-warn-primary); }
.ww-sec-actions { margin-top: 8px; display: flex; gap: 8px; }
.ww-loading { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); }
.ww-error { color: var(--dsw-alias-state-error-primary); white-space: pre-wrap; word-break: break-word; }
.ww-error-detail { color: var(--dsw-alias-label-secondary); font-size: 11.5px; margin-top: 6px; word-break: break-word; }
.ww-field { margin-bottom: 12px; }
.ww-field-label { font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.ww-field-hint { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; margin-top: 3px; }
.ww-inline-row { display: flex; align-items: center; gap: 8px; }
.ww-inline-row .ww-select { width: 96px; flex: 0 0 auto; }
.ww-inline-unit { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.ww-section-row {
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  padding: 6px 8px; margin-bottom: 6px; background: var(--dsw-alias-bg-layer-2);
}
.ww-row-head { display: flex; align-items: center; gap: 6px; }
.ww-row-head .ww-select { flex: 1 1 auto; }
.ww-icon-btn {
  flex: 0 0 auto; width: 24px; height: 24px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  cursor: pointer; font-size: 14px; line-height: 1;
}
.ww-icon-btn:hover { color: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.ww-check {
  display: flex; align-items: center; gap: 6px;
  margin-top: 6px; font-size: 11px; color: var(--dsw-alias-label-secondary); cursor: pointer;
}
.ww-check input { margin: 0; }
.ww-select, .ww-input {
  width: 100%; box-sizing: border-box;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px;
  padding: 5px 8px; font: inherit; font-size: 12px; line-height: 1.5;
}
.ww-input { min-height: 120px; resize: vertical; }
.ww-select:focus-visible, .ww-input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.ww-details { margin-top: 6px; font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.ww-details pre {
  white-space: pre-wrap; word-break: break-word;
  background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px; padding: 8px; margin: 6px 0 0; font-size: 11px; line-height: 1.55;
}
.ww-details summary { cursor: pointer; }
.ww-foot {
  display: flex; align-items: center; gap: 8px; justify-content: flex-end; flex: 0 0 auto;
  padding: 9px 14px; border-top: 1px solid var(--dsw-alias-border-l1);
  color: var(--dsw-alias-label-secondary); font-size: 11px;
}
.ww-note { margin-right: auto; color: var(--dsw-alias-state-success-primary); }
.ww-btn {
  height: 26px; padding: 0 10px; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2); background: transparent;
  color: var(--dsw-alias-label-primary); cursor: pointer; font-size: 12px;
}
.ww-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.ww-btn:disabled { opacity: .5; cursor: default; }
.ww-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.ww-btn[data-active='true'] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
`

    /** Pulse/radar glyph used by the trigger; `spinning` swaps the ring for a spinner arc. */
    function Glyph({ spinning }) {
      if (spinning) {
        return h('svg', { width: 16, height: 16, viewBox: '0 0 20 20', 'aria-hidden': true },
          h('circle', {
            className: 'ww-spin',
            cx: 10, cy: 10, r: 7,
            fill: 'none', stroke: 'currentColor', strokeWidth: 2,
            strokeLinecap: 'round', strokeDasharray: '30 14',
          }))
      }
      return h('svg', {
        width: 16, height: 16, viewBox: '0 0 20 20', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M3 10h3l2-4.5L11 15l2-5h4' }),
        h('circle', { cx: 10, cy: 10, r: 8.3, opacity: 0.35 }))
    }

    /** Local clock for the "checked at" chip. */
    function clockOf(timestamp) {
      try {
        return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      } catch {
        return ''
      }
    }

    /** Composer-toolbar button: starts a check, and publishes the composer insertion action. */
    function Trigger(props) {
      const language = props.__language ?? 'zh'
      const dict = DICT[language] ?? DICT.zh
      const store_ = useStore()
      const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
      const sessionList = props.__sessions

      // Publish "insert into the composer" for the panel: this slot owns the composer actions.
      React.useEffect(() => {
        const actions = props.inputActions
        if (actions === undefined || actions === null) return undefined
        const inserter = text => {
          try {
            const span = actions.captureInsertion?.()
            if (span !== undefined && actions.insertText?.(text, span) === true) return true
          } catch {
            // fall through to the unavailable path
          }
          return false
        }
        store.inserters.add(inserter)
        return () => {
          store.inserters.delete(inserter)
        }
      }, [props.inputActions])

      const subscribeRunning = React.useCallback(
        callback => (sessionList === null ? () => {} : sessionList.subscribe(callback)),
        [sessionList],
      )
      const readRunning = React.useCallback(() => {
        if (sessionList === null || sessionId === '') return false
        try {
          return Boolean(sessionList.getSnapshot()?.byId?.[sessionId]?.running)
        } catch {
          return false
        }
      }, [sessionList, sessionId])
      const running = React.useSyncExternalStore(subscribeRunning, readRunning, readRunning)

      // A panel showing another session's check must not act as this session's panel.
      React.useEffect(() => {
        const shown = store.state.sessionId
        if (store.state.open === true && shown !== null && sessionId !== '' && shown !== sessionId) {
          setState({ open: false, view: 'result' })
        }
      }, [sessionId])

      const busy = store_.status === 'loading'
      const forThisSession = store_.sessionId === sessionId
      const showing = store_.open === true && forThisSession
      const hasResult = forThisSession && (store_.status === 'ready' || store_.status === 'error')
      const severity = forThisSession && store_.data !== null ? store_.data.severity ?? null : null
      const label = busy && forThisSession ? dict.buttonBusy : dict.button
      const severityLabel = severity === null ? '' : ` · ${dict.severity[severity] ?? severity}`
      const title = running ? `${label}${severityLabel} · ${dict.running}` : `${label}${severityLabel} — ${dict.buttonHint}`

      // Automatic checks: while the session runs, refresh on the configured interval. The host
      // skips the model call when nothing new was recorded, so an idle stretch costs nothing.
      const autoCheckMs = store_.settings.autoCheckMs
      React.useEffect(() => {
        if (autoCheckMs <= 0 || sessionId === '' || !running) return undefined
        const timer = setInterval(() => {
          if (store.state.status === 'loading') return
          void runCheck(sessionId, { silent: true })
        }, autoCheckMs)
        return () => clearInterval(timer)
      }, [autoCheckMs, running, sessionId])

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('button', {
          type: 'button',
          className: 'ww-trigger',
          title,
          'aria-label': dict.buttonHint,
          'aria-haspopup': 'dialog',
          'aria-expanded': String(showing),
          'data-busy': String(busy && forThisSession),
          'data-ready': String(hasResult && showing),
          'data-running': String(running),
          'data-severity': severity ?? 'none',
          disabled: sessionId === '',
          onClick: event => {
            store.triggerEl = event.currentTarget
            if (showing && busy) return
            if (showing) {
              setState({ open: false, view: 'result' })
              return
            }
            runCheck(sessionId)
          },
        }, h(Glyph, { spinning: busy && forThisSession }),
        running && !(busy && forThisSession)
          ? h('span', { className: 'ww-dot', 'data-severity': severity ?? 'none', 'aria-hidden': true })
          : null))
    }

    /** Floating, draggable panel with a result view and a settings view. */
    function Panel(props) {
      const state = useStore()
      const language = props.__language ?? 'zh'
      const dict = DICT[language] ?? DICT.zh
      const [copied, setCopied] = React.useState('idle')
      const [, forceTick] = React.useState(0)
      const closeRef = React.useRef(null)
      const panelRef = React.useRef(null)
      const promptRef = React.useRef(null)
      const dragState = React.useRef(null)

      React.useEffect(() => {
        if (state.open !== true || state.status !== 'loading') return undefined
        const timer = setInterval(() => forceTick(value => value + 1), 500)
        return () => clearInterval(timer)
      }, [state.open, state.status])

      // Bubble-phase, non-capturing: the host keeps its own Escape handling.
      React.useEffect(() => {
        if (state.open !== true) return undefined
        const onKey = event => {
          if (event.defaultPrevented) return
          if (event.key !== 'Escape' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          if (state.view === 'settings') {
            setState({ view: 'result' })
            return
          }
          const target = event.target
          const typing = target instanceof HTMLElement
            && (target.isContentEditable || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
          if (typing) return
          setState({ open: false })
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [state.open, state.view])

      React.useEffect(() => {
        if (state.open !== true) return undefined
        const target = store.triggerEl
        closeRef.current?.focus?.()
        return () => {
          try {
            target?.focus?.()
          } catch {
            // the trigger is gone with its session
          }
        }
      }, [state.open])

      // Keep a stored position inside the current viewport.
      React.useEffect(() => {
        if (state.open !== true || store.pos === null) return undefined
        const el = panelRef.current
        if (el === null) return undefined
        const rect = el.getBoundingClientRect()
        const left = clamp(store.pos.left, 8, Math.max(8, window.innerWidth - rect.width - 8))
        const top = clamp(store.pos.top, 8, Math.max(8, window.innerHeight - 48))
        if (left !== store.pos.left || top !== store.pos.top) setPos({ left, top })
        return undefined
      }, [state.open])

      React.useEffect(() => {
        if (copied === 'idle') return undefined
        const timer = setTimeout(() => setCopied('idle'), 1600)
        return () => clearTimeout(timer)
      }, [copied])

      React.useEffect(() => {
        if (state.note === '') return undefined
        const timer = setTimeout(() => setState({ note: '' }), 1800)
        return () => clearTimeout(timer)
      }, [state.note])

      React.useEffect(() => {
        if (state.open !== true || state.view !== 'settings') return undefined
        promptRef.current?.focus?.()
        return undefined
      }, [state.open, state.view])

      if (state.open !== true) return null

      /** Write pointer moves straight to the element so dragging tracks the cursor live. */
      const startDrag = event => {
        if (event.button !== 0) return
        if (event.target?.closest?.('button') !== null) return
        const el = panelRef.current
        if (el === null) return
        event.preventDefault()
        const rect = el.getBoundingClientRect()
        const origin = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: rect.width }
        el.style.right = 'auto'
        el.style.left = `${origin.left}px`
        el.style.top = `${origin.top}px`
        el.dataset.dragging = 'true'
        dragState.current = { left: origin.left, top: origin.top }
        const move = moveEvent => {
          const left = clamp(origin.left + moveEvent.clientX - origin.x, 8, Math.max(8, window.innerWidth - origin.width - 8))
          const top = clamp(origin.top + moveEvent.clientY - origin.y, 8, Math.max(8, window.innerHeight - 48))
          el.style.left = `${left}px`
          el.style.top = `${top}px`
          dragState.current = { left, top }
        }
        const up = () => {
          window.removeEventListener('pointermove', move)
          window.removeEventListener('pointerup', up)
          document.body.style.userSelect = ''
          el.dataset.dragging = 'false'
          const final = dragState.current
          dragState.current = null
          if (final !== null) setPos(final)
        }
        document.body.style.userSelect = 'none'
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerup', up)
      }

      const openSettings = async () => {
        const settings = store.state.settings
        const catalogLanguage = settings.language === 'auto' ? language : settings.language
        store.draft = {
          provider: settings.provider,
          model: settings.model,
          language: settings.language,
          prompt: settings.prompt,
          autoMinutes: settings.autoCheckMs > 0 ? String(Math.round(settings.autoCheckMs / 60000)) : '',
          sections: settings.sections.map(section => ({ ...section })),
        }
        setState({ view: 'settings', note: '' })
        const catalog = state.catalog ?? await loadCatalog(catalogLanguage)
        if (catalog !== null) {
          store.draft.prompt = settings.prompt === '' ? catalog.prompt : settings.prompt
          if (store.draft.sections.length === 0 && Array.isArray(catalog.sections)) {
            store.draft.sections = catalog.sections.map(section => ({
              id: section.id,
              title: section.title,
              hint: section.hint ?? '',
              insertable: section.insertable === true,
            }))
          }
          forceTick(value => value + 1)
        }
      }

      const data = state.data
      const snapshot = data?.snapshot
      const now = Date.now()
      const elapsedSeconds = state.status === 'loading'
        ? Math.max(0, Math.round((now - state.startedAt) / 1000))
        : Math.max(0, Math.round(((state.finishedAt || now) - state.startedAt) / 1000))

      const chips = []
      if (state.view === 'result' && snapshot !== undefined && snapshot !== null) {
        chips.push(h('span', {
          key: 'run',
          className: 'ww-chip',
          'data-tone': snapshot.running ? 'run' : 'idle',
        }, h('b', null, snapshot.running ? dict.running : dict.idle)))
        if (snapshot.turn > 0) {
          chips.push(h('span', { key: 'turn', className: 'ww-chip' }, `${dict.turn} `, h('b', null, String(snapshot.turn))))
        }
        chips.push(h('span', { key: 'tools', className: 'ww-chip' }, `${dict.tools} `, h('b', null, String(snapshot.toolCalls ?? 0))))
        if ((snapshot.failures ?? 0) > 0) {
          chips.push(h('span', { key: 'fail', className: 'ww-chip', 'data-tone': 'fail' }, `${dict.failures} `, h('b', null, String(snapshot.failures))))
        }
        if (snapshot.trimmed === true) chips.push(h('span', { key: 'trim', className: 'ww-chip' }, dict.trimmed))
        if (data?.route?.model !== undefined) {
          chips.push(h('span', { key: 'model', className: 'ww-chip' }, h('b', null, String(data.route.model))))
        }
        chips.push(h('span', { key: 'elapsed', className: 'ww-chip' }, `${dict.elapsed} `, h('b', null, `${elapsedSeconds}s`)))
        if (typeof data?.severity === 'string' && dict.severity[data.severity] !== undefined) {
          chips.push(h('span', {
            key: 'severity',
            className: 'ww-chip',
            'data-tone': data.severity,
          }, h('b', null, dict.severity[data.severity])))
        }
        if (state.status === 'ready' && state.finishedAt > 0) {
          chips.push(h('span', { key: 'at', className: 'ww-chip' }, `${dict.generatedAt} `, h('b', null, clockOf(state.finishedAt))))
          if (now - state.finishedAt > 10 * 60 * 1000) {
            chips.push(h('span', { key: 'stale', className: 'ww-chip', 'data-tone': 'stale' }, dict.stale))
          }
        }
      }

      /** One section block; the correction block carries the "fill composer" action. */
      const renderSection = section => {
        const text = String(section.text ?? '')
        return h('div', { className: 'ww-sec', 'data-kind': section.id, key: section.id },
          h('div', { className: 'ww-sec-title' }, section.title ?? section.id),
          h('div', { className: 'ww-sec-body' }, text),
          section.insertable === true && text !== ''
            ? h('div', { className: 'ww-sec-actions' },
              h('button', {
                type: 'button',
                className: 'ww-btn',
                onClick: async () => {
                  const inserters = [...store.inserters]
                  let inserted = false
                  for (const insert of inserters) {
                    if (insert(text) === true) {
                      inserted = true
                      break
                    }
                  }
                  if (inserted) {
                    setState({ note: dict.inserted })
                    return
                  }
                  const copiedOk = await copyText(text)
                  setState({ note: copiedOk ? dict.insertBlocked : dict.copyFailed })
                },
              }, dict.insert))
            : null)
      }

      let body
      if (state.view === 'settings') {
        const catalog = state.catalog
        const draft = store.draft
        const routes = Array.isArray(catalog?.routes) ? catalog.routes : []
        const selected = draft.provider === '' || draft.model === '' ? '' : `${draft.provider}::${draft.model}`
        const modelOptions = [h('option', { key: '', value: '' }, dict.followSession)]
        for (const route of routes) {
          for (const model of route.models ?? []) {
            modelOptions.push(h('option', {
              key: `${route.provider}::${model.id}`,
              value: `${route.provider}::${model.id}`,
            }, `${route.name ?? route.provider} · ${model.name ?? model.id}`))
          }
        }
        body = h('div', null,
          h('div', { className: 'ww-field' },
            h('div', { className: 'ww-field-label' }, dict.fieldModel),
            state.catalogState === 'loading'
              ? h('div', { className: 'ww-field-hint' }, dict.loadingSettings)
              : h('select', {
                className: 'ww-select',
                value: selected,
                onChange: event => {
                  const value = event.target.value
                  if (value === '') {
                    store.draft.provider = ''
                    store.draft.model = ''
                  } else {
                    const [provider, ...rest] = value.split('::')
                    store.draft.provider = provider
                    store.draft.model = rest.join('::')
                  }
                  forceTick(tick => tick + 1)
                },
                disabled: state.catalogState === 'failed',
              }, modelOptions),
            h('div', { className: 'ww-field-hint' }, dict.fieldModelHint)),
          h('div', { className: 'ww-field' },
            h('div', { className: 'ww-field-label' }, dict.fieldLanguage),
            h('select', {
              className: 'ww-select',
              value: draft.language,
              onChange: async event => {
                const next = event.target.value
                const previousDefault = catalog?.prompt ?? ''
                store.draft.language = next
                forceTick(tick => tick + 1)
                if (store.draft.prompt.trim() === previousDefault.trim()) {
                  const fresh = await loadCatalog(next === 'auto' ? language : next)
                  if (fresh !== null) {
                    store.draft.prompt = fresh.prompt
                    forceTick(tick => tick + 1)
                  }
                }
              },
            },
              h('option', { value: 'auto' }, dict.langAuto),
              h('option', { value: 'zh' }, dict.langZh),
              h('option', { value: 'en' }, dict.langEn)),
            h('div', { className: 'ww-field-hint' }, dict.fieldLanguageHint)),
          h('div', { className: 'ww-field' },
            h('div', { className: 'ww-field-label' }, dict.fieldAuto),
            h('div', { className: 'ww-inline-row' },
              h('input', {
                className: 'ww-select',
                type: 'number',
                min: 1,
                max: 720,
                step: 1,
                inputMode: 'numeric',
                placeholder: dict.autoPlaceholder,
                value: store.draft.autoMinutes,
                onChange: event => {
                  store.draft.autoMinutes = event.target.value
                  forceTick(tick => tick + 1)
                },
              }),
              h('span', { className: 'ww-inline-unit' }, dict.autoMinutes)),
            h('div', { className: 'ww-field-hint' }, dict.fieldAutoHint)),
          h('div', { className: 'ww-field' },
            h('div', { className: 'ww-field-label' }, dict.fieldPrompt),
            h('textarea', {
              ref: promptRef,
              className: 'ww-input',
              value: draft.prompt,
              onChange: event => {
                store.draft.prompt = event.target.value
                forceTick(tick => tick + 1)
              },
            }),
            h('div', { className: 'ww-field-hint' }, dict.fieldPromptHint),
            h('details', { className: 'ww-details' },
              h('summary', null, dict.contract),
              h('pre', null, catalog?.contract ?? ''))),
          h('div', { className: 'ww-field' },
            h('div', { className: 'ww-field-label' }, `${dict.fieldSections}`),
            h('div', { className: 'ww-field-hint', style: { marginBottom: 6 } }, dict.fieldSectionsHint),
            store.draft.sections.length === 0
              ? h('div', { className: 'ww-field-hint' }, dict.sectionsEmpty)
              : store.draft.sections.map((row, index) => h('div', { className: 'ww-section-row', key: row.id },
                h('div', { className: 'ww-row-head' },
                  h('input', {
                    className: 'ww-select',
                    placeholder: dict.sectionTitlePlaceholder,
                    value: row.title,
                    onChange: event => {
                      row.title = event.target.value
                      forceTick(tick => tick + 1)
                    },
                  }),
                  h('button', {
                    type: 'button', className: 'ww-icon-btn', title: dict.removeSection,
                    'aria-label': dict.removeSection,
                    onClick: () => {
                      store.draft.sections.splice(index, 1)
                      forceTick(tick => tick + 1)
                    },
                  }, '×')),
                h('input', {
                  className: 'ww-select',
                  style: { marginTop: 4 },
                  placeholder: dict.sectionHintPlaceholder,
                  value: row.hint,
                  onChange: event => {
                    row.hint = event.target.value
                    forceTick(tick => tick + 1)
                  },
                }),
                h('label', { className: 'ww-check' },
                  h('input', {
                    type: 'checkbox',
                    checked: row.insertable === true,
                    onChange: event => {
                      row.insertable = event.target.checked
                      forceTick(tick => tick + 1)
                    },
                  }),
                  h('span', null, dict.insertableLabel)))),
            h('div', { className: 'ww-sec-actions', style: { marginTop: 8, justifyContent: 'flex-end' } },
              h('button', {
                type: 'button', className: 'ww-btn',
                onClick: () => {
                  if (store.draft.sections.length >= 8) return
                  let index = store.sectionSeq + 1
                  while (store.draft.sections.some(section => section.id === `custom-${index}`)) index += 1
                  store.sectionSeq = index
                  store.draft.sections.push({
                    id: `custom-${index}`,
                    title: '',
                    hint: '',
                    insertable: false,
                  })
                  forceTick(tick => tick + 1)
                },
              }, dict.addSection),
              h('button', {
                type: 'button', className: 'ww-btn',
                onClick: () => {
                  const fallback = Array.isArray(state.catalog?.sections) ? state.catalog.sections : []
                  store.draft.sections = fallback.map(section => ({
                    id: section.id,
                    title: section.title,
                    hint: section.hint ?? '',
                    insertable: section.insertable === true,
                  }))
                  forceTick(tick => tick + 1)
                },
              }, dict.restoreSections))),
          h('div', { className: 'ww-sec-actions', style: { justifyContent: 'flex-end' } },
            h('button', {
              type: 'button', className: 'ww-btn',
              onClick: async () => {
                if (state.catalog === null) await loadCatalog(language)
                const current = store.state.catalog
                if (current !== null) {
                  store.draft.prompt = current.prompt
                  forceTick(tick => tick + 1)
                }
              },
            }, dict.restorePrompt)))
      } else if (state.status === 'loading') {
        body = h('div', { className: 'ww-loading' },
          h('svg', { width: 15, height: 15, viewBox: '0 0 20 20', 'aria-hidden': true },
            h('circle', {
              className: 'ww-spin', cx: 10, cy: 10, r: 7, fill: 'none',
              stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeDasharray: '30 14',
            })),
          h('span', null, dict.loading))
      } else if (state.status === 'error') {
        const mapped = state.errorCode === null ? undefined : dict.errors[state.errorCode]
        body = h('div', null,
          h('div', { className: 'ww-error' }, `${dict.errorTitle}: ${mapped ?? state.error ?? ''}`),
          mapped !== undefined && state.error !== null && state.error !== ''
            ? h('div', { className: 'ww-error-detail' }, state.error)
            : null,
          h('div', { style: { marginTop: 8 } },
            h('button', {
              type: 'button', className: 'ww-btn',
              onClick: () => runCheck(state.sessionId),
            }, dict.retry)))
      } else if (data !== null) {
        const sections = Array.isArray(data.sections) ? data.sections : null
        if (sections !== null && sections.length > 0) {
          body = h('div', null, sections.map(section => renderSection(section)))
        } else {
          body = data.summary === '' ? h('div', null, dict.empty) : h('pre', { className: 'ww-text' }, data.summary)
        }
      } else {
        body = h('div', null, dict.empty)
      }

      const footer = state.view === 'settings'
        ? h('div', { className: 'ww-foot' },
          state.catalogState === 'failed'
            ? h('span', { className: 'ww-note' }, `${dict.settingsFailed}: ${state.catalogError}`)
            : null,
          h('button', {
            type: 'button', className: 'ww-btn',
            onClick: () => setState({ view: 'result' }),
          }, dict.cancel),
          h('button', {
            type: 'button', className: 'ww-btn', 'data-active': 'true',
            onClick: () => {
              const draft = store.draft
              const catalogPrompt = state.catalog?.prompt ?? ''
              const catalogSections = Array.isArray(state.catalog?.sections) ? state.catalog.sections : []
              const minutes = Number(draft.autoMinutes)
              const autoCheckMs = Number.isFinite(minutes) && minutes >= 1
                ? Math.min(Math.round(minutes * 60000), 720 * 60000)
                : 0
              const sections = draft.sections
                .map(row => ({
                  id: String(row.id ?? ''),
                  title: String(row.title ?? '').trim(),
                  hint: String(row.hint ?? '').trim(),
                  insertable: row.insertable === true,
                }))
                .filter(row => row.id !== '' && row.title !== '')
              const shape = list => list.map(item => `${item.title}|${item.hint ?? ''}|${item.insertable === true}`).join('\n')
              saveSettings({
                provider: draft.provider,
                model: draft.model,
                language: draft.language,
                prompt: draft.prompt.trim() === catalogPrompt.trim() ? '' : draft.prompt.trim(),
                autoCheckMs,
                sections: sections.length === 0 || shape(sections) === shape(catalogSections) ? [] : sections,
              })
              setState({ view: 'result', note: dict.saved })
            },
          }, dict.save))
        : h('div', { className: 'ww-foot' },
          state.note !== '' ? h('span', { className: 'ww-note' }, state.note) : null,
          data !== null && state.status === 'ready'
            ? h('button', {
              type: 'button', className: 'ww-btn',
              onClick: async () => {
                const ok = await copyText(String(data.summary ?? ''))
                setCopied(ok ? 'done' : 'failed')
              },
            }, copied === 'done' ? dict.copied : copied === 'failed' ? dict.copyFailed : dict.copy)
            : null,
          h('button', {
            type: 'button', className: 'ww-btn',
            disabled: state.status === 'loading',
            onClick: () => runCheck(state.sessionId),
          }, dict.refresh))

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('section', {
          ref: panelRef,
          className: 'ww-panel',
          role: 'region',
          'aria-label': dict.title,
          'aria-busy': String(state.status === 'loading'),
          style: store.pos === null
            ? undefined
            : { left: `${store.pos.left}px`, top: `${store.pos.top}px`, right: 'auto' },
        },
          h('div', {
            className: 'ww-head',
            title: dict.dragHint,
            onPointerDown: startDrag,
            onDoubleClick: () => setPos(null),
          },
            h('div', { className: 'ww-head-text' },
              h('div', { className: 'ww-title' }, state.view === 'settings' ? dict.settingsTitle : dict.title),
              h('div', { className: 'ww-sub' }, state.view === 'settings' ? dict.settingsHint : dict.subtitle)),
            h('button', {
              type: 'button', className: 'ww-icon', title: dict.settings, 'aria-label': dict.settings,
              'data-active': String(state.view === 'settings'),
              onClick: () => {
                if (state.view === 'settings') setState({ view: 'result' })
                else void openSettings()
              },
            }, h('svg', { width: 15, height: 15, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true },
              h('circle', { cx: 10, cy: 10, r: 2.6 }),
              h('path', {
                d: 'M10 2.6v2.2M10 15.2v2.2M2.6 10h2.2M15.2 10h2.2M4.8 4.8l1.6 1.6M13.6 13.6l1.6 1.6M15.2 4.8l-1.6 1.6M6.4 13.6l-1.6 1.6',
                strokeLinecap: 'round',
              }))),
            h('button', {
              type: 'button', className: 'ww-icon', title: dict.close, 'aria-label': dict.close,
              ref: closeRef,
              onClick: () => setState({ open: false, view: 'result' }),
            }, h('svg', { width: 14, height: 14, viewBox: '0 0 14 14', 'aria-hidden': true },
              h('path', {
                d: 'M2 2l10 10M12 2L2 12', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round',
              })))),
          chips.length > 0 ? h('div', { className: 'ww-chips' }, chips) : null,
          h('div', { className: 'ww-body', 'aria-live': state.status === 'loading' ? 'polite' : 'off' }, body),
          footer))
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const language = pickLanguage(ctx)
        store.uiLanguage = language
        const sessionList = safeSessionList(ctx)
        const TriggerEntry = props => h(Trigger, { ...props, __language: language, __sessions: sessionList })
        const PanelEntry = props => h(Panel, { ...props, __language: language })

        ctx.effect(function* () {
          yield ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
            name: 'conversation.input.right',
            id: BUTTON_ID,
            order: 5,
            // A session-scope slot passes its session identity here, not as a plain prop.
            inject: sessionId => ({ sessionId }),
          }, TriggerEntry))
          yield ctx.slots.inject('shell.overlay', () => ctx.slots.register({
            name: 'shell.overlay',
            id: PANEL_ID,
            order: 60,
          }, PanelEntry))
        }, 'compass: slot registrations')
      },
    }
  },
})
