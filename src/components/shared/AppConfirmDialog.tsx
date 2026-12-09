import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type AppConfirmDialogTone = 'default' | 'warning' | 'danger'

interface AppConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  children?: ReactNode
  tone?: AppConfirmDialogTone
  statusLabel?: string
  confirmLabel?: string
  cancelLabel?: string
  busy?: boolean
  error?: string | null
  testId?: string
  portalContainer?: HTMLElement | null
  onCancel: () => void
  onConfirm: () => void
}

const CLOSE_TRANSITION_MS = 140

const toneStyles: Record<
  AppConfirmDialogTone,
  {
    badge: string
    confirm: string
    defaultStatus: string
  }
> = {
  default: {
    badge: 'bg-[var(--g-surface-tint)] text-[var(--g-primary-tonal-text)]',
    confirm: 'bg-[var(--g-primary)] text-[var(--g-on-primary)] hover:bg-[var(--g-primary-hover)]',
    defaultStatus: '需要确认',
  },
  warning: {
    badge: 'bg-[var(--g-warning-soft)] text-[var(--g-warning)]',
    confirm: 'bg-[#e37400] text-white hover:bg-[#c56200]',
    defaultStatus: '请核对影响',
  },
  danger: {
    badge: 'bg-[var(--g-danger-soft)] text-[var(--g-danger)]',
    confirm: 'bg-[#d93025] text-white hover:bg-[#b3261e]',
    defaultStatus: '不可撤销',
  },
}

export function AppConfirmDialog({
  open,
  title,
  message,
  children,
  tone = 'default',
  statusLabel,
  confirmLabel = '确认',
  cancelLabel = '取消',
  busy = false,
  error,
  testId = 'app-confirm-dialog',
  portalContainer,
  onCancel,
  onConfirm,
}: AppConfirmDialogProps): JSX.Element | null {
  const titleId = useId()
  const messageId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)
  const closingRef = useRef(false)
  const busyRef = useRef(busy)
  const onCancelRef = useRef(onCancel)
  const [entered, setEntered] = useState(false)
  const styles = toneStyles[tone]

  useEffect(() => {
    busyRef.current = busy
    onCancelRef.current = onCancel
  }, [busy, onCancel])

  const requestClose = useCallback(() => {
    if (closingRef.current || busyRef.current) return
    closingRef.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onCancelRef.current()
      return
    }
    setEntered(false)
    closeTimerRef.current = window.setTimeout(() => onCancelRef.current(), CLOSE_TRANSITION_MS)
  }, [])

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const appRoot = document.getElementById('root')
    const rootWasInert = appRoot?.inert ?? false
    const inertAppRoot = !portalContainer || !appRoot?.contains(portalContainer)
    const backgroundSiblings = portalContainer
      ? Array.from(portalContainer.children)
          .filter(
            (element): element is HTMLElement =>
              element instanceof HTMLElement && !element.contains(dialogRef.current),
          )
          .map((element) => ({ element, wasInert: element.inert }))
      : []
    const previousBodyOverflow = document.body.style.overflow
    if (appRoot && inertAppRoot) appRoot.inert = true
    for (const sibling of backgroundSiblings) sibling.element.inert = true
    document.body.style.overflow = 'hidden'
    closingRef.current = false

    const frame = window.requestAnimationFrame(() => {
      setEntered(true)
      cancelButtonRef.current?.focus({ preventScroll: true })
    })
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)
      if (focusable.length === 0) {
        event.preventDefault()
        dialog.focus({ preventScroll: true })
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault()
        last.focus({ preventScroll: true })
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault()
        first.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', handleKeyDown)
      if (closeTimerRef.current != null) window.clearTimeout(closeTimerRef.current)
      if (appRoot && inertAppRoot) appRoot.inert = rootWasInert
      for (const sibling of backgroundSiblings) sibling.element.inert = sibling.wasInert
      document.body.style.overflow = previousBodyOverflow
      setEntered(false)
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus({ preventScroll: true })
    }
  }, [open, requestClose, portalContainer])

  if (!open) return null

  const dialog = (
    <div
      data-testid={`${testId}-overlay`}
      className="electron-no-drag fixed inset-0 z-[10020] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity duration-150 ease-out motion-reduce:transition-none dark:bg-black/65 ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={dialogRef}
        data-testid={testId}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        aria-busy={busy}
        tabIndex={-1}
        className={`relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-primary)] shadow-g-3 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
          entered ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.985] opacity-0'
        }`}
      >
        <header className="px-6 pt-6 pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[var(--g-text-tertiary)]">操作确认</div>
              <h2 id={titleId} className="mt-1 text-lg font-medium text-[var(--g-text-primary)]">
                {title}
              </h2>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${styles.badge}`}>
              {statusLabel ?? styles.defaultStatus}
            </span>
          </div>
          <div id={messageId} className="mt-2.5 text-sm leading-6 text-[var(--g-text-secondary)]">
            {message}
          </div>
        </header>

        {(children || error) && (
          <div className="space-y-3 px-6 py-2">
            {children}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--g-danger-border)] bg-[var(--g-danger-soft)] px-3.5 py-2.5 text-sm leading-5 text-[var(--g-danger)]"
              >
                {error}
              </div>
            )}
          </div>
        )}

        <footer className="flex items-center justify-end gap-2.5 px-6 pt-4 pb-5">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={busy}
            onClick={requestClose}
            className="g-pill-button g-pill-outlined h-10 min-w-20 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`g-pill-button h-10 min-w-28 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${styles.confirm}`}
          >
            {busy && (
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/35 border-t-current motion-reduce:animate-none"
              />
            )}
            {busy ? '正在处理' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>
  )

  return typeof document === 'undefined' ? dialog : createPortal(dialog, portalContainer ?? document.body)
}
