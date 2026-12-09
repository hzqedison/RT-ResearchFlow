import type { MessageCenterItem, MessageTone } from './messageCenterModel'

interface MessageCenterDrawerProps {
  open: boolean
  messages: MessageCenterItem[]
  onClose: () => void
}

const toneClass: Record<MessageTone, string> = {
  info: 'border-[var(--g-border-subtle)] bg-[var(--g-surface-tint)] text-[var(--g-primary-tonal-text)]',
  success: 'border-[var(--g-success-border)] bg-[var(--g-success-soft)] text-[var(--g-success)]',
  warning: 'border-[var(--g-warning-border)] bg-[var(--g-warning-soft)] text-[var(--g-warning)]',
  danger: 'border-[var(--g-danger-border)] bg-[var(--g-danger-soft)] text-[var(--g-danger)]',
}

export function MessageCenterDrawer({ open, messages, onClose }: MessageCenterDrawerProps) {
  if (!open) return null

  return (
    <div
      data-testid="message-center-drawer"
      className="app-overlay-below-titlebar fixed bottom-0 left-0 right-0 z-[68] flex justify-end"
    >
      <button
        type="button"
        aria-label="关闭消息中心"
        className="absolute inset-0 bg-black/25 backdrop-blur-[1px] dark:bg-black/50"
        onClick={onClose}
      />
      <aside className="relative z-[69] flex h-full w-[min(440px,92vw)] flex-col border-l border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-primary)] shadow-g-3 animate-[slideInFromRight_180ms_ease-out]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--g-border-subtle)] px-5 py-4">
          <div>
            <div className="text-[15px] font-medium text-[var(--g-text-primary)]">消息中心</div>
            <div className="mt-0.5 text-xs text-[var(--g-text-secondary)]">
              系统消息负责告知，业务处置仍回到对应模块。
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-[var(--g-text-secondary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]"
            aria-label="关闭消息中心"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="rounded-2xl bg-[var(--g-surface-container)]/70 p-6 text-center text-sm text-[var(--g-text-secondary)]">
              暂无需要关注的系统消息。
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((message) => (
                <article key={message.id} className={`rounded-2xl border p-3.5 ${toneClass[message.tone]}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{message.title}</div>
                      <div className="mt-1 text-xs leading-5 opacity-90">{message.description}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--g-surface)]/80 px-2.5 py-0.5 text-[11px] font-medium">
                      {message.source}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs opacity-85">
                    <span className="tabular-nums">{message.timeLabel ?? '刚刚'}</span>
                    {message.actionLabel && message.onAction && (
                      <button
                        type="button"
                        onClick={message.onAction}
                        className="rounded-full border border-current/40 bg-[var(--g-surface)]/75 px-3 py-1 text-xs font-medium transition-colors hover:bg-[var(--g-surface)]"
                      >
                        {message.actionLabel}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
