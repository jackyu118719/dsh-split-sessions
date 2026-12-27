# dsh-split-sessions

A DeepSeek Harness (DSH) plugin that adds a **双栏会话 / Split sessions**
entry to the sidebar. Its main page shows the two most recently updated
ordinary conversations side by side.

## Features

- Each column is the shared DSH conversation content in its embedded form:
  the chat transcript, streaming replies, composer, attachments, model and
  permission controls, scrolling, and the rest of the normal conversation
  behaviour all work independently in the two columns.
- The column header's picker swaps that column to another session. Choosing
  the session already shown in the other column swaps the two columns.
- Each column has its own view tabs (对话 / 轨迹 / 技能): switching one
  column's tab changes only that column's view.
- **单栏打开 / Open single view** opens that column's session in the normal
  conversation page.
- In the ordinary single-column conversation, a **双栏 / Split view** button in
  the top-right header utilities opens the split-sessions page directly.
- Each column shows the built-in **会话面板 / session panel** toggle directly
  left of **单栏打开**. In the normal single-column conversation header the
  same toggle is placed directly left of the **更多操作** ellipsis. Both
  placements drive the stock session-panel state.
- Hidden subagent/side conversations and blank sessions are not selected as
  the default pair.
- The top stack is compact: the 双栏会话 heading and hint are omitted, the
  pane header is 30px, and the view-tabs row is 24px. The two columns are
  separated by a 10px almost-transparent divider.
- The normal conversation title-bar actions (rename, fork, etc.) are not
  duplicated inside the columns; use **单栏打开** for that full view.
- An integrated **top-center clock** shows local time as 24-hour `HH:MM:SS`
  in 30px type. It stays centered whether the sidebar is expanded or
  collapsed and on every main page.
- An integrated **system-performance readout** lives in the top-right (split
  page bar, conversation header, and the top-right corner of other main
  panels). It has CPU and memory ring gauges, a 24-second download-speed
  sparkline, and a usage bar for every connected disk (for example
  Macintosh HD and attached volumes). It refreshes about once a second; upload
  speed is not shown. The Host samples locally and serves the snapshot from
  `GET /api/split-sessions/system-monitor`; nothing leaves the machine. The
  memory percentage follows Activity Monitor's **Memory Used** definition:
  total RAM minus free pages and the reclaimable file-backed cache.
- A small **余额 / Balance** readout sits immediately to the right of the
  signed-in account name at the bottom-left. It sums recharged and granted
  wallets from the account balance API, uses the wallet currency symbol, and
  refreshes every 10 minutes (with a first read on load). It is hidden while
  the sidebar is a narrow icon rail or signed out. Clicking it opens the
  DeepSeek top-up page in a new browser tab.
- Clock and performance display are part of this bundle. Separate
  `sidebar-clock` or `system-monitor` plugins are not required.
- The plugin does not save conversation data or send anything off the machine.

## Requirements

DeepSeek Harness `0.4.0-alpha.2` (desktop/web composition). The manifest declares
`engines.dsh: ^0.4.0-alpha.2`.

## Install

Use **Plugins → add plugin** and enter the GitHub repository URL:

```
https://github.com/jackyu118719/dsh-split-sessions
```

Or from a DSH CLI profile:

```sh
dsh plugin --profile <profile> add https://github.com/jackyu118719/dsh-split-sessions
```

Enable **Split sessions / 双栏会话**, then open **双栏会话** from the sidebar.
No configuration is required.

## Files

| File | Purpose |
| --- | --- |
| `cordis.patch.yml` | Inserts the bundle's one plugin row. |
| `index.js` | Host half: local performance sampling and the `/api/split-sessions/system-monitor` JSON route. |
| `client.js` | Browser half: sidebar entry, split panel, session bindings, embedded conversation content, centered clock, graphical performance monitor, and the DeepSeek balance badge beside the account name. |
| `locale/*.json` | Plugin Manager title and description. |
| `icon.svg` | Plugin Manager artwork. |

## Licence

[MIT](./LICENSE)
