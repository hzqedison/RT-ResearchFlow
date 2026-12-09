import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from '../../store/appStore'
import type { ImpactRating } from '../../../electron/main/database/types'

const RATINGS: { value: ImpactRating | null; label: string }[] = [
  { value: null, label: '全部影响' },
  { value: 'CRITICAL', label: '重大' },
  { value: 'IMPORTANT', label: '重要' },
  { value: 'GENERAL', label: '一般' },
]

export function FilterBar() {
  const { selectedRating, searchQuery, setFilter, scanStatus, isScanning, unreadCount } = useAppStore(
    useShallow((s) => ({
      selectedRating: s.selectedRating,
      searchQuery: s.searchQuery,
      setFilter: s.setFilter,
      scanStatus: s.scanStatus,
      isScanning: s.isScanning,
      unreadCount: s.unreadCount,
    })),
  )

  function formatTime(ms: number | null | undefined): string {
    if (!ms) return '暂无扫描'
    const bjMs = ms + 8 * 60 * 60 * 1000
    const date = new Date(bjMs)
    const hh = String(date.getUTCHours()).padStart(2, '0')
    const mm = String(date.getUTCMinutes()).padStart(2, '0')
    return `${hh}:${mm}`
  }

  return (
    <div className="flex shrink-0 flex-col gap-2.5 border-b border-[var(--g-border-subtle)] bg-[var(--g-surface)] px-3.5 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex shrink-0 items-center rounded-full bg-[var(--g-surface-container)] p-0.5">
          {RATINGS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilter({ selectedRating: value })}
              className={[
                'whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                selectedRating === value
                  ? 'bg-[var(--g-primary)] text-[var(--g-on-primary)] shadow-g-1'
                  : 'text-[var(--g-text-secondary)] hover:text-[var(--g-text-primary)]',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="搜索标题 / 摘要 / 股票代码"
          value={searchQuery}
          onChange={(e) => setFilter({ searchQuery: e.target.value })}
          className="g-input ml-auto h-8 min-w-[160px] flex-1 px-3.5 text-xs"
        />
      </div>
      <div className="flex items-center justify-between gap-3 px-1 text-[11px] tabular-nums text-[var(--g-text-tertiary)]">
        <span>
          上次 {formatTime(scanStatus?.lastScanAt)} · {isScanning ? '自动扫描中' : '扫描待命'}
        </span>
        <span>{unreadCount > 0 ? `${unreadCount} 条未读` : '暂无未读'}</span>
      </div>
    </div>
  )
}
