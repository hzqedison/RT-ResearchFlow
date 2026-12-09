import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type AppToastTone = 'info' | 'success' | 'warning' | 'error'

interface AppToastProps {
  message: string | null
  tone?: AppToastTone
  duration?: number
  testId?: string
  onClose: () => void
}

const toneStyles: Record<AppToastTone, { dot: string; label: string }> = {
  info: { dot: 'bg-[var(--g-primary)]', label: '信息' },
  success: { dot: 'bg-[var(--g-success)]', label: '已完成' },
  warning: { dot: 'bg-[var(--g-warning)]', label: '请注意' },
  error: { dot: 'bg-[var(--g-danger)]', label: '操作失败' },
}

export function AppToast({
  message,
  tone = 'info',
  duration = 4500,
  testId = 'app-toast',
  onClose,
}: AppToastProps): JSX.Element | null {
  const [visible, setVisible] = useState(false)
  const onCloseRef = useRef(onClose)
  const closeTimerRef = useRef<number | null>(null)
  const styles = toneStyles[tone]

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!message) return
    const frame = window.requestAnimationFrame(() => setVisible(true))
    const timer = window.setTimeout(() => {
      setVisible(false)
      closeTimerRef.current = window.setTimeout(
        () => onCloseRef.current(),
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 140,
      )
    }, duration)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      if (closeTimerRef.current != null) window.clearTimeout(closeTimerRef.current)
      setVisible(false)
    }
  }, [duration, message])

  if (!message) return null
  const toast = (
    <div
      className="electron-no-drag pointer-events-none fixed inset-x-0 top-14 z-[10030] flex justify-center px-4"
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
    >
      <div
        data-testid={testId}
        role={tone === 'error' ? 'alert' : 'status'}
        className={`pointer-events-auto flex w-full max-w-[520px] items-start gap-3 rounded-2xl border border-[var(--g-border)] bg-[var(--g-surface)] px-4 py-3 text-[var(--g-text-primary)] shadow-g-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
      >
        <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium text-[var(--g-text-tertiary)]">{styles.label}</div>
          <div className="mt-0.5 text-sm leading-5">{message}</div>
        </div>
        <button
          type="button"
          aria-label="关闭提示"
          onClick={onClose}
          className="-mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg leading-none text-[var(--g-text-tertiary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]"
        >
          ×
        </button>
      </div>
    </div>
  )

  return typeof document === 'undefined' ? toast : createPortal(toast, document.body)
}
