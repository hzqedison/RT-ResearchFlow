import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { PrimaryNavigationIcon, type PrimaryNavigationIconName } from './PrimaryNavigationIcon'
import QuantTradingOnboarding from '../QuantTradingOnboarding'
import { MARKET_OVERVIEW_SUB_TABS, type MarketOverviewSubTab } from '../MarketOverview/marketOverviewNavigation'
import { SHORT_TERM_SUB_TABS } from '../ShortTermStrategy/shortTermNavigation'
import { TREND_WATCHER_SUB_TABS, type TrendWatcherSubTab } from '../TrendWatcher/trendWatcherNavigation'
import type { AIAnalysisSubTab, ShortTermSubTab, Tab } from '../../store/appStore'

export const NAVIGATION_EXPANDED_STORAGE_KEY = 'trade-watch:navigation:v1:expanded'

export function readNavigationExpanded(): boolean {
  try {
    return localStorage.getItem(NAVIGATION_EXPANDED_STORAGE_KEY) !== '0'
  } catch {
    return true
  }
}

export type SecondaryNavItem = {
  key: string
  label: string
  current: boolean
  onSelect: () => void
}

const SECONDARY_NAV_TABS = new Set<Tab>([
  'trend-watcher',
  'industry-heatmap',
  'short-term-strategy',
  'ai-analysis',
])

const NAV_TABS: Array<{ tab: Tab; label: string; icon: PrimaryNavigationIconName }> = [
  { tab: 'decision-center', label: '今日看板', icon: 'dashboard' },
  { tab: 'stock-chart', label: '股票走势图', icon: 'stock' },
  { tab: 'trend-watcher', label: '长线趋势', icon: 'trend' },
  { tab: 'industry-heatmap', label: '大盘云图', icon: 'heatmap' },
  { tab: 'short-term-strategy', label: '短线策略', icon: 'strategy' },
  { tab: 'feed', label: '资讯', icon: 'news' },
  { tab: 'ai-analysis', label: 'AI分析', icon: 'ai' },
]

function SidebarTooltip({ label, hidden = false }: { label: string; hidden?: boolean }) {
  if (hidden) return null
  return (
    <span className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#202124] px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-g-2 transition-opacity duration-150 group-hover:opacity-100 dark:bg-[#e8eaed] dark:text-[#202124]">
      {label}
    </span>
  )
}

function NavigationToggleIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d={expanded ? 'M4 17h10' : 'M4 17h16'} />
    </svg>
  )
}

function NavigationChevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
        expanded ? 'rotate-180' : ''
      }`}
    >
      <path d="m6 8 4 4 4-4" />
    </svg>
  )
}

interface NavigationRailProps {
  navigationExpanded: boolean
  onToggleNavigationExpanded: () => void
  activeTab: Tab
  setActiveTab: (tab: Tab) => void
  trendWatcherSubTab: TrendWatcherSubTab
  setTrendWatcherSubTab: (subTab: TrendWatcherSubTab) => void
  marketOverviewSubTab: MarketOverviewSubTab
  setMarketOverviewSubTab: (subTab: MarketOverviewSubTab) => void
  shortTermActiveSubTab: ShortTermSubTab
  setShortTermActiveSubTab: (subTab: ShortTermSubTab) => Promise<void>
  aiAnalysisSubTab: AIAnalysisSubTab
  setAIAnalysisSubTab: (subTab: AIAnalysisSubTab) => void
  clearPendingResearchDiscussion: () => void
  decisionUnreadHighPriorityCount: number
  messagesCount: number
  messageCenterOpen: boolean
  onOpenMessageCenter: () => void
  configDrawerOpen: boolean
  onOpenConfigDrawer: () => void
}

export function NavigationRail({
  navigationExpanded,
  onToggleNavigationExpanded,
  activeTab,
  setActiveTab,
  trendWatcherSubTab,
  setTrendWatcherSubTab,
  marketOverviewSubTab,
  setMarketOverviewSubTab,
  shortTermActiveSubTab,
  setShortTermActiveSubTab,
  aiAnalysisSubTab,
  setAIAnalysisSubTab,
  clearPendingResearchDiscussion,
  decisionUnreadHighPriorityCount,
  messagesCount,
  messageCenterOpen,
  onOpenMessageCenter,
  configDrawerOpen,
  onOpenConfigDrawer,
}: NavigationRailProps) {
  const [expandedNavTab, setExpandedNavTab] = useState<Tab | null>(null)
  const [navFlyoutTab, setNavFlyoutTab] = useState<Tab | null>(null)
  const [navFlyoutAnchorY, setNavFlyoutAnchorY] = useState<number | null>(null)
  const navShellRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!SECONDARY_NAV_TABS.has(activeTab)) setNavFlyoutTab(null)
  }, [activeTab])

  useEffect(() => {
    if (!navFlyoutTab) return
    const handlePointerDown = (event: globalThis.MouseEvent) => {
      if (navShellRef.current?.contains(event.target as Node)) return
      setNavFlyoutTab(null)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavFlyoutTab(null)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [navFlyoutTab])

  const secondaryNavItemsByTab = useMemo<Partial<Record<Tab, SecondaryNavItem[]>>>(
    () => ({
      'trend-watcher': TREND_WATCHER_SUB_TABS.map((item) => ({
        key: item.key,
        label: item.label,
        current: activeTab === 'trend-watcher' && trendWatcherSubTab === item.key,
        onSelect: () => {
          setTrendWatcherSubTab(item.key)
          setActiveTab('trend-watcher')
          setNavFlyoutTab(null)
        },
      })),
      'industry-heatmap': MARKET_OVERVIEW_SUB_TABS.map(([key, label]) => ({
        key,
        label,
        current: activeTab === 'industry-heatmap' && marketOverviewSubTab === key,
        onSelect: () => {
          setMarketOverviewSubTab(key)
          setActiveTab('industry-heatmap')
          setNavFlyoutTab(null)
        },
      })),
      'short-term-strategy': SHORT_TERM_SUB_TABS.map(([key, label]) => ({
        key,
        label,
        current:
          activeTab === 'short-term-strategy' &&
          (shortTermActiveSubTab === key ||
            (key === 'strategyLab' &&
              (shortTermActiveSubTab === 'personalScreener' || shortTermActiveSubTab === 'conditionBlocks'))),
        onSelect: () => {
          void setShortTermActiveSubTab(key as ShortTermSubTab)
          setActiveTab('short-term-strategy')
          setNavFlyoutTab(null)
        },
      })),
      'ai-analysis': [
        {
          key: 'records',
          label: '研判记录',
          current: activeTab === 'ai-analysis' && aiAnalysisSubTab === 'records',
          onSelect: () => {
            clearPendingResearchDiscussion()
            setAIAnalysisSubTab('records')
            setActiveTab('ai-analysis')
            setNavFlyoutTab(null)
          },
        },
        {
          key: 'deepResearch',
          label: '深度研究',
          current: activeTab === 'ai-analysis' && aiAnalysisSubTab === 'deepResearch',
          onSelect: () => {
            clearPendingResearchDiscussion()
            setAIAnalysisSubTab('deepResearch')
            setActiveTab('ai-analysis')
            setNavFlyoutTab(null)
          },
        },
        {
          key: 'industryResearch',
          label: '产业研究',
          current: activeTab === 'ai-analysis' && aiAnalysisSubTab === 'industryResearch',
          onSelect: () => {
            clearPendingResearchDiscussion()
            setAIAnalysisSubTab('industryResearch')
            setActiveTab('ai-analysis')
            setNavFlyoutTab(null)
          },
        },
      ],
    }),
    [
      activeTab,
      aiAnalysisSubTab,
      clearPendingResearchDiscussion,
      marketOverviewSubTab,
      setAIAnalysisSubTab,
      setActiveTab,
      setMarketOverviewSubTab,
      setShortTermActiveSubTab,
      setTrendWatcherSubTab,
      shortTermActiveSubTab,
      trendWatcherSubTab,
    ],
  )

  const navFlyoutTitle = navFlyoutTab ? NAV_TABS.find((item) => item.tab === navFlyoutTab)?.label : undefined
  const navFlyoutItems = navFlyoutTab ? (secondaryNavItemsByTab[navFlyoutTab] ?? []) : []

  const handleToggle = () => {
    const next = !navigationExpanded
    onToggleNavigationExpanded()
    if (next) {
      setNavFlyoutTab(null)
      setExpandedNavTab(SECONDARY_NAV_TABS.has(activeTab) ? activeTab : null)
    } else {
      setExpandedNavTab(null)
    }
  }

  const handlePrimaryNavClick = (tab: Tab, event: ReactMouseEvent<HTMLButtonElement>) => {
    const hasSecondary = SECONDARY_NAV_TABS.has(tab)
    if (hasSecondary) {
      if (navigationExpanded) {
        setExpandedNavTab((prev) => (prev === tab ? null : tab))
        setNavFlyoutTab(null)
        return
      }
      const shellRect = navShellRef.current?.getBoundingClientRect()
      const buttonRect = event.currentTarget.getBoundingClientRect()
      setNavFlyoutAnchorY(
        shellRect ? buttonRect.top - shellRect.top + buttonRect.height / 2 : buttonRect.height / 2,
      )
      setNavFlyoutTab((prev) => (prev === tab ? null : tab))
      return
    }
    setActiveTab(tab)
    setExpandedNavTab(null)
    setNavFlyoutTab(null)
  }

  return (
    <div
      ref={navShellRef}
      data-testid="app-navigation-shell"
      data-expanded={navigationExpanded ? 'true' : 'false'}
      className={`relative ${navFlyoutTab ? 'z-[200]' : 'z-30'} flex shrink-0 transition-[width] duration-200 motion-reduce:transition-none ${
        navigationExpanded ? 'w-60' : 'w-[72px]'
      }`}
    >
      <aside className="flex min-h-0 w-full shrink-0 flex-col border-r border-[var(--g-border-subtle)] bg-[var(--g-surface)]">
        <div className="shrink-0 px-3 pt-2.5 pb-1.5">
          <button
            data-testid="navigation-toggle"
            type="button"
            onClick={handleToggle}
            aria-label={navigationExpanded ? '收起导航' : '展开导航'}
            aria-expanded={navigationExpanded}
            title={navigationExpanded ? '收起导航' : '展开导航'}
            className={`g-nav-item flex h-10 w-full items-center ${
              navigationExpanded ? 'justify-start gap-3 px-3.5' : 'mx-auto w-11 justify-center'
            }`}
          >
            <NavigationToggleIcon expanded={navigationExpanded} />
            {navigationExpanded && (
              <span className="min-w-0 flex-1 truncate text-left text-xs font-medium">收起导航</span>
            )}
          </button>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden px-3 py-1.5" aria-label="一级导航">
          {NAV_TABS.map(({ tab, label, icon }) => {
            const hasSecondary = SECONDARY_NAV_TABS.has(tab)
            const secondaryExpanded = navigationExpanded ? expandedNavTab === tab : navFlyoutTab === tab
            const inlineItems = secondaryNavItemsByTab[tab] ?? []
            const isActive = activeTab === tab

            return (
              <div key={tab} className="w-full shrink-0">
                <button
                  data-testid={`nav-tab-${tab}`}
                  type="button"
                  onClick={(event) => handlePrimaryNavClick(tab, event)}
                  aria-label={label}
                  aria-haspopup={hasSecondary && !navigationExpanded ? 'menu' : undefined}
                  aria-controls={hasSecondary && navigationExpanded ? `secondary-nav-group-${tab}` : undefined}
                  aria-expanded={hasSecondary ? secondaryExpanded : undefined}
                  className={[
                    'g-nav-item group relative flex h-11 shrink-0 items-center',
                    navigationExpanded ? 'w-full justify-start gap-3 px-3.5' : 'mx-auto w-12 justify-center',
                    isActive ? 'is-active' : secondaryExpanded ? 'is-expanded' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span className="relative flex h-6 w-6 items-center justify-center">
                    <PrimaryNavigationIcon name={icon} />
                    {tab === 'decision-center' && decisionUnreadHighPriorityCount > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 min-w-[18px] rounded-full bg-[var(--g-danger)] px-1 text-center text-[10px] font-semibold leading-4 text-white ring-2 ring-[var(--g-surface)]">
                        {decisionUnreadHighPriorityCount > 9 ? '9+' : decisionUnreadHighPriorityCount}
                      </span>
                    )}
                  </span>
                  {navigationExpanded && (
                    <span data-testid={`nav-label-${tab}`} className="min-w-0 flex-1 truncate text-left text-[13.5px]">
                      {label}
                    </span>
                  )}
                  {navigationExpanded && hasSecondary && <NavigationChevron expanded={secondaryExpanded} />}
                  <SidebarTooltip label={label} hidden={navigationExpanded || navFlyoutTab !== null} />
                </button>

                {navigationExpanded && hasSecondary && secondaryExpanded && inlineItems.length > 0 && (
                  <div
                    id={`secondary-nav-group-${tab}`}
                    role="group"
                    aria-label={`${label}二级导航`}
                    className="mt-1 flex flex-col gap-0.5 pl-4"
                  >
                    {inlineItems.map((item) => (
                      <button
                        key={item.key}
                        data-testid={`secondary-nav-${tab}-${item.key}`}
                        type="button"
                        onClick={item.onSelect}
                        aria-current={item.current ? 'page' : undefined}
                        className={[
                          'g-nav-subitem flex min-h-11 w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13px]',
                          item.current ? 'is-current' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            item.current ? 'bg-[var(--g-primary)]' : 'bg-[var(--g-border-strong)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          <QuantTradingOnboarding navigationExpanded={navigationExpanded} />
        </nav>

        <div className="flex shrink-0 flex-col gap-1 border-t border-[var(--g-border-subtle)] px-3 py-2.5">
          <button
            data-testid="open-message-center-btn"
            type="button"
            onClick={() => {
              setNavFlyoutTab(null)
              onOpenMessageCenter()
            }}
            className={[
              'g-nav-item group relative flex h-11 shrink-0 items-center',
              navigationExpanded ? 'w-full justify-start gap-3 px-3.5' : 'mx-auto w-12 justify-center',
              messageCenterOpen ? 'is-active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="打开消息中心"
            aria-expanded={messageCenterOpen}
          >
            <span className="relative flex h-6 w-6 items-center justify-center">
              <PrimaryNavigationIcon name="messages" />
              {messagesCount > 0 && (
                <span className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--g-warning)] ring-2 ring-[var(--g-surface)]" />
              )}
            </span>
            {navigationExpanded && (
              <span className="min-w-0 flex-1 truncate text-left text-[13.5px]">消息中心</span>
            )}
            <SidebarTooltip label="消息中心" hidden={navigationExpanded} />
          </button>

          <button
            data-testid="open-config-drawer-btn"
            type="button"
            onClick={() => {
              setNavFlyoutTab(null)
              onOpenConfigDrawer()
            }}
            className={[
              'g-nav-item group relative flex h-11 shrink-0 items-center',
              navigationExpanded ? 'w-full justify-start gap-3 px-3.5' : 'mx-auto w-12 justify-center',
              configDrawerOpen ? 'is-active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="打开配置中心"
            aria-expanded={configDrawerOpen}
          >
            <span className="relative flex h-6 w-6 items-center justify-center">
              <PrimaryNavigationIcon name="settings" />
            </span>
            {navigationExpanded && (
              <span className="min-w-0 flex-1 truncate text-left text-[13.5px]">配置中心</span>
            )}
            <SidebarTooltip label="配置中心" hidden={navigationExpanded} />
          </button>
        </div>
      </aside>

      {!navigationExpanded && navFlyoutTab && navFlyoutItems.length > 0 && (
        <div
          role="menu"
          aria-label={`${navFlyoutTitle ?? '模块'}二级导航`}
          style={{ top: navFlyoutAnchorY ?? 24 }}
          className="app-nav-flyout absolute left-full top-0 z-50 ml-2.5 flex max-h-[calc(100vh-var(--app-titlebar-height)-24px)] w-56 flex-col overflow-hidden rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] p-2 text-[var(--g-text-primary)] shadow-g-3"
        >
          <div className="px-3 pb-1.5 pt-1 text-[11px] font-medium tracking-wide text-[var(--g-text-tertiary)]">
            {navFlyoutTitle}
          </div>
          <div className="max-h-[min(430px,calc(100vh-var(--app-titlebar-height)-88px))] overflow-y-auto">
            <div className="flex flex-col gap-0.5">
              {navFlyoutItems.map((item) => (
                <button
                  key={item.key}
                  data-testid={`secondary-nav-${navFlyoutTab}-${item.key}`}
                  type="button"
                  role="menuitem"
                  onClick={item.onSelect}
                  className={[
                    'g-nav-subitem flex min-h-10 w-full items-center justify-between px-3 py-2 text-left text-[13px]',
                    item.current ? 'is-current' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span>{item.label}</span>
                  {item.current && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--g-primary)]" aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
