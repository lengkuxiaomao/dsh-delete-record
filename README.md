# dsh-plugin-delete-conversation

A DeepSeek Harness (DSH) plugin that permanently deletes **one** conversation from the sidebar, with a real modal confirmation and full local cleanup. It is a fusion of the MIT-licensed [Amano-Natsuki/dsh-session-delete](https://github.com/Amano-Natsuki/dsh-session-delete) cleanup code with a newer DSH 0.3 confirmation flow.

中文说明见下方。

## What it does

- Adds **Delete conversation…** to the session context menu (⋯ / right click) in DSH 0.3.
- Opens a modal confirmation showing the conversation title, that deletion is irreversible, and a preview from the host:
  - how many **agent child sessions** will be deleted with the parent (and how many are running),
  - how many ordinary **fork child sessions** will be kept.
- On confirm, stops running work, retires the in-memory Agent, then removes:
  - the JSONL session-log directory (all format generations),
  - the `session_projcache` row,
  - spill files under the temporary directory,
  - workspace accounting (`sessionIds`), archive and pin entries,
  - the session's localStorage keys in the browser.
- Waits/retries briefly if a live writer still holds a file. Anything still locked is journaled and reaped at next start.
- The conversation currently shown in the main view can also be deleted; the host stops its running work first.
- Ordinary blank placeholders have no delete entry.
- Uses an accessible dialog (focus is on Cancel, Escape and mask close, Tab stays in the dialog, described-by text and status/alert roles) and eight UI languages: zh, en, ja, es, fr, de, ru, pt.

## Requirements

- DSH Desktop **0.3.0-rc.2 or newer 0.3.x** (`engines.dsh: ^0.3.0-rc.2`; full delete flow verified on 0.3.0-rc.2, authenticated route and preview verified on 0.3.0-rc.4).
- JSONL session persistence (the default desktop backend).
- No peer dependencies.

## Install

The package is a normal DSH bundle (`dsh.bundle.patch`). From **Plugins → Add plugin**, paste:

```
https://github.com/lengkuxiaomao/dsh-plugin-delete-conversation
```

The plugin is intentionally not yet published to npm. With DSH CLI, install from the repository pinned to a commit:

```
dsh plugin --profile desktop add "github:lengkuxiaomao/dsh-plugin-delete-conversation#<commit>"
```

## Fusion changes over upstream 1.1.0

- New DSH 0.3 `contextMenus` entry and a full modal confirmation (instead of the legacy inline two-step menu item).
- The host HTTP route uses DSH WebServer's admission (`auth: "required"` with an owner-Peer check); the browser sends same-origin credentials, and the explicit same-origin/cross-site guard remains as defense in depth.
- DSH 0.3 compatibility: live Agents are retired through their exact Agent-loop lifecycle effect before removal. This cancels the turn, waits for quiescence, closes the write handle, and detaches Agent/Session — the store-level detach is kept only as a fallback.
- Preview data is shown inside the modal; the eight-language dictionary covers the new flow.
- Adds a plugin manifest patch (`cordis.patch.yml`), plugin-page metadata and icon, and package `engines.dsh`.

## Known limits

- Deletion is permanent; there is no recycle bin.
- Shared attachments, references inside other conversations, and scheduled tasks targeting this session are not removed.
- Other ordinary forks stay; their `parentSession` field may dangle (DSH tolerates this for non-subagent origins).
- Deep integration with DSH 0.3 internals (Cordis registry, Agent lifecycle effect, SessionStore, WorkspaceRegistry); re-test after upgrading DSH.
- JSONL layout only (uses the JSONL root layout for paths).

## Tests

```bash
npm test
```

The host tests run against temporary directories and a mock Cordis context. The browser tests run the real `lib/client.js` in a minimal React/browser stand-in.

## License

MIT. Original work Copyright (c) 2026 Natsuki (Amano-Natsuki/dsh-session-delete); fusion changes by its contributors. See [LICENSE](LICENSE).

---

# 中文说明

在侧栏会话右键菜单中增加 **删除对话…**；弹窗确认后永久删除这一条对话。

- 确认框会显示会话标题、不可恢复提示，以及 Host 返回的预览：将一并删除的 Agent 子会话数量（含运行中数量）和会保留的普通 fork 数量。
- 确认后停止活动、退役内存中的 Agent，删除日志目录、投影缓存、spill 临时文件，清理 workspace 成员记录、归档/置顶集合和浏览器 localStorage。
- 当前主视图打开的对话也可以删除（会先停止其中运行中的工作）。
- 空白占位不显示删除入口。
- Host HTTP 路由已接入 DSH WebServer 准入（`auth: "required"`，仅 owner Peer 可调用），前端请求会携带同源凭据。
- 已适配 DSH Desktop `0.3.0-rc.2` 及更新的 `0.3.x`（完整删除流程实测于 rc.2，路由准入与弹窗预览验证于 rc.4），仅支持 JSONL 持久化后端。
- 共享附件、其他会话里的引用和指向该会话的定时任务不会清理；删除不可撤销。

本插件基于 Amano-Natsuki 的 MIT 项目做融合：保留了它完整的清理/重试/journal 设计，换用 DSH 0.3 的 contextMenus + 弹窗确认，并修复了 0.3 路由认证与内存 Agent 退役。
