import { lazy, Suspense, useEffect } from 'react'
import type { InitializationFlowState } from '../Onboarding/initializationTaskModel'
import type { PriorityNewsPreviewState } from '../DecisionSignalToast/useDecisionSignalToastPreview'

const AppUpdates = lazy(() =>
  import('../AppUpdates/AppUpdates').then((m) => ({ default: m.AppUpdates })),
)
const SourceManager = lazy(() =>
  import('../SourceManager/SourceManager').then((m) => ({ default: m.SourceManager })),
)
const Settings = lazy(() =>
  import('../Settings/Settings').then((m) => ({ default: m.Settings })),
)
const AIConfig = lazy(() =>
  import('../AIConfig/AIConfig').then((m) => ({ default: m.AIConfig })),
)
const DataSource = lazy(() =>
  import('../DataSource/DataSource').then((m) => ({ default: m.DataSource })),
)
const DiagnosticsPanel = lazy(() =>
  import('../Diagnostics/DiagnosticsPanel').then((m) => ({ default: m.DiagnosticsPanel })),
)
const UserTierDevPanel = lazy(() =>
  import('./UserTierDevPanel').then((m) => ({ default: m.UserTierDevPanel })),
)
const PriorityNewsPreviewDevPanel = lazy(() =>
  import('./PriorityNewsPreviewDevPanel').then((m) => ({ default: m.PriorityNewsPreviewDevPanel })),
)

export type ConfigDrawerTab =
  | 'sources'
  | 'settings'
  | 'appearance'
  | 'ai-config'
  | 'datasource'
  | 'app-updates'
  | 'diagnostics'
  | 'user-tier-dev'
  | 'notification-preview-dev'

interface ConfigDrawerProps {
  open: boolean
  activeTab: ConfigDrawerTab
  onTabChange: (tab: ConfigDrawerTab) => void
  onClose: () => void
  onOpenGuide?: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  initializationFlow?: InitializationFlowState
  onStartInitialization?: () => void
  priorityNewsPreview?: PriorityNewsPreviewState
  onStartPriorityNewsPreview?: () => Promise<void>
  onShowNextPriorityNewsPreview?: () => Promise<void>
  onStopPriorityNewsPreview?: () => void
}

const CONFIG_TABS: Array<{ key: ConfigDrawerTab; label: string }> = [
  { key: 'sources', label: '监控源' },
  { key: 'settings', label: '设置' },
  { key: 'appearance', label: '外观' },
  { key: 'ai-config', label: 'AI配置' },
  { key: 'datasource', label: '数据源' },
  { key: 'app-updates', label: '应用更新' },
  { key: 'diagnostics', label: '诊断' },
  ...(import.meta.env.DEV
    ? [
        { key: 'user-tier-dev' as const, label: '用户层级' },
        { key: 'notification-preview-dev' as const, label: '通知验收' },
      ]
    : []),
]

function ConfigTabFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-[var(--g-bg-canvas)] text-sm text-[var(--g-text-secondary)]">
      正在加载配置面板...
    </div>
  )
}

