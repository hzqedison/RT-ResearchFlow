import { useEffect, useState } from 'react'
import { AppLogo } from './AppLogo'
import { quoteColor, useMarketIndexQuotes } from '../MarketContext/useMarketIndexQuotes'
import type { Tab } from '../../store/appStore'

const TAB_TITLES: Partial<Record<Tab, string>> = {
  'decision-center': '今日看板',
  'stock-chart': '股票走势图',
  'trend-watcher': '长线趋势',
  'industry-heatmap': '大盘云图',
  'market-heatmap': '大盘云图',
  'short-term-strategy': '短线策略',
  feed: '资讯情报台',
  'ai-analysis': 'AI 分析与深度研究',
}

function MinimizeIcon() {
  return <span className="block h-[1.5px] w-3 rounded-full bg-current" aria-hidden="true" />
}

function MaximizeIcon({ maximized }: { maximized: boolean }) {
  if (maximized) {
    return (
      <span className="relative block h-3 w-3" aria-hidden="true">
        <span className="absolute left-0 top-1 h-2 w-2 rounded-[2px] border-[1.5px] border-current" />
        <span className="absolute right-0 top-0 h-2 w-2 rounded-[2px] border-[1.5px] border-current bg-[var(--g-surface)]" />
      </span>
    )
  }
  return <span className="block h-3 w-3 rounded-[2px] border-[1.5px] border-current" aria-hidden="true" />
}

function CloseIcon() {
  return (
    <span className="relative block h-3.5 w-3.5" aria-hidden="true">
      <span className="absolute left-1/2 top-1/2 h-[1.5px] w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-full bg-current" />
      <span className="absolute left-1/2 top-1/2 h-[1.5px] w-3.5 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full bg-current" />
    </span>
  )
}

function formatTime(ms: number | null): string {
  if (!ms) return '待更新'
  return `${new Date(ms).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} 已更新`
}

export function AppTitleBar({
  navigationExpanded,
  activeTab,
}: {
  navigationExpanded: boolean
  activeTab?: Tab
}) {
  const [isMaximized, setIsMaximized] = useState(false)
  const { quotes, updatedAt } = useMarketIndexQuotes()
  const visibleQuotes = quotes.filter(
    (quote) => quote.code === '000001.SH' || quote.code === '399001.SZ' || quote.code === '399006.SZ',
  )
  const currentSectionTitle = (activeTab && TAB_TITLES[activeTab]) || '本地投研工作台'

  useEffect(() => {
    let disposed = false
    void window.api.windowControls.isMaximized().then((value) => {
      if (!disposed) setIsMaximized(value)
    })
    const cleanup = window.api.windowControls.onMaximizedChanged(setIsMaximized)
    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return (
    <header className="electron-drag flex h-14 shrink-0 items-center border-b border-[var(--g-border-subtle)] bg-[var(--g-surface)] text-[var(--g-text-secondary)]">
      <div
        className={`flex h-full shrink-0 items-center px-4 transition-[width] duration-200 motion-reduce:transition-none ${
          navigationExpanded ? 'w-60 gap-2.5' : 'w-[72px] justify-center'
        }`}
      >
        <AppLogo size={24} className="electron-no-drag shrink-0" />
        {navigationExpanded && (
          <span className="min-w-0 truncate text-[15px] font-medium tracking-[-0.01em] text-[var(--g-text-primary)]">
            RT-ResearchFlow
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
        {!navigationExpanded && (
          <>
            <span className="truncate text-sm font-medium text-[var(--g-text-primary)]">RT-ResearchFlow</span>
            <span className="text-[var(--g-border-strong)]" aria-hidden="true">/</span>
          </>
        )}
        <span className="truncate text-sm font-medium text-[var(--g-text-primary)]">
          {currentSectionTitle}
        </span>
      </div>

      <div className="electron-no-drag ml-auto flex min-w-0 items-center gap-2 px-3">
        {visibleQuotes.map((quote) => (
          <span
            key={quote.code}
            className="whitespace-nowrap rounded-full bg-[var(--g-surface-container)] px-3 py-1 text-xs tabular-nums text-[var(--g-text-secondary)]"
          >
            {quote.name}{' '}
            <b className="font-semibold text-[var(--g-text-primary)]">{quote.price.toFixed(2)}</b>
            <span className={`ml-1.5 font-medium ${quoteColor(quote.change)}`}>
              {quote.change > 0 ? '+' : ''}
              {quote.change.toFixed(2)}%
            </span>
          </span>
        ))}
        <span className="whitespace-nowrap rounded-full border border-[var(--g-border-subtle)] bg-[var(--g-surface)] px-2.5 py-1 text-[11px] tabular-nums text-[var(--g-text-tertiary)]">
          {formatTime(updatedAt)}
        </span>
      </div>

      <div className="electron-no-drag flex h-full items-stretch">
        <button
          type="button"
          className="flex w-11 items-center justify-center text-[var(--g-text-secondary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--g-primary)]"
          aria-label="最小化窗口"
          title="最小化"
          onClick={() => {
            void window.api.windowControls.minimize()
          }}
        >
          <MinimizeIcon />
        </button>
        <button
          type="button"
          className="flex w-11 items-center justify-center text-[var(--g-text-secondary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--g-primary)]"
          aria-label={isMaximized ? '还原窗口' : '最大化窗口'}
          title={isMaximized ? '还原' : '最大化'}
          onClick={() => {
            void window.api.windowControls.toggleMaximize()
          }}
        >
          <MaximizeIcon maximized={isMaximized} />
        </button>
        <button
          type="button"
          className="flex w-11 items-center justify-center text-[var(--g-text-secondary)] transition-colors hover:bg-[#d93025] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400"
          aria-label="关闭窗口"
          title="关闭"
          onClick={() => {
            void window.api.windowControls.close()
          }}
        >
          <CloseIcon />
        </button>
      </div>
    </header>
  )
}
