import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export type GoogleButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text'
export type GoogleButtonSize = 'sm' | 'md'

interface GoogleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GoogleButtonVariant
  size?: GoogleButtonSize
}

export function GoogleButton({
  variant = 'outlined',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: GoogleButtonProps) {
  const variantClasses: Record<GoogleButtonVariant, string> = {
    filled: 'g-pill-primary',
    tonal: 'g-pill-tonal',
    outlined: 'g-pill-outlined',
    text: 'bg-transparent border border-transparent text-[var(--g-primary-tonal-text)] hover:bg-[var(--g-surface-tint)]',
  }
  const sizeClasses: Record<GoogleButtonSize, string> = {
    sm: 'h-8 px-3.5 text-xs',
    md: 'h-9 px-4 text-sm',
  }
  return (
    <button
      type={type}
      className={[
        'g-pill-button disabled:cursor-not-allowed disabled:opacity-45',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    />
  )
}

interface GoogleCardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean
  padding?: 'none' | 'sm' | 'md'
}

export function GoogleCard({
  elevated = false,
  padding = 'md',
  className = '',
  ...rest
}: GoogleCardProps) {
  const padClasses = padding === 'none' ? '' : padding === 'sm' ? 'p-3' : 'p-4'
  return (
    <div
      className={[
        elevated ? 'g-surface-elevated' : 'g-surface',
        padClasses,
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    />
  )
}

interface GoogleChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
}

export function GoogleChip({ selected = false, className = '', type = 'button', ...rest }: GoogleChipProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--g-primary)]',
        selected
          ? 'border-transparent bg-[var(--g-surface-tint)] text-[var(--g-primary-tonal-text)]'
          : 'border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-secondary)] hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]',
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    />
  )
}

interface GoogleMetricTileProps {
  label: string
  value: ReactNode
  tone?: 'default' | 'primary' | 'danger' | 'success'
  testId?: string
  className?: string
}

export function GoogleMetricTile({
  label,
  value,
  tone = 'default',
  testId,
  className = '',
}: GoogleMetricTileProps) {
  const toneClass = tone === 'danger'
    ? 'text-[var(--g-danger)]'
    : tone === 'success'
      ? 'text-[var(--g-success)]'
      : tone === 'primary'
        ? 'text-[var(--g-primary)]'
        : 'text-[var(--g-text-primary)]'

  return (
    <div
      data-testid={testId}
      className={[
        'flex min-w-[88px] flex-col items-center justify-center rounded-xl border border-[var(--g-border-subtle)] bg-[var(--g-surface-container)]/60 px-3.5 py-2 text-center',
        className,
      ].filter(Boolean).join(' ')}
    >
      <div className="text-[11px] font-medium text-[var(--g-text-secondary)]">{label}</div>
      <div className={`mt-1 text-xl font-semibold leading-none tabular-nums ${toneClass}`}>{value}</div>
    </div>
  )
}

export function GoogleSearchInput({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="text"
      className={`g-input h-9 px-3.5 text-xs ${className}`}
      {...rest}
    />
  )
}