export function ConfigDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  onOpenGuide,
  theme,
  onToggleTheme,
  initializationFlow,
  onStartInitialization,
  priorityNewsPreview,
  onStartPriorityNewsPreview,
  onShowNextPriorityNewsPreview,
  onStopPriorityNewsPreview,
}: ConfigDrawerProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div data-testid="config-drawer" className="electron-no-drag fixed inset-0 z-[9999] flex justify-end">
      <button
        type="button"
        aria-label="关闭配置抽屉"
        className="electron-no-drag absolute inset-0 bg-black/30 backdrop-blur-[1px] dark:bg-black/55"
        onClick={onClose}
      />
      <aside className="electron-no-drag relative z-[71] flex h-full w-[min(960px,92vw)] flex-col border-l border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-primary)] shadow-g-3 animate-[slideInFromRight_180ms_ease-out]">
        <div className="electron-no-drag flex flex-wrap items-center gap-3 border-b border-[var(--g-border-subtle)] bg-[var(--g-surface)] px-5 py-3.5">
          <div className="text-[15px] font-medium text-[var(--g-text-primary)]">配置中心</div>
          <div className="electron-no-drag flex max-w-full flex-wrap items-center gap-1 rounded-full bg-[var(--g-surface-container)] p-1">
            {CONFIG_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                data-testid={`config-tab-${tab.key}`}
                onClick={() => onTabChange(tab.key)}
                className={[
                  'electron-no-drag rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                  activeTab === tab.key
                    ? 'bg-[var(--g-primary)] text-[var(--g-on-primary)] shadow-g-1'
                    : 'text-[var(--g-text-secondary)] hover:bg-[var(--g-surface-container-high)] hover:text-[var(--g-text-primary)]',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          {onOpenGuide && (
            <button
              type="button"
              data-testid="config-open-onboarding-guide-btn"
              onClick={onOpenGuide}
              className="g-pill-button g-pill-tonal h-8 px-3.5 text-xs"
              aria-label="打开新用户引导"
            >
              新用户引导
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-[var(--g-text-secondary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]"
            aria-label="关闭"
          >
            ×
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
          <Suspense fallback={<ConfigTabFallback />}>
            {activeTab === 'sources' && (
              <div className="h-full overflow-hidden">
                <SourceManager />
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="h-full overflow-y-auto">
                <Settings />
              </div>
            )}
            {activeTab === 'appearance' && (
              <div data-testid="config-panel-appearance" className="h-full overflow-y-auto bg-[var(--g-bg-canvas)] p-6">
                <section className="g-surface mx-auto max-w-3xl p-6">
                  <div className="flex flex-col gap-1.5 border-b border-[var(--g-border-subtle)] pb-4">
                    <h2 className="text-base font-medium text-[var(--g-text-primary)]">外观与主题</h2>
                    <p className="text-sm leading-6 text-[var(--g-text-secondary)]">
                      采用 Google Material Design 3 色彩与层级规范。切换主题后会立即应用到全局界面并自动保存。
                    </p>
                  </div>
                  <div className="mt-5 flex flex-col gap-4 rounded-2xl bg-[var(--g-surface-container)]/70 p-4">
                    <div>
                      <div className="text-sm font-medium text-[var(--g-text-primary)]">当前主题</div>
                      <div className="mt-0.5 text-xs text-[var(--g-text-secondary)]">
                        {theme === 'dark' ? '暗色模式（Material Dark）' : '亮色模式（Material Light）'}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2.5" role="group" aria-label="主题模式">
                      <button
                        type="button"
                        onClick={() => {
                          if (theme !== 'light') onToggleTheme()
                        }}
                        className={[
                          'g-pill-button min-h-10 px-5 text-sm',
                          theme === 'light' ? 'g-pill-primary' : 'g-pill-outlined',
                        ].join(' ')}
                        aria-pressed={theme === 'light'}
                      >
                        亮色模式
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (theme !== 'dark') onToggleTheme()
                        }}
                        className={[
                          'g-pill-button min-h-10 px-5 text-sm',
                          theme === 'dark' ? 'g-pill-primary' : 'g-pill-outlined',
                        ].join(' ')}
                        aria-pressed={theme === 'dark'}
                      >
                        暗色模式
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            )}
            {activeTab === 'ai-config' && (
              <div data-testid="config-panel-ai-config" className="h-full overflow-hidden">
                <AIConfig />
              </div>
            )}
            {activeTab === 'datasource' && (
              <div data-testid="config-panel-datasource" className="h-full overflow-y-auto">
                <DataSource />
              </div>
            )}
            {activeTab === 'app-updates' && (
              <div data-testid="config-panel-app-updates" className="h-full overflow-hidden">
                <AppUpdates />
              </div>
            )}
            {activeTab === 'diagnostics' && (
              <div data-testid="config-panel-diagnostics" className="h-full overflow-hidden">
                <DiagnosticsPanel
                  onNavigateConfig={onTabChange}
                  onOpenGuide={onOpenGuide}
                  initializationFlow={initializationFlow}
                  onStartInitialization={onStartInitialization}
                />
              </div>
            )}
            {import.meta.env.DEV && activeTab === 'user-tier-dev' && (
              <div data-testid="config-panel-user-tier-dev" className="h-full overflow-hidden">
                <UserTierDevPanel />
              </div>
            )}
            {import.meta.env.DEV &&
              activeTab === 'notification-preview-dev' &&
              priorityNewsPreview &&
              onStartPriorityNewsPreview &&
              onShowNextPriorityNewsPreview &&
              onStopPriorityNewsPreview && (
                <div data-testid="config-panel-notification-preview-dev" className="h-full overflow-hidden">
                  <PriorityNewsPreviewDevPanel
                    state={priorityNewsPreview}
                    onStart={onStartPriorityNewsPreview}
                    onShowNext={onShowNextPriorityNewsPreview}
                    onStop={onStopPriorityNewsPreview}
                  />
                </div>
              )}
          </Suspense>
        </div>
      </aside>
    </div>
  )
}
