import { useShallow } from 'zustand/react/shallow'
import { useMemo } from 'react'
import { useAppStore } from '../../store/appStore'
import { DateArchive } from '../DateArchive/DateArchive'
import { FilterBar } from '../FilterBar/FilterBar'
import { BriefingFeed } from './BriefingFeed'
import { BriefingDetail } from '../BriefingDetail/BriefingDetail'
import { GoogleButton, GoogleMetricTile } from '../ui'

export function FeedWorkbench() {
  const { briefings, unreadCount, scanStatus, isScanning, selectedBriefingId, triggerManualScan } = useAppStore(useShallow((s) => ({ briefings: s.briefings, unreadCount: s.unreadCount, scanStatus: s.scanStatus, isScanning: s.isScanning, selectedBriefingId: s.selectedBriefingId, triggerManualScan: s.triggerManualScan })))

  const highImpactCount = useMemo(
    () => briefings.filter((item) => item.impactRating === 'CRITICAL' || item.impactRating === 'IMPORTANT').length,
    [briefings],
  )
  const feedPendingCount = useMemo(
    () =>
      briefings.filter(
        (item) => !item.isRead || item.impactRating === 'CRITICAL' || item.impactRating === 'IMPORTANT',
      ).length,
    [briefings],
  )
  const feedSourceCount = useMemo(
    () => new Set(briefings.map((item) => item.sourceName)).size,
    [briefings],
  )

  return (
    <div className="flex flex-1 overflow-hidden bg-[var(--g-bg-canvas)] text-[var(--g-text-primary)]">
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-hidden px-5 py-4">
        <header className="g-surface flex shrink-0 flex-wrap items-center gap-4 px-5 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="text-[22px] font-medium tracking-[-0.015em] text-[var(--g-text-primary)]">
                资讯情报台
              </h1>
              <p className="text-xs text-[var(--g-text-secondary)]">
                先看影响，再读全文，最后进入验证
              </p>
            </div>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--g-text-secondary)]">
              将扫描、未读、重大事件与来源分组收束到同一工作流，减少无效信息噪音。
            </p>
          </div>

          <div data-testid="feed-summary-panel" className="flex shrink-0 items-stretch gap-3">
            <div className="grid grid-cols-4 items-stretch gap-2">
              <GoogleMetricTile label="重大影响" value={highImpactCount} tone="danger" testId="feed-summary-metric" />
              <GoogleMetricTile label="未读资讯" value={unreadCount} testId="feed-summary-metric" />
              <GoogleMetricTile label="待处理" value={feedPendingCount} testId="feed-summary-metric" />
              <GoogleMetricTile label="来源在线" value={feedSourceCount} tone="primary" testId="feed-summary-metric" />
            </div>

            <div
              data-testid="feed-summary-scan"
              className="flex min-w-[136px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--g-border-subtle)] bg-[var(--g-surface-container)]/50 px-3 py-2 text-center"
            >
              <GoogleButton
                variant="filled"
                size="sm"
                className="w-full"
                onClick={() => void triggerManualScan()}
                disabled={isScanning}
              >
                {isScanning ? '扫描中' : '立即扫描'}
              </GoogleButton>
              <div className="text-center text-[11px] leading-4 text-[var(--g-text-tertiary)] tabular-nums">
                {scanStatus?.lastScanAt
                  ? `上次 ${new Date(scanStatus.lastScanAt + 8 * 60 * 60 * 1000).toISOString().slice(11, 16)} · ${
                      isScanning ? '扫描中' : '扫描待命'
                    }`
                  : isScanning
                    ? '扫描中'
                    : '暂无扫描'}
              </div>
            </div>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[276px_minmax(380px,0.95fr)_minmax(440px,1.05fr)] gap-3.5 overflow-hidden">
          <aside className="g-surface min-h-0 overflow-hidden">
            <DateArchive />
          </aside>
          <section className="g-surface flex min-h-0 min-w-0 flex-col overflow-hidden">
            <FilterBar />
            <BriefingFeed />
          </section>
          <section className="g-surface min-h-0 min-w-0 overflow-hidden">
            <BriefingDetail briefingId={selectedBriefingId} />
          </section>
        </div>
      </div>
    </div>
  )
}
