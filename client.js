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
        reset: 'Latest two',
        choose: 'Session shown in this column',
        single: 'Open single view',
        running: 'Running',
        loading: 'Loading session…',
        needTwo: 'No second recent session yet',
        empty: 'No recent conversation to show yet',
        emptyHint: 'Start a conversation from the sidebar, then come back here.',
        unavailable: 'This session could not be opened.',
        views: 'Conversation views',
      },
      zh: {
        entry: '双栏会话',
        title: '双栏会话',
        hint: '最近更新的两个会话，左右并排显示。',
        reset: '最近两个',
        choose: '这一栏显示的会话',
        single: '单栏打开',
        running: '运行中',
        loading: '正在加载会话…',
        needTwo: '还没有第二个最近会话',
        empty: '还没有可展示的最近会话',
        emptyHint: '先从侧边栏开始一次会话，再回来这里看看。',
        unavailable: '这个会话暂时无法打开。',
        views: '会话视图',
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
.dsh-split-sessions__reset {
  flex: none;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-split-sessions__barEnd {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
@media (hover: hover) {
  .dsh-split-sessions__reset:hover { background: var(--dsw-alias-bg-layer-2); }
}
.dsh-split-sessions__reset:focus-visible,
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

    /** The two-column page's per-session body: pane header + stock Conversation Content. */
    function SplitPaneConversation(props) {
      const {
        index, eligible, onChoose, sessionId,
        useSession, useConversation, useSessions, renderFactorySlot, t,
      } = props
      const session = useSession(value => value)
      const conversation = useConversation(value => value)
      const title = useSessions(state => state.byId[sessionId]?.displayTitle) ?? sessionId
      const running = useSession(value => value.running)
      const tabs = useConversationViewTabs()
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
     * swaps a pane or presses “Latest two”. That stops streaming
     * activity in one pane from silently turning the two columns upside down.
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

      const resetToLatest = React.useCallback(() => { setPicked(null) }, [])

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
            h('button', {
              type: 'button',
              className: 'dsh-split-sessions__reset',
              onClick: resetToLatest,
            }, t('reset')),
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
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiWorkspace', 'uiConversation'],
      apply,
    }
  },
})
