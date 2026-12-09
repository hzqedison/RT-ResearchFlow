import { ipcRenderer } from 'electron'
import type {
  AppSettingsRow,
  AppUpdateCheck,
  AppUpdateDownload,
  AppUpdateInfo,
  AppUpdateProgress,
  AppUpdateResult,
  ConceptSource,
  DecisionCenterFiltersPreference,
  DiagnosticReadiness,
  EvaluationCounts,
  FactSyncReceipt,
  HistoricalDailyProgressResult,
  SupportDiagnosticPreview,
  SupportFeedbackResult,
  SupportFeedbackSaveOutcome,
} from '../types'

export const systemApi = {
  app: {
      relaunch: (): Promise<void> => ipcRenderer.invoke('app:relaunch'),
    },
  appUpdates: {
      info: () => ipcRenderer.invoke('appUpdates:info') as Promise<AppUpdateResult<AppUpdateInfo>>,
      check: (includePrereleases: boolean) => ipcRenderer.invoke('appUpdates:check', includePrereleases) as Promise<AppUpdateResult<AppUpdateCheck>>,
      chooseDirectory: () => ipcRenderer.invoke('appUpdates:chooseDirectory') as Promise<AppUpdateResult<AppUpdateInfo>>,
      download: (version: string) => ipcRenderer.invoke('appUpdates:download', version) as Promise<AppUpdateResult<AppUpdateDownload>>,
      cancel: () => ipcRenderer.invoke('appUpdates:cancel') as Promise<AppUpdateResult<void>>,
      showInstaller: () => ipcRenderer.invoke('appUpdates:showInstaller') as Promise<AppUpdateResult<void>>,
      onProgress: (listener: (value: AppUpdateProgress) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, value: AppUpdateProgress) => listener(value)
        ipcRenderer.on('appUpdates:progress', handler)
        return () => { ipcRenderer.removeListener('appUpdates:progress', handler) }
      },
    },
  // ── Settings ───────────────────────────────────────────
    settings: {
      get: () => ipcRenderer.invoke('settings:get'),
      update: (data: Partial<Omit<AppSettingsRow, 'id'>>) =>
        ipcRenderer.invoke('settings:update', data),
      getDecisionCenterFilters: () => ipcRenderer.invoke('settings:getDecisionCenterFilters') as Promise<DecisionCenterFiltersPreference | null>,
      setDecisionCenterFilters: (filters: DecisionCenterFiltersPreference) =>
        ipcRenderer.invoke('settings:setDecisionCenterFilters', filters) as Promise<DecisionCenterFiltersPreference>,
      getTheme: () => ipcRenderer.invoke('settings:getTheme') as Promise<string>,
      setTheme: (theme: string) => ipcRenderer.invoke('settings:setTheme', theme) as Promise<void>,
      getMarketHeatmapProvider: () => ipcRenderer.invoke('settings:getMarketHeatmapProvider') as Promise<'sina' | 'eastmoney' | 'tushare'>,
      setMarketHeatmapProvider: (provider: 'sina' | 'eastmoney' | 'tushare') => ipcRenderer.invoke('settings:setMarketHeatmapProvider', provider) as Promise<'ok'>
    },
  // ── Diagnostics (FR-192) ──────────────────────────────
    supportDiagnostics: {
      generatePreview: () => ipcRenderer.invoke('supportDiagnostics:generatePreview') as Promise<SupportFeedbackResult<SupportDiagnosticPreview>>,
      savePreview: (previewId: string) => ipcRenderer.invoke('supportDiagnostics:savePreview', previewId) as Promise<SupportFeedbackResult<SupportFeedbackSaveOutcome>>
    },
  diagnostics: {
      getHistoricalDailyProgress: () => ipcRenderer.invoke('diagnostics:getHistoricalDailyProgress') as Promise<HistoricalDailyProgressResult>,
      getHealth: () => ipcRenderer.invoke('diagnostics:getHealth') as Promise<
        | {
            ok: true
            data: {
              status: 'ok' | 'warning' | 'error'
              checkedAt: number
              summary: Record<'ok' | 'warning' | 'error', number> & Partial<EvaluationCounts>
              selectedConceptSource?: ConceptSource
              dailyCloseQuality?: {
                targetTradeDays: number
                retentionTradeDays: number
                actualTradeDays: number
                totalRows: number
                earliestTradeDate: string | null
                latestTradeDate: string | null
                fields: Record<'open' | 'high' | 'low' | 'close' | 'pctChg' | 'vol' | 'turnoverRate', {
                  missingRows: number
                  missingRate: number | null
                }>
                cleanup: {
                  status: 'never' | 'running' | 'success' | 'failed'
                  startedAt: number | null
                  completedAt: number | null
                  retainTradeDays: number | null
                  removedRows: number | null
                  remainingTradeDays: number | null
                  message: string | null
                }
              }
              dataQuality?: {
                status: 'reliable' | 'degraded' | 'blocked'
                checkedAt: number
                fingerprint: string
                persistedRunId: number | null
                persistedAt: number | null
                summary: Record<'reliable' | 'degraded' | 'blocked', number> & Partial<EvaluationCounts>
                datasets: Array<{
                  key: 'stockBasic' | 'tradeCalendar' | 'dailyMarket' | 'auction' | 'benchmarks' | 'financials'
                  title: string
                  status: 'reliable' | 'degraded' | 'blocked'
                  displayStatus?: DiagnosticReadiness['displayStatus']
                  evidence?: DiagnosticReadiness['evidence']
                  summary: string
                  recordCount: number
                  earliestDate: string | null
                  latestDate: string | null
                  sourceLabel: string
                  affectedModules: string[]
                  reasons: Array<{ code: string; message: string; severity: 'warning' | 'error' }>
                  action: null | {
                    key: 'syncStockBasic' | 'syncTradeCalendar' | 'syncHistoricalDaily' | 'syncMarketBenchmarks' | 'syncAuctionSnapshot' | 'syncLimitList'
                    label: string
                  }
                }>
              }
              groups: Array<{
                key: 'config' | 'freshness' | 'sync' | 'database'
                title: string
                items: Array<{
                  key: string
                  title: string
                  status: 'ok' | 'warning' | 'error'
                  displayStatus?: DiagnosticReadiness['displayStatus']
                  evidence?: DiagnosticReadiness['evidence']
                  message: string
                  detail?: string
                  recordCount?: number | null
                  latestDate?: string | null
                  checkedAt: number
                  actions?: Array<{
                    key: 'open-datasource' | 'open-ai-config' | 'syncStockBasic' | 'syncTradeCalendar' | 'syncHistoricalDaily' | 'syncMarketBenchmarks' | 'syncConceptMembers' | 'backfillDecisionSignals' | 'syncAuctionSnapshot' | 'syncLimitList'
                    label: string
                    kind: 'navigate' | 'run'
                  }>
                }>
              }>
            }
          }
        | { ok: false; error: string; message: string }
      >,
      runCheck: (action: 'refreshHealth' | 'refreshDataQuality' | 'syncStockBasic' | 'syncTradeCalendar' | 'syncHistoricalDaily' | 'syncMarketBenchmarks' | 'syncConceptMembers' | 'backfillDecisionSignals' | 'syncAuctionSnapshot' | 'syncLimitList') =>
        ipcRenderer.invoke('diagnostics:runCheck', { action }) as Promise<
          | { ok: true; data: { action: string; status: 'completed' | 'started'; message: string } & Partial<FactSyncReceipt> }
          | { ok: false; error: string; message: string; receipt?: FactSyncReceipt }
        >,
      onHistoricalDailyProgress: (cb: (p: {
        totalTradeDays: number
        processedTradeDays: number
        skippedTradeDays: number
        syncedTradeDays: number
        failedTradeDays: number
        currentTradeDate: string | null
        insertedRows: number
        message: string
      }) => void) => {
        const handler = (_: Electron.IpcRendererEvent, p: {
          totalTradeDays: number
          processedTradeDays: number
          skippedTradeDays: number
          syncedTradeDays: number
          failedTradeDays: number
          currentTradeDate: string | null
          insertedRows: number
          message: string
        }) => cb(p)
        ipcRenderer.on('diagnostics:historicalDailyProgress', handler)
        return () => { ipcRenderer.removeListener('diagnostics:historicalDailyProgress', handler) }
      }
    },
  // ── Data Safety (FR-196) ─────────────────────────────
    dataSafety: {
      getStatus: () => ipcRenderer.invoke('dataSafety:getStatus') as Promise<
        | {
            ok: true
            data: {
              status: 'ok' | 'warning' | 'error'
              checkedAt: number
              databasePath: string
              databaseSizeBytes: number | null
              backupDirectory: string
              latestBackupAt: number | null
              backupCount: number
              migrationVersion: number | null
              issues: Array<{ level: 'ok' | 'warning' | 'error'; message: string }>
            }
          }
        | { ok: false; error: string; message: string }
      >,
      createBackup: () => ipcRenderer.invoke('dataSafety:createBackup') as Promise<
        | { ok: true; data: { backupPath: string; backupSizeBytes: number; createdAt: number; deletedOldBackups: number; message: string } }
        | { ok: false; error: string; message: string }
      >,
      openBackupDirectory: () => ipcRenderer.invoke('dataSafety:openBackupDirectory') as Promise<
        | { ok: true; data: { backupDirectory: string } }
        | { ok: false; error: string; message: string }
      >,
      exportData: (scope: 'all' | 'portfolio' | 'forecasts' | 'decisionSignals' | 'settingsSummary') =>
        ipcRenderer.invoke('dataSafety:exportData', { scope }) as Promise<
          | { ok: true; data: { exportPath: string; scope: string; recordCounts: Record<string, number>; createdAt: number; message: string } }
          | { ok: false; error: string; message: string }
        >
    },
  // ── Lifecycle ──────────────────────────────────────────
    notifyReady: () => ipcRenderer.invoke('renderer:ready'),
  // ── Shell ──────────────────────────────────────────────
    openExternal: (url: string) => ipcRenderer.invoke('system:openExternal', url) as Promise<
      { ok: true } | { ok: false; error: 'INVALID_URL' | 'UNAUTHORIZED' | 'OPEN_FAILED' }
    >,
  // ── Window controls ───────────────────────────────────
    windowControls: {
      minimize: () => ipcRenderer.invoke('window:minimize') as Promise<void>,
      toggleMaximize: () => ipcRenderer.invoke('window:toggleMaximize') as Promise<void>,
      close: () => ipcRenderer.invoke('window:close') as Promise<void>,
      isMaximized: () => ipcRenderer.invoke('window:isMaximized') as Promise<boolean>,
      onMaximizedChanged: (listener: (isMaximized: boolean) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, isMaximized: boolean) => listener(isMaximized)
        ipcRenderer.on('window:maximized-changed', handler)
        return () => { ipcRenderer.removeListener('window:maximized-changed', handler) }
      },
    },
  // ── Push events ────────────────────────────────────────
    on: (
      channel:
        | 'scan:started'
        | 'scan:completed'
        | 'briefings:new'
        | 'catchup:status'
        | 'source:statusChanged'
        | 'network:statusChanged'
        | 'scan:source-progress'
        | 'scan:aiAnalysisAvailable'
        | 'datasource:stocksUpdated',
      listener: (data: unknown) => void
    ) => {
      ipcRenderer.on(channel, (_event, data) => listener(data))
      return () => { ipcRenderer.removeAllListeners(channel) }
    },
  off: (channel: string) => {
      ipcRenderer.removeAllListeners(channel)
    },
}
