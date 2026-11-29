# Compass

**[中文说明 →](DETAIL.zh.md)** · English

A button beside the composer that asks a **second, side-channel model call** to check the session:
what it is doing, how far it got, whether it looks off track, what problems it hit, and — when it is
off track — a correction you can put into the composer with one click.

The running turn is never touched: the call appends no session events, starts no new turn, and
cancels nothing. The result appears in a floating panel you can drag, close, refresh, or copy.

## Use it

1. With a session open, click the pulse icon at the right of the composer tool row.
2. Read the sections — 正在做什么 / 进度与下一步 / 是否跑偏 / 遇到的问题 — plus the facts read from
   the log: running state, turn, tool calls, failures, model, elapsed time, and when the check was
   produced.
3. When the observer is not satisfied, the section marked insertable (纠正建议 by default) appears.
   Its button inserts that text straight into the composer at the caret; nothing is sent until you
   send it yourself.
4. The icon colour follows the last verdict: **green** on track, **amber** risky, **red** off track.
   Before the first check it keeps the neutral accent colour.
5. Drag the title bar to move the panel (position is remembered per browser). Double-click the title
   bar to snap it back to the top-right.

## Settings

The gear in the title bar opens the settings view:

| Setting | Meaning |
| --- | --- |
| **Model for the check** | Pick a registered provider/model for the observer call, or leave it on *follow this session*. |
| **Answer language** | `auto` follows the interface language; `中文` or `English` pins it. |
| **Automatic checks (minutes)** | Type any number of minutes; empty or 0 is off. It runs **only while the session runs**, and the host skips the model call when nothing new was recorded, so an idle stretch costs nothing. Only the icon colour and an open panel update — no popups. |
| **Observer prompt** | The instruction body (role, focus, tone). The generated output contract is shown read-only below it and is always appended, so the answer stays parseable. |
| **Answer sections** | Add, rename, reorder by removal/re-add, and mark which section fills the composer. The list is per browser; saving an unchanged list keeps following the built-in defaults. |

Settings are stored in this browser (`localStorage`). A config `prompt` sets the default body for
everyone; the panel editor overrides it per browser.

## Sections

The sections are editable in the panel's settings. For a team-wide default, replace the built-in five
from the profile's `cordis.patch.yml`. `insertable: true` marks the section whose button fills the
composer:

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

Malformed entries are dropped; an empty or invalid list falls back to the built-in sections. The
answer always ends with a hidden severity marker (`[[severity:normal|risky|offtrack]]`) that drives
the icon colour and is stripped from the displayed text.

## Limitations

- Each check costs one extra model request (input: a capped tail of the transcript; output: at most
  `maxOutputTokens`). It is billed like any other model call.
- The observer reads the **committed** session log, so the last few seconds of a step that is still
  streaming may be missing; the panel reports the read position instead of pretending otherwise.
- The summary is another model's inference over an excerpt. Treat 是否跑偏 as a hint, not a verdict.
- Automatic checks run only while the page is open and the session is running.
- The panel lives only in the current page: it disappears on reload. Only the position and the
  settings are remembered, and there is no history of past checks.
- Host behaviour hides the whole composer tool row while an `activity` occupant such as voice input
  is active; this button goes with it.

## Configuration

Optional loader fields on the `compass` row in `cordis.patch.yml`:

| Field | Default | Meaning |
| --- | --- | --- |
| `provider` | session route | Provider route for the observer call; must be set together with `model`. |
| `model` | session route | Model id for the observer call. |
| `language` | `auto` | `auto` follows the latest human turn; `zh` / `en` force the answer language. |
| `prompt` | built-in | Default instruction body; the panel editor overrides it per browser. |
| `instructions` | empty | Extra requirement appended after the generated contract. |
| `sections` | built-in | Section list; see above. |
| `reasoningEffort` | `low` | Reasoning effort for the call; the lowest advertised effort is used when this is unset. |
| `maxInputBytes` | `40000` | Transcript budget in UTF-8 bytes; the oldest lines are dropped first. |
| `maxOutputTokens` | `2000` | Output cap for the observer call (reasoning tokens count). |
| `timeoutMs` | `60000` | End-to-end deadline for one check. |
| `tailEvents` | `60` | Number of readable log events taken from the end of the session. |

Without `provider`/`model` the plugin uses the route recorded by the session's most recent request,
then the global default model selection.

## Surface

- Host, `POST /api/dsh-compass/summarize`: accepts
  `{ sessionId, prompt?, language?, provider?, model?, sections?, sinceSeq? }` with a JSON content type and the
  `x-dsh-compass: 1` header. Returns
  `{ ok: true, value: { summary, sections, severity, language, route, elapsedMs, snapshot } }`, or
  `value: { skipped: true, reason: 'no-new-events' }` when `sinceSeq` already covers the log.
- Host, `GET /api/dsh-compass/settings?language=zh|en`: the default prompt body, the generated
  contract, the section list, and the registered provider/model catalogue for the picker.
- Client: one compact button in `conversation.input.right` (the session identity arrives through the
  registration's `inject`, and the composer insertion action through `inputActions`) and a draggable
  panel in `shell.overlay`.
