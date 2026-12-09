import type { DecisionCenterViewMode } from '../../store/appStore'

interface SignalFiltersProps {
  status: string
  type: string
  source: string
  portfolioOnly: boolean
  minPriority: number
  viewMode: DecisionCenterViewMode
  onStatusChange: (value: string) => void
  onTypeChange: (value: string) => void
  onSourceChange: (value: string) => void
  onPortfolioOnlyChange: (value: boolean) => void
  onMinPriorityChange: (value: number) => void
  onViewModeChange: (value: DecisionCenterViewMode) => void
}

const SOURCE_OPTIONS = [
  ['all', '全部来源'],
  ['trend', '趋势'],
  ['short_term', '短线'],
  ['sector_flow', '板块资金'],
  ['news', '资讯'],
  ['ai', 'AI'],
]

const TYPE_OPTIONS = [
  ['all', '全部类型'],
  ['OPPORTUNITY', '机会'],
  ['ALERT', '预警'],
  ['RISK', '风险'],
  ['INFO', '信息'],
]

const STATUS_OPTIONS = [
  ['active', '待处理'],
  ['all', '全部'],
  ['NEW', '未读'],
  ['WATCHING', '关注中'],
  ['READ', '已读'],
]

export function SignalFilters({
  status,
  type,
  source,
  minPriority,
  viewMode,
  onStatusChange,
  onTypeChange,
  onSourceChange,
  onPortfolioOnlyChange,
  onMinPriorityChange,
  onViewModeChange,
}: SignalFiltersProps) {
  const minPriorityPct = ((minPriority - 1) / 4) * 100
  const chipBase =
    'rounded-full border px-3 py-1 text-xs font-medium leading-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--g-primary)]'
  const viewActiveClass = 'border-transparent bg-[var(--g-primary)] text-[var(--g-on-primary)] shadow-g-1'
  const tonalActiveClass = 'border-transparent bg-[var(--g-surface-tint)] text-[var(--g-primary-tonal-text)]'
  const inactiveChipClass =
    'border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-secondary)] hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]'
  const selectClass =
    'h-7 rounded-full border border-[var(--g-border)] bg-[var(--g-surface)] px-2.5 text-xs text-[var(--g-text-secondary)] outline-none transition-colors hover:bg-[var(--g-surface-container)] focus:border-[var(--g-primary)]'

  const compactSources = SOURCE_OPTIONS.filter(
    ([value]) => value === 'all' || value === 'trend' || value === 'short_term' || value === 'news',
  )
  const extraSourceOptions = SOURCE_OPTIONS.filter(
    ([value]) => value !== 'all' && !compactSources.some(([compactValue]) => compactValue === value),
  )
  const visibleStatusOptions = STATUS_OPTIONS.filter(([value]) => value !== 'READ')
  const isPortfolioView = viewMode === 'portfolio'

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="看板视图">
        <button
          type="button"
          data-testid="decision-view-mode-portfolio"
          aria-pressed={viewMode === 'portfolio'}
          onClick={() => onViewModeChange('portfolio')}
          className={`${chipBase} ${isPortfolioView ? viewActiveClass : inactiveChipClass}`}
        >
          组合
        </button>
        <button
          type="button"
          data-testid="decision-view-mode-market"
          aria-pressed={viewMode === 'market'}
          onClick={() => onViewModeChange('market')}
          className={`${chipBase} ${!isPortfolioView ? viewActiveClass : inactiveChipClass}`}
        >
          全部信号
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {visibleStatusOptions.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onStatusChange(value)}
            className={`${chipBase} ${status === value ? tonalActiveClass : inactiveChipClass}`}
          >
            {label}
          </button>
        ))}
        <select
          value={type}
          onChange={(e) => {
            if (!isPortfolioView && e.target.value === 'portfolio') {
              onPortfolioOnlyChange(true)
              return
            }
            if (!isPortfolioView) onPortfolioOnlyChange(false)
            onTypeChange(e.target.value === 'portfolio' ? 'all' : e.target.value)
          }}
          className={selectClass}
          aria-label="类型筛选"
        >
          <option value="all">全部类型</option>
          {TYPE_OPTIONS.filter(([value]) => value !== 'all').map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {compactSources.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => onSourceChange(value)}
            className={`${chipBase} ${source === value ? tonalActiveClass : inactiveChipClass}`}
          >
            {label}
          </button>
        ))}
        <select
          value={extraSourceOptions.some(([value]) => value === source) ? source : 'all'}
          onChange={(e) => onSourceChange(e.target.value)}
          className={selectClass}
          aria-label="更多来源"
        >
          <option value="all">更多来源</option>
          {extraSourceOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <label className="grid grid-cols-[64px_minmax(0,1fr)_36px] items-center gap-2 pt-0.5 text-xs text-[var(--g-text-secondary)]">
        <span className="shrink-0">最低优先级</span>
        <span className="relative flex h-6 min-w-0 items-center">
          <span className="pointer-events-none absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--g-border)]" />
          <span
            className="pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[var(--g-primary)]"
            style={{ width: `${minPriorityPct}%` }}
          />
          <input
            data-testid="decision-min-priority-filter"
            type="range"
            min={1}
            max={5}
            value={minPriority}
            onChange={(e) => onMinPriorityChange(Number(e.target.value))}
            className="decision-priority-range relative z-10 h-6 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--g-primary)] focus-visible:ring-offset-1"
          />
        </span>
        <span className="text-right font-semibold tabular-nums text-[var(--g-text-primary)]">P{minPriority}+</span>
      </label>
    </div>
  )
}
