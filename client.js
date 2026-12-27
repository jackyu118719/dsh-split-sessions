/**
 * Browser half of the split-sessions bundle.
 *
 * Adds a sidebar page whose central panel presents the two most recently
 * updated sessions in two columns. Each column binds one of the standard
 * Conversation Content occurrences to its own SessionReference, so the stock
 * transcript, streaming replies, composer, attachments, model controls and
 * scrolling are reused for both panes instead of being reimplemented here.
 */
window.__ModuleLoader__.load({
  id: 'dsh-split-sessions',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement

    /** Locale namespace owned by this plugin. */
    const NS = 'splitSessions'
    /** Keyed main-panel id and the matching sidebar entry id. */
    const PANEL_ID = 'split-sessions'

    // Available once apply() runs; slot components read it through closures.
    let services = null

    const dictionaries = {
      en: {
        entry: 'Split sessions',
        title: 'Split sessions',
        hint: 'The two most recently updated conversations, side by side.',
        choose: 'Session shown in this column',
        single: 'Open single view',
        openSplit: 'Split view',
        openSplitHint: 'Open split sessions',
        running: 'Running',
        loading: 'Loading session…',
        needTwo: 'No second recent session yet',
        empty: 'No recent conversation to show yet',
        emptyHint: 'Start a conversation from the sidebar, then come back here.',
        unavailable: 'This session could not be opened.',
        views: 'Conversation views',
        monitorLabel: 'System performance',
        cpu: 'CPU',
        memory: 'Memory',
        disks: 'Disks',
        downWindow: 'Download (last 24s)',
        load: 'Load',
        monitorLoading: 'Reading system stats…',
        monitorUnavailable: 'System stats unavailable',
        clockLabel: 'Current time',
        balanceLabel: 'Balance',
        balanceLoading: 'loading…',
        balanceSignedOut: 'not signed in',
        balanceUnavailable: 'unavailable',
        balanceRecharge: 'Recharged',
        balanceBonus: 'Grant',
        balanceUpdated: 'refreshes every 10 min',
        balanceTopUpHint: 'Open the top-up page',
      },
      zh: {
        entry: '双栏会话',
        title: '双栏会话',
        hint: '最近更新的两个会话，左右并排显示。',
        choose: '这一栏显示的会话',
        single: '单栏打开',
        openSplit: '双栏',
        openSplitHint: '打开双栏会话',
        running: '运行中',
        loading: '正在加载会话…',
        needTwo: '还没有第二个最近会话',
        empty: '还没有可展示的最近会话',
        emptyHint: '先从侧边栏开始一次会话，再回来这里看看。',
        unavailable: '这个会话暂时无法打开。',
        views: '会话视图',
        monitorLabel: '系统性能',
        cpu: 'CPU',
        memory: '内存',
        disks: '磁盘',
        downWindow: '下载（近 24 秒）',
        load: '负载',
        monitorLoading: '正在读取性能数据…',
        monitorUnavailable: '性能数据暂不可用',
        clockLabel: '当前时间',
        balanceLabel: '余额',
        balanceLoading: '读取中…',
        balanceSignedOut: '未登录',
        balanceUnavailable: '暂不可用',
        balanceRecharge: '充值',
        balanceBonus: '赠金',
        balanceUpdated: '每 10 分钟刷新',
        balanceTopUpHint: '点击打开充值页面',
      },
    }

    const CSS = `
.dsh-split-sessions {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  color: var(--dsw-alias-label-primary);
  background: transparent;
}
.dsh-split-sessions__bar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  box-sizing: border-box;
  min-height: 73px;
  padding: 0 18px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.dsh-split-sessions__heading {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}
.dsh-split-sessions__heading h1 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  white-space: nowrap;
}
.dsh-split-sessions__hint {
  margin: 0;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-split-sessions__barEnd {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dsh-split-sessions__choose:focus-visible,
.dsh-split-sessions__single:focus-visible,
.dsh-split-sessions__tab:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-split-sessions__grid {
  flex: 1 1 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 10px minmax(0, 1fr);
  grid-auto-rows: minmax(0, 1fr);
  min-height: 0;
  gap: 0;
}
.dsh-split-sessions__divider {
  min-width: 10px;
  min-height: 0;
  background: var(--dsw-alias-border-l2);
  opacity: 0.1;
}
@media (max-width: 980px) {
  .dsh-split-sessions__grid {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) 10px minmax(0, 1fr);
  }
  .dsh-split-sessions__divider {
    min-width: 0;
    min-height: 10px;
  }
  .dsh-split-sessions__hint { display: none; }
}
.dsh-split-sessions__pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: transparent;
}
.dsh-split-sessions__paneHead {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  min-height: 30px;
  padding: 0 10px 0 14px;
}
.dsh-split-sessions__choose {
  flex: 1 1 auto;
  min-width: 0;
  height: 28px;
  padding: 0 4px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  text-overflow: ellipsis;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-split-sessions__choose:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
}
.dsh-split-sessions__choose:disabled { opacity: 1; cursor: default; }
.dsh-split-sessions__running {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-split-sessions__running::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--dsw-alias-state-success-primary);
}
.dsh-split-sessions__single {
  flex: none;
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
}
@media (hover: hover) {
.dsh-split-sessions__single:hover {
    background: var(--dsw-alias-bg-layer-2);
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-split-sessions__tabs {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 22px;
  box-sizing: border-box;
  min-height: 24px;
  padding: 0 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.dsh-split-sessions__tab {
  position: relative;
  box-sizing: border-box;
  min-height: 24px;
  margin: 0;
  padding: 4px 0 3px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-split-sessions__tab::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 2px;
  border-radius: 2px;
  background: transparent;
}
@media (hover: hover) {
  .dsh-split-sessions__tab:hover { color: var(--dsw-alias-label-primary); }
}
.dsh-split-sessions__tab[aria-selected='true'] {
  color: var(--dsw-alias-state-business-primary);
}
.dsh-split-sessions__tab[aria-selected='true']::after {
  background: var(--dsw-alias-state-business-primary);
}
.dsh-split-sessions__conversation {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
}
.dsh-split-sessions__placeholder {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 0;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
}
.dsh-split-sessions__empty {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: 0;
  padding: 24px;
  text-align: center;
}
.dsh-split-sessions__emptyTitle {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 15px;
  font-weight: 500;
  line-height: 22px;
}
.dsh-split-sessions__emptyHint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
`

    /** The active view id of the surrounding split pane, consumed by PaneSessionViews. */
    const PaneViewContext = React.createContext(undefined)

    /** Resolve the registered conversation view entries into ordered, localized tabs. */
    function useConversationViewTabs() {
      const subscribe = React.useCallback(listener => services.slots.subscribe('conversation.view', listener), [])
      const getSnapshot = React.useCallback(() => services.slots.entries('conversation.view'), [])
      const entries = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
      return React.useMemo(() => {
        const tabs = []
        for (const entry of entries) {
          const id = entry.options.id
          if (typeof id !== 'string' || id === '') continue
          let label = id
          const option = entry.options.label
          if (typeof option === 'string') {
            label = option
          } else if (typeof option === 'function') {
            try {
              const value = option()
              if (typeof value === 'string' && value !== '') label = value
            } catch (_error) {
              // Keep the id as a readable fallback if a label thunk is temporarily unavailable.
            }
          }
          tabs.push({ id, label })
        }
        return tabs
      }, [entries])
    }

    /** Best-effort initial tab: the single-view page persists its chosen view per session. */
    function readStoredView(sessionId) {
      try {
        if (typeof window === 'undefined') return null
        const raw = window.localStorage.getItem(`dsh.conversation.${sessionId}`)
        if (raw === null) return null
        const stored = JSON.parse(raw)
        return stored !== null && typeof stored === 'object' && typeof stored.view === 'string'
          ? stored.view
          : null
      } catch (_error) {
        return null
      }
    }

    /**
     * The ordinary, non-blank sessions in the sidebar's recent order. Hidden
     * subagent/side children and reusable blank sessions are not candidates
     * for the default pair.
     */
    function eligibleSessions(state) {
      const order = new Map(state.ids.map((id, index) => [id, index]))
      return state.ids
        .map(id => state.byId[id])
        .filter(summary => summary !== undefined
          && summary.blank !== true
          && summary.origin !== 'subagent'
          && summary.origin !== 'side')
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)
          || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
    }

    /**
     * Retain one session for a pane and wrap its session-scoped child slot in
     * the renderer-provided SessionProvider, which narrows every standard
     * hook and the Conversation Content factory to that explicit session.
     */
    function PaneBoundary({ index, sessionId, eligible, onChoose, SessionProvider, renderSlot, t }) {
      const [retained, setRetained] = React.useState(null)

      React.useEffect(() => {
        if (sessionId === null) {
          setRetained(null)
          return undefined
        }
        let reference
        try {
          reference = services.sessions.retain(sessionId, {
            source: 'splitSessions',
            facets: { conversation: true },
          })
        } catch (error) {
          setRetained({ sessionId, error: error instanceof Error ? error.message : String(error) })
          return undefined
        }
        setRetained({ sessionId, reference })
        return () => { reference.release() }
      }, [sessionId])

      const pane = (body) => h('section', {
        className: 'dsh-split-sessions__pane',
        'data-dsh-split-pane': index,
      }, body)

      if (sessionId === null) {
        return pane(h('div', { className: 'dsh-split-sessions__placeholder' }, t('needTwo')))
      }
      if (retained === null || retained.sessionId !== sessionId) {
        return pane(h('div', { className: 'dsh-split-sessions__placeholder' }, t('loading')))
      }
      if (retained.error !== undefined) {
        return pane(h('div', { className: 'dsh-split-sessions__placeholder', title: retained.error }, t('unavailable')))
      }
      return h(SessionProvider, { session: retained.reference },
        renderSlot('split-sessions.pane', { index, eligible, onChoose }))
    }

    /** Render the chosen view through the stock conversation session slot. */
    function PaneSessionViews(props) {
      return props.renderSlot('conversation.session', { view: React.useContext(PaneViewContext) })
    }

    /**
     * Render the shipped session-panel toggle inside this pane's custom header.
     * The slot runtime normally injects its state observers and actions; read
     * the registered entry's public injection and adapt its observable hooks
     * here, so both panes drive the same real session-panel state.
     */
    function SplitSessionPanelToggle({ entry, sessionId, useMediaQuery }) {
      const injected = React.useMemo(() => entry.inject(sessionId), [entry, sessionId])
      const hooks = React.useMemo(() => {
        const wrap = source => selector => React.useSyncExternalStore(
          source.subscribe,
          () => selector(source.getSnapshot()),
        )
        return {
          useDockable: wrap(injected.hooks.dockable),
          useVisibility: wrap(injected.hooks.visibility),
          useIsland: wrap(injected.hooks.island),
        }
      }, [injected])
      const t = services.locale.bind('sessionPanel')
      return h(entry.component, {
        sessionId,
        useMediaQuery,
        ...hooks,
        toggle: injected.toggle,
        watchIsland: injected.watchIsland,
        renderSlot: () => null,
        t,
      })
    }

    /** The two-column page's per-session body: pane header + stock Conversation Content. */
    function SplitPaneConversation(props) {
      const {
        index, eligible, onChoose, sessionId,
        useSession, useConversation, useSessions, renderFactorySlot, useMediaQuery, t,
      } = props
      const session = useSession(value => value)
      const conversation = useConversation(value => value)
      const title = useSessions(state => state.byId[sessionId]?.displayTitle) ?? sessionId
      const running = useSession(value => value.running)
      const tabs = useConversationViewTabs()
      const panelToggleEntry = React.useMemo(
        () => services.slots.entries('conversation.session.header.utilities')
          .find(entry => entry.options.id === 'session-panel'),
        [],
      )
      const [viewChoice, setViewChoice] = React.useState(null)
      const chosen = viewChoice !== null && viewChoice.sessionId === sessionId ? viewChoice.view : null
      const stored = React.useMemo(() => readStoredView(sessionId), [sessionId])
      const candidate = chosen ?? stored
      const activeView = tabs.some(tab => tab.id === candidate)
        ? candidate
        : tabs.some(tab => tab.id === 'chat') ? 'chat' : tabs[0]?.id
      const chooseView = (id) => {
        setViewChoice({ sessionId, view: id })
        try {
          services.uiConversation.binding(sessionId).activate(id)
        } catch (_error) {
          // The view still renders through the explicit view prop if activation is unavailable.
        }
      }

      // The same phase decision as the built-in conversation content, so the
      // embedded occurrence mounts its composer in the right phase.
      const active = conversation.activeTargets.size > 0
        || (!session.blank && !session.awaitingFirstTurn)
        || session.running
      const shellPhase = active ? 'active' : session.promptAttempted ? 'engaging' : 'blank'
      const summaryBlank = useSessions(state => state.byId[sessionId]?.blank)
      const settling = shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true
      const hero = shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true)
      const phase = settling ? 'settling' : hero ? 'hero' : 'active'

      return h('section', {
        className: 'dsh-split-sessions__pane',
        'data-dsh-split-pane': index,
        'data-dsh-split-session': sessionId,
        'aria-label': title,
      },
      h('header', { className: 'dsh-split-sessions__paneHead' },
        h('select', {
          className: 'dsh-split-sessions__choose',
          value: sessionId,
          'aria-label': t('choose'),
          title: t('choose'),
          disabled: eligible.length < 2,
          onChange: (event) => { onChoose(index, event.currentTarget.value) },
        }, eligible.map(summary => h('option', { key: summary.id, value: summary.id }, summary.displayTitle))),
        running && h('span', { className: 'dsh-split-sessions__running' }, t('running')),
        panelToggleEntry && h(SplitSessionPanelToggle, {
          entry: panelToggleEntry,
          sessionId,
          useMediaQuery: typeof useMediaQuery === 'function' ? useMediaQuery : () => false,
        }),
        h('button', {
          type: 'button',
          className: 'dsh-split-sessions__single',
          onClick: () => { services.uiWorkspace.openSession(sessionId) },
        }, t('single')),
      ),
      tabs.length > 0 && h('div', {
        className: 'dsh-split-sessions__tabs',
        role: 'tablist',
        'aria-label': t('views'),
      }, tabs.map(tab => h('button', {
        key: tab.id,
        type: 'button',
        role: 'tab',
        className: 'dsh-split-sessions__tab',
        'aria-selected': tab.id === activeView,
        onClick: () => { chooseView(tab.id) },
      }, tab.label))),
      h('div', { className: 'dsh-split-sessions__conversation' },
        h(PaneViewContext.Provider, { value: activeView },
          renderFactorySlot('conversation.content', {
            variant: 'embedded',
            phase,
            hero,
            onWorkspaceSelected: (workspaceId, adopt) => services.uiWorkspace.openWorkspace(workspaceId, adopt),
          }, {
            slots: { views: PaneSessionViews },
          }),
        ),
      ))
    }

    /**
     * The new main page. It picks the current two most recently updated
     * ordinary sessions on entry; from then on they stay put until the user
     * swaps a pane. That stops streaming activity in one pane from silently
     * turning the two columns upside down.
     */
    function SplitSessionsPanel(props) {
      const { t, useSessions, SessionProvider, renderSlot } = props
      const state = useSessions(snapshot => snapshot)
      const eligible = React.useMemo(() => eligibleSessions(state), [state])
      const latest = React.useMemo(
        () => [eligible[0]?.id ?? null, eligible[1]?.id ?? null],
        [eligible],
      )
      const [picked, setPicked] = React.useState(null)
      const chosen = picked ?? latest

      React.useEffect(() => {
        if (picked !== null) return
        setPicked([eligible[0]?.id ?? null, eligible[1]?.id ?? null])
      }, [picked, eligible])

      const choose = React.useCallback((index, id) => {
        setPicked(current => {
          const base = [...(current ?? latest)]
          if (base[index] === id) return current ?? base
          if (base[1 - index] === id) base[1 - index] = base[index]
          base[index] = id
          return base
        })
      }, [latest])

      const boundary = (index) => h(PaneBoundary, {
        key: index === 0 ? 'left' : 'right',
        index,
        sessionId: chosen[index],
        eligible,
        onChoose: choose,
        SessionProvider,
        renderSlot,
        t,
      })

      return h('div', { className: 'dsh-split-sessions', 'data-dsh-split-sessions': '' },
        h('style', null, CSS),
        h('div', { className: 'dsh-split-sessions__bar' },
          h('div', { className: 'dsh-split-sessions__barEnd' },
            renderSlot('split-sessions.pagebar', {}),
          ),
        ),
        eligible.length === 0
          ? h('div', { className: 'dsh-split-sessions__empty' },
            h('p', { className: 'dsh-split-sessions__emptyTitle' }, t('empty')),
            h('p', { className: 'dsh-split-sessions__emptyHint' }, t('emptyHint')),
          )
          : h('div', { className: 'dsh-split-sessions__grid' },
            boundary(0),
            h('div', {
              className: 'dsh-split-sessions__divider',
              'aria-hidden': true,
            }),
            boundary(1),
          ),
      )
    }

    /** Sidebar glyph: two side-by-side panes. */
    function SplitIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('rect', { x: 1.5, y: 2.5, width: 13, height: 11, rx: 2, stroke: 'currentColor', strokeWidth: 1 }),
      h('path', { d: 'M8 3v10', stroke: 'currentColor', strokeWidth: 1 }),
      h('path', { d: 'M4 5h1.75M4 7h1.75M10.25 5H12M10.25 7H12', stroke: 'currentColor', strokeWidth: 1, strokeLinecap: 'round' }),
      )
    }

    // ── Integrated system monitor ────────────────────────────────────────────
    /** How many one-second samples the download sparkline remembers. */
    const HISTORY_LENGTH = 24

    const monitorStyle = {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: '2px',
      minWidth: 0,
      color: 'var(--dsw-alias-label-secondary)',
      fontFamily: 'inherit',
      fontSize: '12px',
      fontWeight: 500,
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '0.01em',
      lineHeight: '18px',
      whiteSpace: 'nowrap',
      userSelect: 'none',
    }

    const rowStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: '11px',
      minWidth: 0,
    }

    const groupStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      minWidth: 0,
    }

    const valueStyle = {
      color: 'var(--dsw-alias-label-primary)',
      fontWeight: 600,
    }

    const formatPercent = (value) => typeof value === 'number' && Number.isFinite(value)
      ? `${Math.round(value)}%`
      : '--'

    const formatRate = (value) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '--'
      const units = ['B/s', 'KB/s', 'MB/s', 'GB/s']
      let scaled = Math.max(0, value)
      let unit = 0
      while (scaled >= 1024 && unit < units.length - 1) {
        scaled /= 1024
        unit += 1
      }
      const digits = unit === 0 ? 0 : scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2
      return `${scaled.toFixed(digits)} ${units[unit]}`
    }

    const formatBytes = (value) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '--'
      const units = ['B', 'KB', 'MB', 'GB', 'TB']
      let scaled = Math.max(0, value)
      let unit = 0
      while (scaled >= 1024 && unit < units.length - 1) {
        scaled /= 1024
        unit += 1
      }
      return `${scaled.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`
    }

    const clampPercent = (value) => typeof value === 'number' && Number.isFinite(value)
      ? Math.max(0, Math.min(100, value))
      : null

    function toneFor(percent) {
      if (percent === null) return 'var(--dsw-alias-label-secondary)'
      if (percent >= 90) return 'var(--dsw-alias-state-error-primary)'
      if (percent >= 75) return 'var(--dsw-alias-state-warn-primary)'
      return 'var(--dsw-alias-state-business-primary)'
    }

    /** A small circular gauge; the ring length is the percentage. */
    function Gauge({ value }) {
      const size = 20
      const stroke = 2.4
      const radius = (size - stroke) / 2
      const center = size / 2
      const circumference = 2 * Math.PI * radius
      const percent = clampPercent(value)
      return h('svg', {
        width: size,
        height: size,
        viewBox: `0 0 ${size} ${size}`,
        'aria-hidden': true,
        focusable: 'false',
        style: { flex: 'none', display: 'block' },
      },
      h('circle', {
        cx: center,
        cy: center,
        r: radius,
        fill: 'none',
        stroke: 'var(--dsw-alias-border-l2)',
        strokeWidth: stroke,
      }),
      percent !== null && h('circle', {
        cx: center,
        cy: center,
        r: radius,
        fill: 'none',
        stroke: toneFor(percent),
        strokeWidth: stroke,
        strokeLinecap: 'round',
        strokeDasharray: `${(circumference * percent / 100).toFixed(2)} ${circumference.toFixed(2)}`,
        transform: `rotate(-90 ${center} ${center})`,
      }))
    }

    /** A small download-speed sparkline, newest sample at the right edge. */
    function DownloadSparkline({ values }) {
      const width = 44
      const height = 16
      const visible = (Array.isArray(values) ? values : [])
        .filter(value => typeof value === 'number' && Number.isFinite(value))
        .slice(-HISTORY_LENGTH)
      if (visible.length === 0) return h('span', { style: { width: `${width}px`, height: `${height}px`, flex: 'none' } })
      const max = Math.max(1, ...visible)
      const step = width / (HISTORY_LENGTH - 1)
      const points = visible.map((value, index) => {
        const x = width - (visible.length - 1 - index) * step
        const y = height - 1.5 - (Math.min(value, max) / max) * (height - 4)
        return [x, y]
      })
      const outline = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
      const area = `${outline} L${points[points.length - 1][0].toFixed(1)},${height} L${points[0][0].toFixed(1)},${height} Z`
      const last = points[points.length - 1]
      return h('svg', {
        width: width,
        height: height,
        viewBox: `0 0 ${width} ${height}`,
        'aria-hidden': true,
        focusable: 'false',
        style: { flex: 'none', display: 'block', overflow: 'visible' },
      },
      h('line', {
        x1: 0, y1: height - 0.5, x2: width, y2: height - 0.5,
        stroke: 'var(--dsw-alias-border-l2)', strokeWidth: 0.6, opacity: 0.7,
      }),
      visible.length > 1 && h('path', { d: area, fill: 'var(--dsw-alias-state-business-primary)', fillOpacity: 0.14 }),
      visible.length > 1 && h('path', {
        d: outline,
        fill: 'none',
        stroke: 'var(--dsw-alias-state-business-primary)',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      h('circle', { cx: last[0], cy: last[1], r: 1.7, fill: 'var(--dsw-alias-state-business-primary)' }))
    }

    /** One connected volume: name, a proportional bar, and its rounded percent. */
    function DiskMeter({ disk }) {
      const percent = clampPercent(disk.percent)
      const width = percent === null ? 0 : percent
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '4px', minWidth: 0 } },
        h('span', {
          style: { maxWidth: '96px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        }, disk.name),
        h('span', {
          'aria-hidden': true,
          style: {
            display: 'inline-flex', flex: 'none', width: '28px', height: '5px',
            overflow: 'hidden', borderRadius: '999px', background: 'var(--dsw-alias-border-l2)',
          },
        }, h('span', {
          style: { display: 'block', height: '100%', width: `${width}%`, borderRadius: '999px', background: toneFor(percent) },
        })),
        h('span', { style: valueStyle }, formatPercent(disk.percent)))
    }

    // One shared observable snapshot: all slot occurrences subscribe to the
    // same poller, so the Host route is fetched once a second in total.
    let metrics = { status: 'loading', data: null, history: { cpu: [], download: [] } }
    let lastSampleAt = 0
    const metricListeners = new Set()
    let stopMetricPoller = null

    function publishMetrics(next) {
      metrics = next
      for (const listener of [...metricListeners]) listener()
    }

    function pushHistory(values, value) {
      if (typeof value === 'number' && Number.isFinite(value)) values.push(value)
      if (values.length > HISTORY_LENGTH) values.splice(0, values.length - HISTORY_LENGTH)
    }

    function startMetricPoller() {
      let alive = true
      let timer = 0
      const run = async () => {
        try {
          const response = await fetch('/api/split-sessions/system-monitor', {
            cache: 'no-store',
            headers: { accept: 'application/json' },
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const data = await response.json()
          if (!alive) return
          if (data !== null && data.ok === true) {
            if (data.sampledAt !== lastSampleAt) {
              lastSampleAt = data.sampledAt
              pushHistory(metrics.history.cpu, data.cpu?.percent)
              pushHistory(metrics.history.download, data.network?.downBytesPerSec)
            }
            publishMetrics({
              status: 'ready',
              data,
              history: { cpu: [...metrics.history.cpu], download: [...metrics.history.download] },
            })
          } else if (metrics.data === null) {
            publishMetrics({ status: data?.waiting === true ? 'loading' : 'error', data: null, history: metrics.history })
          }
        } catch (_error) {
          if (alive && metrics.data === null) publishMetrics({ status: 'error', data: null, history: metrics.history })
        }
        if (alive) timer = window.setTimeout(run, 1000)
      }
      void run()
      return () => {
        alive = false
        window.clearTimeout(timer)
      }
    }

    function subscribeMetrics(listener) {
      metricListeners.add(listener)
      if (metricListeners.size === 1) stopMetricPoller = startMetricPoller()
      return () => {
        metricListeners.delete(listener)
        if (metricListeners.size === 0 && stopMetricPoller !== null) {
          stopMetricPoller()
          stopMetricPoller = null
        }
      }
    }

    const getMetricsSnapshot = () => metrics

    function useMetrics() {
      return React.useSyncExternalStore(subscribeMetrics, getMetricsSnapshot, getMetricsSnapshot)
    }

    /** Turn the latest snapshot into the data the common graphical view needs. */
    function describe(snapshot, t) {
      const data = snapshot.data
      if (data === null || data.ok !== true) {
        const text = snapshot.status === 'error' ? t('monitorUnavailable') : t('monitorLoading')
        return { ready: false, text, label: text }
      }

      const cpu = clampPercent(data.cpu?.percent)
      const memory = clampPercent(data.memory?.percent)
      const down = typeof data.network?.downBytesPerSec === 'number' && Number.isFinite(data.network.downBytesPerSec)
        ? data.network.downBytesPerSec
        : null
      const load = typeof data.load1 === 'number' && Number.isFinite(data.load1) ? data.load1.toFixed(2) : '--'
      const disks = Array.isArray(data.disks) ? data.disks : []

      const diskLabel = disks.length === 0
        ? '--'
        : disks.map(disk => `${disk.name} ${formatPercent(disk.percent)}`).join('，')
      return {
        ready: true,
        cpu,
        memory,
        down,
        load,
        disks,
        memoryDetail: `${formatBytes(data.memory?.usedBytes)} / ${formatBytes(data.memory?.totalBytes)}`,
        label: `${t('monitorLabel')}：CPU ${formatPercent(cpu)}，${t('memory')} ${formatPercent(memory)}（${formatBytes(data.memory?.usedBytes)} / ${formatBytes(data.memory?.totalBytes)}），${t('downWindow')} ${formatRate(down)}，${t('disks')} ${diskLabel}，${t('load')} ${load}`,
      }
    }

    /** The shared graphical readout body. */
    function MonitorContents(props) {
      const snapshot = props.snapshot
      const t = props.t
      const info = describe(snapshot, t)
      if (!info.ready) return info.text

      const firstRow = h('span', { style: rowStyle },
        h('span', { style: groupStyle },
          h(Gauge, { value: info.cpu }),
          h('span', null, t('cpu')),
          h('span', { style: valueStyle }, formatPercent(info.cpu))),
        h('span', { style: groupStyle },
          h(Gauge, { value: info.memory }),
          h('span', null, t('memory')),
          h('span', { style: valueStyle }, formatPercent(info.memory))),
        h('span', { style: groupStyle },
          h(DownloadSparkline, { values: snapshot.history?.download }),
          h('span', { style: valueStyle }, `↓ ${formatRate(info.down)}`)))
      const secondRow = info.disks.length > 0 && h('span', { style: rowStyle },
        h('span', { style: groupStyle },
          h('span', null, t('disks')),
          info.disks.map(disk => h(DiskMeter, { key: disk.path ?? disk.name, disk }))))
      return h(React.Fragment, null, firstRow, secondRow)
    }

    function MonitorReadout(props) {
      const snapshot = useMetrics()
      const info = describe(snapshot, props.t)
      return h('span', {
        className: 'dsh-system-monitor',
        'data-dsh-system-monitor': '',
        'aria-label': info.label,
        title: info.label,
        style: monitorStyle,
      }, h(MonitorContents, { snapshot, t: props.t }))
    }

    /**
     * Fallback for the other main panels (Plugins, Schedules, …) where there is
     * no common header-utility slot. The macOS frame leaves the top strip clear
     * for these pages, so the compact readout floats in the window's top-right.
     */
    function SystemMonitorCorner(props) {
      const panelId = typeof props.usePanelInfo === 'function'
        ? props.usePanelInfo(info => info.activePanelId)
        : null
      const snapshot = useMetrics()
      if (panelId === null || panelId === 'conversation' || panelId === 'split-sessions') return null
      const info = describe(snapshot, props.t)
      return h('span', {
        className: 'dsh-system-monitor dsh-system-monitor--corner',
        'data-dsh-system-monitor': '',
        'aria-label': info.label,
        title: info.label,
        style: { ...monitorStyle, position: 'fixed', top: '12px', right: '18px' },
      }, h(MonitorContents, { snapshot, t: props.t }))
    }

    // ── Integrated centered clock ───────────────────────────────────────────
    /** Full-width, pointer-transparent layer that keeps the time truly centered. */
    const centerLayerStyle = {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      pointerEvents: 'none',
      userSelect: 'none',
    }

    const clockStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '40px',
      boxSizing: 'border-box',
      marginTop: '6px',
      padding: '0 8px',
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '30px',
      fontWeight: 500,
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '0.02em',
      lineHeight: '36px',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      userSelect: 'none',
    }

    const pad2 = (value) => String(value).padStart(2, '0')

    /** The clock's visible text is always the 24-hour local time, HH:MM:SS. */
    function formatTime(date) {
      return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`
    }

    /**
     * Re-render on each second boundary (with a tiny post-boundary buffer so
     * the clock never reads the previous second). Visibility and focus
     * changes resync a timer that a suspended renderer might have delayed.
     */
    function useSecondClock() {
      const [now, setNow] = React.useState(() => new Date())

      React.useEffect(() => {
        let timer = 0

        const tick = () => {
          const current = new Date()
          setNow(current)
          timer = window.setTimeout(tick, 1000 - current.getMilliseconds() + 20)
        }
        const restart = () => {
          window.clearTimeout(timer)
          tick()
        }
        const onVisibility = () => {
          if (document.visibilityState === 'visible') restart()
        }

        timer = window.setTimeout(tick, 1000 - Date.now() % 1000 + 20)
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('focus', restart)
        return () => {
          window.clearTimeout(timer)
          document.removeEventListener('visibilitychange', onVisibility)
          window.removeEventListener('focus', restart)
        }
      }, [])

      return now
    }

    function CenteredClock(props) {
      const now = useSecondClock()
      const time = formatTime(now)
      const label = typeof props.t === 'function' ? props.t('clockLabel') : undefined
      return h('div', {
        style: centerLayerStyle,
        'data-dsh-sidebar-clock-center': '',
      }, h('time', {
        className: 'dsh-sidebar-clock',
        dateTime: now.toISOString(),
        'aria-label': label ? `${label} ${time}` : time,
        'data-dsh-sidebar-clock': '',
        style: clockStyle,
      }, time))
    }


    // ── Integrated DeepSeek account balance ─────────────────────────────────
    const BALANCE_REFRESH_MS = 10 * 60 * 1000
    const balanceListeners = new Set()
    let balanceSnapshot = { status: 'loading' }
    let balanceRequest = null
    let balanceLastAttempt = 0
    let balanceTopUpUrl = ''

    const getBalanceSnapshot = () => balanceSnapshot

    function subscribeBalance(listener) {
      balanceListeners.add(listener)
      return () => balanceListeners.delete(listener)
    }

    function publishBalance(next) {
      balanceSnapshot = next
      for (const listener of [...balanceListeners]) listener()
    }

    function useBalanceSnapshot() {
      return React.useSyncExternalStore(subscribeBalance, getBalanceSnapshot, getBalanceSnapshot)
    }

    function walletTotals(wallets) {
      const totals = new Map()
      if (!Array.isArray(wallets)) return totals
      for (const wallet of wallets) {
        const amount = Number(wallet?.balance)
        if (!Number.isFinite(amount)) continue
        const currency = typeof wallet.currency === 'string' ? wallet.currency : 'CNY'
        totals.set(currency, (totals.get(currency) ?? 0) + amount)
      }
      return totals
    }

    function formatCurrencyAmount(amount, currency) {
      const symbol = currency === 'CNY' ? '¥' : currency === 'USD' ? '$' : `${currency} `
      if (!Number.isFinite(amount)) return '--'
      if (amount === 0) return `${symbol}0.00`
      if (Math.abs(amount) < 0.01) return amount < 0 ? `-${symbol}0.01` : `<${symbol}0.01`
      const body = Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      return `${amount < 0 ? '-' : ''}${symbol}${body}`
    }

    function formatWalletTotals(totals) {
      const order = [...totals.keys()].sort((a, b) => (a === 'CNY' ? -1 : b === 'CNY' ? 1 : a.localeCompare(b)))
      return order.map(currency => formatCurrencyAmount(totals.get(currency), currency)).join(' / ')
    }

    function addWalletTotals(target, source) {
      for (const [currency, amount] of source) target.set(currency, (target.get(currency) ?? 0) + amount)
    }

    async function refreshDeepSeekBalance(ctx, t) {
      if (balanceRequest !== null) return balanceRequest
      balanceLastAttempt = Date.now()
      balanceRequest = (async () => {
        try {
          const view = ctx.accountUi.getSnapshot()?.view
          if (typeof view?.links?.topUpUrl === 'string') balanceTopUpUrl = view.links.topUpUrl
          const metadata = ctx.accountUi.clientMetadata(ctx.locale.getSnapshot().active)
          const result = await ctx.remote.account.getBalance(metadata)
          if (!result || result.ok !== true) throw new Error('DeepSeek balance request failed')
          const value = result.value
          if (value === null || value === undefined) {
            publishBalance({ status: 'signedout' })
            return
          }
          if (value.status !== 'ready') {
            publishBalance({ status: 'error' })
            return
          }
          const paid = walletTotals(value.value)
          const bonus = walletTotals(value.bonusWallets)
          const total = new Map(paid)
          addWalletTotals(total, bonus)
          publishBalance({
            status: 'ready',
            amountText: formatWalletTotals(total) || '¥0.00',
            paidText: formatWalletTotals(paid) || '¥0.00',
            bonusText: formatWalletTotals(bonus) || '¥0.00',
            updatedAt: Date.now(),
          })
        } catch (error) {
          console.error('[split-sessions] DeepSeek balance read failed', error)
          publishBalance({ status: 'error' })
        } finally {
          balanceRequest = null
        }
      })()
      return balanceRequest
    }

    /**
     * Find the account launcher row (its two stable data attributes are set by
     * the account menu) and append a small host directly after the visible
     * name. The host is removed while the sidebar is a rail or signed out.
     */
    function useDeepSeekBalanceHost() {
      const [host, setHost] = React.useState(null)
      React.useEffect(() => {
        let current = null
        const sync = () => {
          const trigger = document.querySelector('button[data-collapsed][data-signed-out]')
          const usable = trigger !== null
            && trigger.getAttribute('data-collapsed') === 'false'
            && trigger.getAttribute('data-signed-out') === 'false'
            && trigger.querySelector('[data-avatar-status]') !== null
          if (!usable) {
            if (current !== null) {
              current.remove()
              current = null
              setHost(null)
            }
            return
          }
          let candidate = trigger.querySelector('[data-dsh-deepseek-balance-host]')
          if (candidate === null) {
            candidate = document.createElement('span')
            candidate.setAttribute('data-dsh-deepseek-balance-host', '')
            candidate.style.display = 'inline-flex'
            candidate.style.alignItems = 'center'
            candidate.style.flex = 'none'
            candidate.style.minWidth = '0'
            trigger.appendChild(candidate)
          }
          // React can put a re-created name label after an existing host when
          // the sidebar expands again. Keep the badge after the name.
          if (candidate !== trigger.lastElementChild) trigger.appendChild(candidate)
          if (candidate !== current) { current = candidate; setHost(candidate) }
        }
        sync()
        const observer = new MutationObserver(sync)
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-collapsed', 'data-signed-out'] })
        const interval = window.setInterval(sync, 2000)
        return () => {
          observer.disconnect()
          window.clearInterval(interval)
          if (current !== null) current.remove()
        }
      }, [])
      return host
    }

    const balanceLabelStyle = {
      color: 'var(--dsw-alias-label-secondary)',
      fontSize: '11px',
      fontWeight: 500,
      whiteSpace: 'nowrap',
    }

    const balanceAmountStyle = {
      color: 'var(--dsw-alias-label-primary)',
      fontSize: '12px',
      fontWeight: 600,
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
    }

    function DeepSeekBalance(props) {
      const state = useBalanceSnapshot()
      const host = useDeepSeekBalanceHost()
      if (host === null) return null
      const t = props.t
      const text = state.status === 'ready'
        ? state.amountText
        : state.status === 'signedout'
          ? t('balanceSignedOut')
          : state.status === 'error' ? t('balanceUnavailable') : t('balanceLoading')
      const detail = state.status === 'ready'
        ? `${t('balanceRecharge')} ${state.paidText} · ${t('balanceBonus')} ${state.bonusText} · ${t('balanceUpdated')} · ${t('balanceTopUpHint')}`
        : t('balanceLabel')
      const topUpUrl = balanceTopUpUrl || services?.accountUi?.getSnapshot()?.view?.links?.topUpUrl || ''
      const actionable = state.status === 'ready' && topUpUrl.length > 0
      const activate = (event) => {
        if (!actionable) return
        event.preventDefault()
        event.stopPropagation()
        window.open(topUpUrl, '_blank', 'noopener,noreferrer')
      }
      return createPortal(h('span', {
        'data-dsh-deepseek-balance': '',
        'data-balance-status': state.status,
        'aria-label': `${t('balanceLabel')} ${text}${actionable ? ` — ${t('balanceTopUpHint')}` : ''}`,
        title: detail,
        onClick: activate,
        style: {
          display: 'inline-flex', alignItems: 'center', gap: '4px', flex: 'none',
          whiteSpace: 'nowrap', cursor: actionable ? 'pointer' : 'default',
        },
      }, h('span', { style: balanceLabelStyle }, t('balanceLabel')),
        h('span', { style: balanceAmountStyle }, text)), host)
    }

    /** Single-column header button that opens the split-sessions main panel. */
    function OpenSplitButton(props) {
      const t = props.t
      return h('button', {
        type: 'button',
        'data-dsh-split-open': '',
        'aria-label': t('openSplitHint'),
        title: t('openSplitHint'),
        onClick: () => services.layout.selectPanel(PANEL_ID),
        style: {
          flex: 'none',
          height: '26px',
          padding: '0 8px',
          border: '1px solid var(--dsw-alias-border-l2)',
          borderRadius: '7px',
          background: 'transparent',
          color: 'var(--dsw-alias-label-secondary)',
          font: 'inherit',
          fontSize: '12px',
          lineHeight: '18px',
          whiteSpace: 'nowrap',
          cursor: 'pointer',
        },
      }, t('openSplit'))
    }

    function apply(ctx) {
      services = ctx
      ctx.effect(() => ctx.locale.register(NS, dictionaries), 'split-sessions: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        children: {
          'split-sessions.pane': { kind: 'single', scope: 'session' },
          'split-sessions.pagebar': { kind: 'list', scope: 'root' },
        },
      }, SplitSessionsPanel))

      ctx.slots.inject('split-sessions.pane', () => ctx.slots.register({
        name: 'split-sessions.pane',
        locale: NS,
      }, SplitPaneConversation))

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 25,
        label: () => t('entry'),
        locale: NS,
      }, SplitIcon))

      // Clock and system performance are built into this one bundle. The
      // standalone sidebar-clock and system-monitor plugins are no longer
      // required (and should be disabled to avoid duplicate slots).
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: 'system-monitor',
        order: 9990,
        label: () => t('monitorLabel'),
        locale: NS,
      }, MonitorReadout))

      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: 'open-split-sessions',
        order: 9991,
        label: () => t('openSplit'),
        locale: NS,
      }, OpenSplitButton))

      ctx.slots.inject('split-sessions.pagebar', () => ctx.slots.register({
        name: 'split-sessions.pagebar',
        id: 'system-monitor',
        order: 10,
        label: () => t('monitorLabel'),
        locale: NS,
      }, MonitorReadout))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'system-monitor',
        order: 210,
        locale: NS,
      }, SystemMonitorCorner))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'sidebar-clock',
        order: 200,
        locale: NS,
      }, CenteredClock))

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'deepseek-balance',
        order: 220,
        locale: NS,
      }, DeepSeekBalance))

      ctx.effect(() => {
        let stopped = false
        let timer = 0
        const tick = async () => {
          if (stopped) return
          await refreshDeepSeekBalance(ctx, t)
          if (!stopped) timer = window.setTimeout(tick, BALANCE_REFRESH_MS)
        }
        void tick()
        return () => {
          stopped = true
          window.clearTimeout(timer)
        }
      }, 'split-sessions: deepseek balance refresh')

      ctx.on('account-ui/change', state => {
        if (typeof state?.view?.links?.topUpUrl === 'string') balanceTopUpUrl = state.view.links.topUpUrl
        if (state?.view?.status === 'credential-stored' && balanceSnapshot.status !== 'ready') {
          if (Date.now() - balanceLastAttempt > 30000) void refreshDeepSeekBalance(ctx, t)
        } else if (state?.view?.status === 'signed-out' && balanceSnapshot.status !== 'signedout') {
          publishBalance({ status: 'signedout' })
        }
      })

      // In the single-column conversation header, the panel toggle is the
      // first utility by registration order. CSS flex `order` moves it to
      // directly before the context-menu ellipsis without touching the
      // shipped slot registration or losing its original state.
      ctx.effect(() => {
        let applying = false
        const place = () => {
          if (applying) return
          applying = true
          try {
            for (const toggle of document.querySelectorAll('[data-session-panel-toggle]')) {
              let parent = toggle.parentElement
              for (let up = 0; parent !== null && up < 6
                && !(typeof parent.className === 'string' && parent.className.includes('headerUtilities')); up += 1) {
                parent = parent.parentElement
              }
              if (parent === null || !(typeof parent.className === 'string' && parent.className.includes('headerUtilities'))) continue
              if (parent.querySelector('[data-context-menu-trigger]') === null) continue
              let toggleItem = toggle
              while (toggleItem !== parent) {
                if (toggleItem.style.order !== '1') toggleItem.style.order = '1'
                toggleItem = toggleItem.parentElement
              }
              let moreItem = parent.querySelector('[data-context-menu-trigger]')
              while (moreItem !== parent) {
                if (moreItem.style.order !== '2') moreItem.style.order = '2'
                moreItem = moreItem.parentElement
              }
            }
          } finally {
            applying = false
          }
        }
        place()
        const observer = new MutationObserver(place)
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style'],
        })
        return () => observer.disconnect()
      }, 'split-sessions: session panel toggle before more actions')
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiWorkspace', 'uiConversation', 'layout', 'remote', 'remote:account', 'accountUi'],
      apply,
    }
  },
})
