import { formatBjDateTime } from './dateFormat'
import type { Briefing } from '../../../electron/main/database/types'

interface Props {
  briefing: Briefing
  isSelected: boolean
  onClick: () => void
  /** 点击「产业链」按钮的回调，传入标题+摘要文本；非 GENERAL 资讯时显示按钮 */
  onChainClick?: (text: string) => void
}

export function BriefingCard({ briefing, isSelected, onClick, onChainClick }: Props) {
  const isHighImpact = briefing.impactRating === 'CRITICAL' || briefing.impactRating === 'IMPORTANT'
  const impactText =
    briefing.impactRating === 'CRITICAL' ? '重大' : briefing.impactRating === 'IMPORTANT' ? '重要' : '一般'
  const timeStatusText =
    briefing.publicationTimeStatus === 'date_only'
      ? '日期可确认'
      : briefing.publicationTimeStatus === 'collected_fallback'
        ? '发布时间待校时'
        : null

  return (
    <article
      className={[
        'group cursor-pointer rounded-2xl border px-3.5 py-3 transition-all',
        isSelected
          ? 'border-[var(--g-primary)] bg-[var(--g-surface-tint)] shadow-g-1'
          : !briefing.isRead
            ? 'border-[var(--g-border)] bg-[var(--g-surface)] hover:border-[var(--g-border-strong)] hover:shadow-g-1'
            : 'border-[var(--g-border-subtle)] bg-[var(--g-surface)] hover:border-[var(--g-border)] hover:bg-[var(--g-surface-container)]/40',
        !briefing.isRead ? 'briefing-card-unread' : '',
        isHighImpact && !isSelected ? 'briefing-card-priority' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
    >
      <div className="mb-2 flex items-center gap-1.5">
        <span
          className={[
            'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
            briefing.impactRating === 'CRITICAL'
              ? 'bg-[var(--g-danger-soft)] text-[var(--g-danger)]'
              : briefing.impactRating === 'IMPORTANT'
                ? 'bg-[var(--g-warning-soft)] text-[var(--g-warning)]'
                : 'bg-[var(--g-surface-container)] text-[var(--g-text-secondary)]',
          ].join(' ')}
        >
          {impactText}
        </span>
        {isHighImpact && (
          <span className="rounded-full bg-[var(--g-surface-tint)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--g-primary-tonal-text)]">
            需验证
          </span>
        )}
        <span className="rounded-full bg-[var(--g-surface-container)] px-2.5 py-0.5 text-[11px] text-[var(--g-text-secondary)]">
          {briefing.sourceName}
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-[var(--g-text-tertiary)]">
          {timeStatusText && (
            <span
              className={
                briefing.publicationTimeStatus === 'collected_fallback'
                  ? 'text-[var(--g-warning)]'
                  : 'text-[var(--g-success)]'
              }
            >
              {timeStatusText}
            </span>
          )}
          <span>
            {briefing.publicationTimeStatus === 'date_only'
              ? briefing.publishedDateBJ
              : formatBjDateTime(briefing.publishedAt)}
          </span>
        </span>
      </div>

      <h3
        className={[
          'line-clamp-2 text-sm leading-snug',
          !briefing.isRead
            ? 'font-medium text-[var(--g-text-primary)]'
            : 'text-[var(--g-text-secondary)]',
        ].join(' ')}
      >
        {briefing.title}
      </h3>

      {briefing.summary && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--g-text-secondary)]">
          {briefing.summary}
        </p>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <span className="text-[11px] tabular-nums text-[var(--g-text-tertiary)]">
          影响分 {Math.round(briefing.impactRatingScore ?? 0)}
        </span>
        {onChainClick && briefing.impactRating !== 'GENERAL' && (
          <button
            type="button"
            className="rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--g-primary-tonal-text)] transition-colors hover:bg-[var(--g-surface-tint)]"
            onClick={(e) => {
              e.stopPropagation()
              onChainClick(`${briefing.title} ${briefing.summary ?? ''}`.trim())
            }}
          >
            产业链
          </button>
        )}
        {!briefing.isRead && (
          <span className="ml-auto h-2 w-2 rounded-full bg-[var(--g-primary)]" />
        )}
      </div>
    </article>
  )
}
