import { ipcRenderer } from 'electron'
import { rollingValidationApi } from '../rollingValidationApi'
import type {
  AppendLedgerEvent,
  BlockStrategyTemplate,
  CapitalCatalog,
  CapitalReport,
  CapitalRequest,
  CapitalResult,
  ChipSummary,
  ClosingHalfHourSnapshot,
  CompleteDecisionJudgmentFollowUpPayload,
  CreateLedgerAccount,
  DecisionHistorySignalsResult,
  DecisionJudgmentDetail,
  DecisionJudgmentFollowUpRecord,
  DecisionJudgmentFollowUpTask,
  DecisionJudgmentListFilters,
  DecisionJudgmentSummary,
  DecisionOutcomeMemoryFilters,
  DecisionOutcomeMemoryResult,
  DecisionPortfolioRiskReview,
  DecisionReviewStats,
  DecisionReviewStatsFilters,
  DecisionSignalDateContext,
  DecisionSignalEventItem,
  DecisionSignalFilters,
  DecisionSignalItem,
  DecisionSignalResolution,
  DecisionSignalSummary,
  DipBuyRadarSnapshot,
  FirstYinSnapshot,
  IpcRendererEvent,
  LedgerAccount,
  LedgerRecord,
  LedgerResult,
  LedgerSnapshot,
  LimitBoardSnapshot,
  MacThsProductState,
  MacThsRequest,
  MacThsResult,
  MorningAuctionInsight,
  MorningAuctionInsightStatusSummary,
  MorningAuctionSnapshot,
  MorningAuctionTradeDateStatus,
  MorningAuctionVerificationStatus,
  PortfolioDashboardItem,
  PremarketCaptureActionResponse,
  PremarketCaptureStatusView,
  PremarketExplainResponse,
  PremarketPreparationReadResponse,
  PremarketPreparationRefreshResponse,
  PremarketScenarioReadResponse,
  PremarketScenarioRetryProgress,
  PremarketScenarioRetryResponse,
  RecoveryCommand,
  ReviewCommand,
  ReviewReportListFilters,
  ReviewReportSnapshot,
  SaveDecisionJudgmentPayload,
  SaveStrategyLabStrategyRequest,
  SavedReviewReportDetail,
  SavedReviewReportSummary,
  ScreenerInsight,
  ScreenerRankConfig,
  ScreenerSnapshot,
  SecondBoardSnapshot,
  StrategyBacktestProgress,
  StrategyBacktestReport,
  StrategyBacktestRunSummary,
  StrategyBacktestSignalSource,
  StrategyBacktestTradePlan,
  StrategyBacktestTradeRow,
  StrategyEffectivenessResult,
  StrategyLabMatchRow,
  StrategyLabRunRow,
  StrategyLabStrategyDetail,
  StrategyLabStrategySummary,
  TrendBenchmarkHealth,
  TrendWorkbenchSnapshot,
} from '../types'

export const strategyTradingApi = {
  // ── FR-124 Short-term Strategy ─────────────────────────
    shortTerm: {
      getActiveSubTab: () =>
        ipcRenderer.invoke('shortTerm:getActiveSubTab') as Promise<{
          ok: true
          subTab:
            | 'morningAuction'
            | 'closingHalfHour'
            | 'limitBoardMonitor'
            | 'secondBoardLeader'
            | 'firstYinDip'
            | 'dipBuyRadar'
            | 'strategyLab'
            | 'personalScreener'
            | 'chipMonitor'
            | 'conditionBlocks'
            | 'strategyBacktest'
        }>,
      setActiveSubTab: (
        subTab:
          | 'morningAuction'
          | 'closingHalfHour'
          | 'limitBoardMonitor'
          | 'secondBoardLeader'
          | 'firstYinDip'
          | 'dipBuyRadar'
          | 'strategyLab'
          | 'personalScreener'
          | 'chipMonitor'
          | 'conditionBlocks'
          | 'strategyBacktest'
      ) =>
        ipcRenderer.invoke('shortTerm:setActiveSubTab', { subTab }) as Promise<
          { ok: true } | { ok: false; error: 'INVALID_PARAM' }
        >,
      syncDataNow: (task: 'afterCloseDaily' | 'topList' | 'conceptMembers' | 'dailyOHLCV' | 'stockBasic') =>
        ipcRenderer.invoke('shortTerm:syncDataNow', { task }) as Promise<
          { ok: true } | { ok: false; error: 'INVALID_PARAM' | 'TUSHARE_DISABLED' | 'SYNC_FAILED' }
        >,
      refreshRtKNow: () =>
        ipcRenderer.invoke('shortTerm:refreshRtKNow') as Promise<
          | { ok: true; skipped: boolean }
          | { ok: false; error: string; message?: string }
        >,
      getStockMiniKline: (tsCode: string) =>
        ipcRenderer.invoke('shortTerm:getStockMiniKline', { tsCode }) as Promise<
          | { ok: true; rows: Array<{ tsCode: string; tradeDate: string; open: number | null; high: number | null; low: number | null; close: number; pctChg: number; amount: number | null }> }
          | { ok: false; error: string }
        >,
      getStockIntraday: (tsCode: string) =>
        ipcRenderer.invoke('shortTerm:getStockIntraday', { tsCode }) as Promise<
          | { ok: true; rows: Array<{ stockCode: string; tradeDate: string; tsMinute: string; open: number | null; high: number | null; low: number | null; close: number | null; vol: number | null; amount: number | null; fetchedAt: number }> }
          | { ok: false; error: string }
        >,
      getStockChips: (tsCode: string, tradeDate?: string) =>
        ipcRenderer.invoke('shortTerm:getStockChips', { tsCode, tradeDate }) as Promise<
          | { ok: true; data: Array<{ price: number; percent: number }> }
          | { ok: false; code: string }
        >,
      getStockFactor: (tsCode: string, tradeDate?: string) =>
        ipcRenderer.invoke('shortTerm:getStockFactor', { tsCode, tradeDate }) as Promise<
          | {
              ok: true
              data: {
                tsCode: string; tradeDate: string; close: number | null
                macdBfq: number | null; macdDifBfq: number | null; macdDeaBfq: number | null
                kdjKBfq: number | null; kdjDBfq: number | null; kdjBfq: number | null
                rsiBfq6: number | null; rsiBfq12: number | null
                bollUpperBfq: number | null; bollMidBfq: number | null; bollLowerBfq: number | null
                maBfq5: number | null; maBfq10: number | null; maBfq20: number | null; maBfq60: number | null
                turnoverRate: number | null; volumeRatio: number | null
                updays: number | null; downdays: number | null
              }
            }
          | { ok: false; code: string }
        >,
      getStockFactorHistory: (tsCode: string, startDate: string, dbOnly = false) =>
        ipcRenderer.invoke('shortTerm:getStockFactorHistory', { tsCode, startDate, dbOnly }) as Promise<
          | {
              ok: true
              data: Array<{
                tsCode: string; tradeDate: string; close: number | null
                macdBfq: number | null; macdDifBfq: number | null; macdDeaBfq: number | null
                kdjKBfq: number | null; kdjDBfq: number | null; kdjBfq: number | null
                rsiBfq6: number | null; rsiBfq12: number | null
                bollUpperBfq: number | null; bollMidBfq: number | null; bollLowerBfq: number | null
                maBfq5: number | null; maBfq10: number | null; maBfq20: number | null; maBfq60: number | null
                turnoverRate: number | null; volumeRatio: number | null
                updays: number | null; downdays: number | null
              }>
            }
          | { ok: false; code: string }
        >,
      morningAuction: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:morningAuction:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: MorningAuctionSnapshot
            tradeDateStatus: MorningAuctionTradeDateStatus
            insightStatus: MorningAuctionInsightStatusSummary
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:morningAuction:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: MorningAuctionSnapshot
            tradeDateStatus: MorningAuctionTradeDateStatus
            insightStatus: MorningAuctionInsightStatusSummary
          }>,
        generateInsights: (payload: { tradeDate: string; tsCode?: string; poolKey?: string; force?: boolean }) =>
          ipcRenderer.invoke('shortTerm:morningAuction:generateInsights', payload) as Promise<
            | { ok: true; tradeDate: string; generatedCount: number; failedCount: number; insights: MorningAuctionInsight[] }
            | { ok: false; error: { code: string; message: string; details?: string; recommendedTradeDate?: string | null } }
          >,
        getInsight: (payload: { tradeDate: string; tsCode: string; poolKey: string }) =>
          ipcRenderer.invoke('shortTerm:morningAuction:getInsight', payload) as Promise<
            | { ok: true; insight: MorningAuctionInsight | null }
            | { ok: false; error: { code: string; message: string } }
          >,
        updateVerification: (payload: {
          tradeDate: string; tsCode: string; poolKey: string; itemKey: string
          status: MorningAuctionVerificationStatus; reason?: string
        }) => ipcRenderer.invoke('shortTerm:morningAuction:updateVerification', payload) as Promise<
          | { ok: true; insight: MorningAuctionInsight }
          | { ok: false; error: { code: string; message: string } }
        >
      },
      closingHalfHour: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:closingHalfHour:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: ClosingHalfHourSnapshot
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:closingHalfHour:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: ClosingHalfHourSnapshot
          }>
      },
      limitBoardMonitor: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:limitBoardMonitor:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: LimitBoardSnapshot
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:limitBoardMonitor:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: LimitBoardSnapshot
          }>
      },
      secondBoardLeader: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:secondBoardLeader:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: SecondBoardSnapshot
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:secondBoardLeader:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: SecondBoardSnapshot
          }>
      },
      firstYinDip: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:firstYinDip:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: FirstYinSnapshot
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:firstYinDip:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: FirstYinSnapshot
          }>
      },
      dipBuyRadar: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:dipBuyRadar:get', { tradeDate }) as Promise<{
            ok: true
            snapshot: DipBuyRadarSnapshot
          }>,
        refresh: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:dipBuyRadar:refresh', { tradeDate }) as Promise<{
            ok: true
            snapshot: DipBuyRadarSnapshot
          }>
      },
      screener: {
        get: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:screener:get', { tradeDate }) as Promise<
            | { ok: true; snapshot: ScreenerSnapshot }
            | { ok: false; error: string; code: string }
          >,
        run: (tradeDate?: string) =>
          ipcRenderer.invoke('shortTerm:screener:run', { tradeDate }) as Promise<
            | { ok: true; snapshot: ScreenerSnapshot }
            | { ok: false; error: string; code: string }
          >,
        getRankConfig: () =>
          ipcRenderer.invoke('shortTerm:screener:getRankConfig') as Promise<
            | { ok: true; config: ScreenerRankConfig }
            | { ok: false; error: string; code: string }
          >,
        saveRankConfig: (payload: Partial<ScreenerRankConfig>) =>
          ipcRenderer.invoke('shortTerm:screener:saveRankConfig', payload) as Promise<
            | { ok: true; config: ScreenerRankConfig }
            | { ok: false; error: string; code: string }
          >,
        resetRankConfig: () =>
          ipcRenderer.invoke('shortTerm:screener:resetRankConfig') as Promise<
            | { ok: true; config: ScreenerRankConfig }
            | { ok: false; error: string; code: string }
          >,
        getInsight: (payload: { tradeDate?: string; tsCode: string; forceRefresh?: boolean }) =>
          ipcRenderer.invoke('shortTerm:screener:getInsight', payload) as Promise<
            | { ok: true; insight: ScreenerInsight }
            | { ok: false; error: string; code: string }
          >,
        batchInsight: (payload?: { tradeDate?: string; tsCodes?: string[]; limit?: number; forceRefresh?: boolean }) =>
          ipcRenderer.invoke('shortTerm:screener:batchInsight', payload ?? {}) as Promise<
            | { ok: true; results: ScreenerInsight[]; errors: { tsCode: string; error: string }[] }
            | { ok: false; error: string; code: string }
          >,
        onInsightProgress: (cb: (p: { current: number; total: number; tsCode: string; status: 'running' | 'done' | 'failed'; error?: string }) => void) => {
          const listener = (_: Electron.IpcRendererEvent, p: { current: number; total: number; tsCode: string; status: 'running' | 'done' | 'failed'; error?: string }) => cb(p)
          ipcRenderer.on('shortTerm:screener:insightProgress', listener)
          return () => { ipcRenderer.removeListener('shortTerm:screener:insightProgress', listener) }
        },
        /**
         * 全量补查题材（5 路并发按股票代码查 kpl_concept_cons）
         * 调用后通过 onSyncConceptsProgress / onSyncConceptsDone 监听进度
         */
        syncAllConcepts: () =>
          ipcRenderer.invoke('shortTerm:screener:syncAllConcepts') as Promise<
            | { ok: true; inserted: number; total: number }
            | { ok: false; error: string; code?: string }
          >,
        /**
         * 监听全量题材同步进度推送，返回清理函数
         */
        onSyncConceptsProgress: (cb: (p: { done: number; total: number }) => void) => {
          const listener = (_: Electron.IpcRendererEvent, p: { done: number; total: number }) => cb(p)
          ipcRenderer.on('shortTerm:screener:syncConcepts:progress', listener)
          return () => { ipcRenderer.removeListener('shortTerm:screener:syncConcepts:progress', listener) }
        },
        /**
         * 监听全量题材同步完成事件，返回清理函数
         */
        onSyncConceptsDone: (cb: (r: { inserted: number; total: number }) => void) => {
          const listener = (_: Electron.IpcRendererEvent, r: { inserted: number; total: number }) => cb(r)
          ipcRenderer.on('shortTerm:screener:syncConcepts:done', listener)
          return () => { ipcRenderer.removeListener('shortTerm:screener:syncConcepts:done', listener) }
        }
      },
      /**
       * 初始化历史日线数据（目标 480 个交易日，已有完整交易日自动跳过）
       * 调用后通过 onInitDailyDataProgress / onInitDailyDataDone 监听进度
       */
      initDailyData: () =>
        ipcRenderer.invoke('shortTerm:initDailyData') as Promise<
          | { ok: true }
          | { ok: false; error: string; code?: string }
        >,
      /**
       * 监听初始化进度推送，返回清理函数
       */
      onInitDailyDataProgress: (
        cb: (p: { done: number; total: number; date: string }) => void
      ) => {
        const listener = (_: Electron.IpcRendererEvent, p: { done: number; total: number; date: string }) => cb(p)
        ipcRenderer.on('shortTerm:initDailyData:progress', listener)
        return () => { ipcRenderer.removeListener('shortTerm:initDailyData:progress', listener) }
      },
      /**
       * 监听初始化完成事件，返回清理函数
       */
      onInitDailyDataDone: (cb: () => void) => {
        ipcRenderer.on('shortTerm:initDailyData:done', cb)
        return () => { ipcRenderer.removeListener('shortTerm:initDailyData:done', cb) }
      },
      // FR-153: 题材数据源切换
      getConceptSource: () =>
        ipcRenderer.invoke('shortTerm:getConceptSource') as Promise<
          { ok: true; source: 'kpl' | 'ths' | 'dc' }
        >,
      setConceptSource: (source: 'kpl' | 'ths' | 'dc') =>
        ipcRenderer.invoke('shortTerm:setConceptSource', { source }) as Promise<
          { ok: true } | { ok: false; error: string }
        >,
      getPublicConceptSyncStatus: () =>
        ipcRenderer.invoke('shortTerm:getPublicConceptSyncStatus') as Promise<import('../../shared/publicConceptSnapshots').PublicConceptSyncReply>,
      lookupCurrentPublicConcepts: (tsCode: string) =>
        ipcRenderer.invoke('shortTerm:lookupCurrentPublicConcepts', { tsCode }) as Promise<import('../../shared/publicConceptSnapshots').CurrentPublicConceptLookupReply>,
      syncPublicConceptSnapshots: () =>
        ipcRenderer.invoke('shortTerm:syncPublicConceptSnapshots') as Promise<import('../../shared/publicConceptSnapshots').PublicConceptSyncReply>,
      cancelPublicConceptSync: () =>
        ipcRenderer.invoke('shortTerm:cancelPublicConceptSync') as Promise<import('../../shared/publicConceptSnapshots').PublicConceptSyncReply>,
      syncConceptMembers: (source: string) =>
        ipcRenderer.invoke('shortTerm:syncConceptMembers', { source }) as Promise<
          { ok: true } | { ok: false; error: string }
        >,
      getConceptDataStatus: () =>
        ipcRenderer.invoke('shortTerm:getConceptDataStatus') as Promise<
          { ok: true; thsCount: number; thsSyncedAt: number | null; dcHasData: boolean }
        >,
      onConceptSyncProgress: (cb: (p: { source: string; current: number; total: number; message: string }) => void) => {
        const handler = (_: Electron.IpcRendererEvent, p: { source: string; current: number; total: number; message: string }) => cb(p)
        ipcRenderer.on('shortTerm:conceptSyncProgress', handler)
        return () => { ipcRenderer.removeListener('shortTerm:conceptSyncProgress', handler) }
      },
      /** 临时诊断：查 ths_concept_members 表数据格式，可在 DevTools console 调用 */
      diagnoseThs: (tsCode?: string) =>
        ipcRenderer.invoke('shortTerm:diagnoseThs', { tsCode }) as Promise<{
          ok: true; total: number
          samples: Array<{ ts_code: string; con_code: string; con_name: string | null }>
          stockFmt: number; conceptFmt: number
          conceptSource: string; testCode: string
          routedResult: Array<{ conceptCode: string; conceptName: string }>
        }>,
      /** 查询单只股票所属题材名称列表（供走势图展示，最多 8 个） */
      getStockConcepts: (tsCode: string) =>
        ipcRenderer.invoke('shortTerm:getStockConcepts', { tsCode }) as Promise<
          { ok: true; names: string[] } | { ok: false; error: string }
        >,
  
      // ── FR-156 筹码监控 ──────────────────────────────────
      chipMonitorStart: (payload?: {
        stocks?: { tsCode: string; stockName: string | null; source: 'screener' | 'watchlist' | 'morningAuction' | 'portfolio' }[]
        mode?: 'relative' | 'absolute'
        source?: 'screener' | 'watchlist' | 'morningAuction' | 'portfolio'
      }) =>
        ipcRenderer.invoke('shortTerm:chipMonitor:start', payload) as Promise<
          { ok: true } | { ok: false; error: string }
        >,
      chipMonitorGetStocks: () =>
        ipcRenderer.invoke('shortTerm:chipMonitor:getStocks') as Promise<{
          ok: true
          stocks: Array<{
            tsCode: string; source: 'watchlist' | 'screener' | 'morningAuction' | 'portfolio'
            stockName: string | null; addedAt: number
          }>
        }>,
      chipMonitorGetResults: (payload?: { mode?: 'relative' | 'absolute' }) =>
        ipcRenderer.invoke('shortTerm:chipMonitor:getResults', payload) as Promise<{
          ok: true
          results: Array<{
            tsCode: string; source?: 'watchlist' | 'screener' | 'morningAuction' | 'portfolio' | null
            stockName?: string | null
            tradeDate: string
            mode?: 'relative' | 'absolute'
            bottomPct: number | null; bottomAvgCost: number | null
            loosening1d: number | null; loosening3d: number | null; loosening5d: number | null
            loosening1dReason?: 'INSUFFICIENT_HISTORY' | 'LOW_BASE_PCT' | null
            loosening3dReason?: 'INSUFFICIENT_HISTORY' | 'LOW_BASE_PCT' | null
            loosening5dReason?: 'INSUFFICIENT_HISTORY' | 'LOW_BASE_PCT' | null
            updatedAt: number
            pctChg: number | null; turnoverRate: number | null; currentPrice: number | null
          }>
        }>,
      chipMonitorSyncWatchlist: (payload: { stocks: { tsCode: string; stockName: string | null }[] }) =>
        ipcRenderer.invoke('shortTerm:chipMonitor:syncWatchlist', payload) as Promise<
          { ok: true } | { ok: false; error: string }
        >,
      chipMonitorSyncPortfolio: () =>
        ipcRenderer.invoke('shortTerm:chipMonitor:syncPortfolio') as Promise<
          { ok: true; count: number } | { ok: false; error: string }
        >,
      /** 仅用 DB 现有数据重算筹码指标，不拉 API，适合切换计算模式时立即刷新 */
      chipMonitorRecompute: (payload?: { mode?: 'relative' | 'absolute' }) =>
        ipcRenderer.invoke('shortTerm:chipMonitor:recompute', payload) as Promise<
          { ok: true; success: number; failed: number }
        >,
      onChipMonitorProgress: (
        cb: (p: { done: number; total: number; currentStock: string }) => void
      ) => {
        const handler = (
          _: Electron.IpcRendererEvent,
          p: { done: number; total: number; currentStock: string }
        ) => cb(p)
        ipcRenderer.on('shortTerm:chipMonitor:progress', handler)
        return () => { ipcRenderer.removeListener('shortTerm:chipMonitor:progress', handler) }
      },
      onChipMonitorDone: (cb: (p: { success: number; failed: number }) => void) => {
        const handler = (_: Electron.IpcRendererEvent, p: { success: number; failed: number }) =>
          cb(p)
        ipcRenderer.on('shortTerm:chipMonitor:done', handler)
        return () => { ipcRenderer.removeListener('shortTerm:chipMonitor:done', handler) }
      },
  
      // ── FR-159 竞价回测 ─────────────────────────────────
      /** 触发回测同步（fire-and-forget，防重入） */
      backtestRun: (payload?: { days?: number; force?: boolean }) =>
        ipcRenderer.invoke('shortTerm:backtest:run', payload) as Promise<
          { ok: true } | { ok: false; error: 'TUSHARE_DISABLED' | 'JOB_RUNNING' }
        >,
      /** 查询运行状态和已有回测日期列表 */
      backtestGetStatus: () =>
        ipcRenderer.invoke('shortTerm:backtest:getStatus') as Promise<{
          ok: true
          running: boolean
          computedDates: string[]
          availableDates: string[]
          latestCloseTradeDate: string | null
        }>,
      /** 按日期范围查回测明细 */
      backtestGetDetails: (startDate: string, endDate: string) =>
        ipcRenderer.invoke('shortTerm:backtest:getDetails', { startDate, endDate }) as Promise<
          | {
              ok: true
              details: Array<{
                tradeDate: string
                tsCode: string
                stockName?: string | null
                pool: 'firstBoard' | 'secondBoard' | 'brokenBoard' | 'brokenConsec' | 'allMarket'
                buyPrice: number | null
                ret1d: number | null
                ret2d: number | null
                ret3d: number | null
                ret5d: number | null
                computedAt: number | null
                isOneWord: number
                // FR-163: 对应基准指数同期涨幅
                idxTodayPct?: number | null
                idxRet1d?: number | null
                idxRet2d?: number | null
                idxRet3d?: number | null
                idxRet5d?: number | null
              }>
            }
          | { ok: false; error: 'INVALID_PARAM' }
        >,
      /** 监听回测进度推送事件，返回清理函数 */
      onBacktestProgress: (cb: (p: { pct: number; message: string }) => void) => {
        const handler = (_: Electron.IpcRendererEvent, p: { pct: number; message: string }) =>
          cb(p)
        ipcRenderer.on('shortTerm:backtest:progress', handler)
        return () => { ipcRenderer.removeListener('shortTerm:backtest:progress', handler) }
      },
    },
  // ── FR-164: 长线趋势 Watchlist ──────────────────────────
    trend: {
      getWatchList: () =>
        ipcRenderer.invoke('trend:getWatchList') as Promise<{
          ok: boolean
          data?: Array<{
            tsCode: string
            stockName: string
            groupTag: string
            addedAt: number
            category: string
            subCategory: string
            notes: string
          }>
          error?: string
          message?: string
        }>,
      addStocks: (
        stocks: Array<{
          tsCode: string
          stockName: string
          groupTag?: string
          category?: string
          subCategory?: string
        }>
      ) =>
        ipcRenderer.invoke('trend:addStocks', stocks) as Promise<{
          ok: boolean; count?: number; error?: string; message?: string
        }>,
      searchStocks: (keyword: string) =>
        ipcRenderer.invoke('trend:searchStocks', keyword) as Promise<{
          ok: boolean
          data?: Array<{ tsCode: string; name: string }>
          error?: string
        }>,
      removeStock: ({ tsCode, subCategory }: { tsCode: string; subCategory?: string }) =>
        ipcRenderer.invoke('trend:removeStock', { tsCode, subCategory }) as Promise<{
          ok: boolean; error?: string
        }>,
      updateGroupTag: (tsCode: string, groupTag: string) =>
        ipcRenderer.invoke('trend:updateGroupTag', { tsCode, groupTag }) as Promise<{ ok: boolean; error?: string }>,
      updateNotes: (tsCode: string, subCategory: string, notes: string) =>
        ipcRenderer.invoke('trend:updateNotes', { tsCode, subCategory, notes }) as Promise<{
          ok: boolean; error?: string
        }>,
      getScores: () =>
        ipcRenderer.invoke('trend:getScores') as Promise<{
          ok: boolean
          data?: Array<{
            tsCode: string
            stockName: string
            groupTag: string
            category: string
            subCategory: string
            notes: string
            isPortfolio: boolean
            costPrice: number | null
            profitPct: number | null
            positionAdvice: 'HOLD' | 'WATCH' | 'TAKE_PROFIT' | 'STOP_LOSS' | null
            positionAdviceReason: string | null
            chip: ChipSummary | null
            totalScore: number | null
            maScore: number | null
            maAbove60: boolean | null
            alphaScore: number | null
            drawdown: number | null
            turnoverRatio: number | null
            macdAboveZero: boolean | null
            bollAboveMid: boolean | null
            price: number | null
            change: number | null
            dataSource: 'realtime' | 'eod'
            dataTime: string
          }>
          error?: string
        }>,
      getWorkbench: () =>
        ipcRenderer.invoke('trend:getWorkbench') as Promise<{
          ok: boolean
          data?: TrendWorkbenchSnapshot
          error?: string
          message?: string
        }>,
      getAlerts: (days?: number) =>
        ipcRenderer.invoke('trend:getAlerts', { days }) as Promise<{
          ok: boolean
          data?: Array<{
            id: number | undefined
            tsCode: string
            stockName: string
            alertType: string
            alertDate: string
            price: number | null
            refPrice: number | null
            createdAt: number
          }>
          error?: string
        }>,
      syncNow: (days?: number) =>
        ipcRenderer.invoke('trend:syncNow', { days }) as Promise<{ ok: boolean; error?: string; message?: string }>,
      backfillStocks: (tsCodes: string[]) =>
        ipcRenderer.invoke('trend:backfillStocks', { tsCodes }) as Promise<{
          ok: boolean
          data?: {
            requested: number
            synced: number
            skipped: number
            failed: number
            benchmark: TrendBenchmarkHealth
            stocks: Array<{
              tsCode: string
              provider: 'tushare' | 'eastmoney' | 'local-cache'
              latestTradeDate: string | null
              bars: number
              state: 'ready' | 'partial' | 'missing'
              message: string
              error: string | null
            }>
          }
          error?: string
          message?: string
        }>,
      onScoresUpdated: (cb: () => void) => {
        const listener = () => cb()
        ipcRenderer.on('trend:scoresUpdated', listener)
        return () => { ipcRenderer.removeListener('trend:scoresUpdated', listener) }
      },
      onAlert: (cb: (payload: {
        id: number
        tsCode: string
        stockName: string
        alertType: string
        alertDate: string
        price: number | null
        refPrice: number | null
      }) => void) => {
        const listener = (_event: IpcRendererEvent, data: Parameters<typeof cb>[0]) => cb(data)
        ipcRenderer.on('trend:alert', listener)
        return () => { ipcRenderer.removeListener('trend:alert', listener) }
      },
      onSyncProgress: (cb: (progress: { current: number; total: number; tradeDate: string }) => void) => {
        const listener = (_event: IpcRendererEvent, data: Parameters<typeof cb>[0]) => cb(data)
        ipcRenderer.on('trend:syncProgress', listener)
        return () => { ipcRenderer.removeListener('trend:syncProgress', listener) }
      },
      onSyncDone: (cb: (result: { synced: number; skipped: number; failed: number }) => void) => {
        const listener = (_event: IpcRendererEvent, data: Parameters<typeof cb>[0]) => cb(data)
        ipcRenderer.on('trend:syncDone', listener)
        return () => { ipcRenderer.removeListener('trend:syncDone', listener) }
      },
      onBackfillProgress: (cb: (progress: {
        current: number
        total: number
        tsCode: string
        status: 'synced' | 'skipped' | 'failed'
        provider: 'tushare' | 'eastmoney' | 'local-cache'
      }) => void) => {
        const listener = (_event: IpcRendererEvent, data: Parameters<typeof cb>[0]) => cb(data)
        ipcRenderer.on('trend:backfillProgress', listener)
        return () => { ipcRenderer.removeListener('trend:backfillProgress', listener) }
      },
      onBackfillDone: (cb: (result: {
        requested: number
        synced: number
        skipped: number
        failed: number
        benchmark: TrendBenchmarkHealth
      }) => void) => {
        const listener = (_event: IpcRendererEvent, data: Parameters<typeof cb>[0]) => cb(data)
        ipcRenderer.on('trend:backfillDone', listener)
        return () => { ipcRenderer.removeListener('trend:backfillDone', listener) }
      },
    },
  // ── FR-165: 今日决策看板 ──────────────────────────
    decision: {
      getTodaySignals: (filters?: DecisionSignalFilters) =>
        ipcRenderer.invoke('decision:getTodaySignals', filters ?? {}) as Promise<{
          ok: boolean
          data?: DecisionSignalItem[]
          carryover?: DecisionSignalItem[]
          context?: DecisionSignalDateContext
          error?: string
          message?: string
        }>,
      getSignalSummary: () =>
        ipcRenderer.invoke('decision:getSignalSummary') as Promise<{
          ok: boolean
          data?: DecisionSignalSummary
          error?: string
          message?: string
        }>,
      markRead: (id: number) =>
        ipcRenderer.invoke('decision:markRead', { id }) as Promise<{ ok: boolean; data?: DecisionSignalItem; error?: string; message?: string }>,
      watch: (id: number) =>
        ipcRenderer.invoke('decision:watch', { id }) as Promise<{ ok: boolean; data?: DecisionSignalItem; error?: string; message?: string }>,
      dismiss: (id: number, reason?: string, note?: string) =>
        ipcRenderer.invoke('decision:dismiss', { id, reason, note }) as Promise<{ ok: boolean; data?: DecisionSignalItem; error?: string; message?: string }>,
      resolve: (id: number, resolution: DecisionSignalResolution, note?: string) =>
        ipcRenderer.invoke('decision:resolve', { id, resolution, note }) as Promise<{ ok: boolean; data?: DecisionSignalItem; error?: string; message?: string }>,
      getTimeline: (id: number) =>
        ipcRenderer.invoke('decision:getTimeline', { id }) as Promise<{ ok: boolean; data?: DecisionSignalEventItem[]; error?: string; message?: string }>,
      getReviewStats: (filters?: DecisionReviewStatsFilters) =>
        ipcRenderer.invoke('decision:getReviewStats', filters ?? {}) as Promise<{ ok: boolean; data?: DecisionReviewStats; error?: string; message?: string }>,
      getHistorySignals: (filters?: DecisionReviewStatsFilters) =>
        ipcRenderer.invoke('decision:getHistorySignals', filters ?? {}) as Promise<{ ok: boolean; data?: DecisionHistorySignalsResult; error?: string; message?: string }>,
      getPortfolioRiskReview: (filters?: DecisionReviewStatsFilters) =>
        ipcRenderer.invoke('decision:getPortfolioRiskReview', filters ?? {}) as Promise<{ ok: boolean; data?: DecisionPortfolioRiskReview; error?: string; message?: string }>,
      getOutcomeMemory: (filters?: DecisionOutcomeMemoryFilters) =>
        ipcRenderer.invoke('decision:getOutcomeMemory', filters ?? {}) as Promise<{
          ok: boolean
          data?: DecisionOutcomeMemoryResult
          error?: string
          message?: string
        }>,
      saveReviewReport: (payload: {
        requestId: string
        periodStart: string
        periodEnd: string
        report: ReviewReportSnapshot
      }) =>
        ipcRenderer.invoke('decision:saveReviewReport', payload) as Promise<{
          ok: boolean
          data?: SavedReviewReportSummary
          error?: string
          message?: string
        }>,
      listReviewReports: (filters?: ReviewReportListFilters) =>
        ipcRenderer.invoke('decision:listReviewReports', filters ?? {}) as Promise<{
          ok: boolean
          data?: { items: SavedReviewReportSummary[]; total: number; offset: number; limit: number }
          error?: string
          message?: string
        }>,
      getReviewReport: (id: string) =>
        ipcRenderer.invoke('decision:getReviewReport', { id }) as Promise<{
          ok: boolean
          data?: SavedReviewReportDetail
          error?: string
          message?: string
        }>,
      deleteReviewReport: (id: string) =>
        ipcRenderer.invoke('decision:deleteReviewReport', { id }) as Promise<{
          ok: boolean
          data?: { id: string }
          error?: string
          message?: string
        }>,
      saveJudgment: (payload: SaveDecisionJudgmentPayload) =>
        ipcRenderer.invoke('decision:saveJudgment', payload) as Promise<{
          ok: boolean
          data?: DecisionJudgmentSummary & { projectedSignal: DecisionSignalItem | null }
          error?: string
          message?: string
        }>,
      listJudgments: (filters?: DecisionJudgmentListFilters) =>
        ipcRenderer.invoke('decision:listJudgments', filters ?? {}) as Promise<{
          ok: boolean
          data?: { items: DecisionJudgmentSummary[]; total: number; limit: number; offset: number }
          error?: string
          message?: string
        }>,
      getJudgment: (id: string) =>
        ipcRenderer.invoke('decision:getJudgment', { id }) as Promise<{
          ok: boolean
          data?: DecisionJudgmentDetail
          error?: string
          message?: string
        }>,
      listDueJudgmentFollowUps: (filters?: { now?: number; limit?: number; offset?: number }) =>
        ipcRenderer.invoke('decision:listDueJudgmentFollowUps', filters ?? {}) as Promise<{
          ok: boolean
          data?: { items: DecisionJudgmentFollowUpTask[]; total: number; limit: number; offset: number }
          error?: string
          message?: string
        }>,
      completeJudgmentFollowUp: (payload: CompleteDecisionJudgmentFollowUpPayload) =>
        ipcRenderer.invoke('decision:completeJudgmentFollowUp', payload) as Promise<{
          ok: boolean
          data?: DecisionJudgmentFollowUpRecord
          error?: string
          message?: string
        }>,
      onSignalCreated: (cb: (signal: DecisionSignalItem) => void) => {
        const listener = (_event: IpcRendererEvent, signal: DecisionSignalItem) => cb(signal)
        ipcRenderer.on('decision:signalCreated', listener)
        return () => { ipcRenderer.removeListener('decision:signalCreated', listener) }
      },
    },
  // ── Premarket external facts ───────────────────────────
    premarket: {
      getStatus: () => ipcRenderer.invoke('premarket:getStatus') as Promise<PremarketCaptureStatusView>,
      setEnabled: (enabled: boolean) => (
        ipcRenderer.invoke('premarket:setEnabled', enabled) as Promise<PremarketCaptureStatusView>
      ),
      captureCurrent: () => (
        ipcRenderer.invoke('premarket:captureCurrent') as Promise<PremarketCaptureActionResponse>
      ),
      getScenario: () => (
        ipcRenderer.invoke('premarket:getScenario') as Promise<PremarketScenarioReadResponse>
      ),
      getScenarioRevision: (versionId: string) => (
        ipcRenderer.invoke('premarket:getScenarioRevision', { versionId }) as Promise<PremarketScenarioReadResponse>
      ),
      retryScenario: () => (
        ipcRenderer.invoke('premarket:retryScenario') as Promise<PremarketScenarioRetryResponse>
      ),
      onRetryProgress: (listener: (progress: PremarketScenarioRetryProgress) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, progress: PremarketScenarioRetryProgress) => listener(progress)
        ipcRenderer.on('premarket:retryProgress', handler)
        return () => { ipcRenderer.removeListener('premarket:retryProgress', handler) }
      },
      explainScenario: (versionId?: string) => (
        ipcRenderer.invoke('premarket:explainScenario', { versionId }) as Promise<PremarketExplainResponse>
      ),
      getPreparation: () => (
        ipcRenderer.invoke('premarket:getPreparation') as Promise<PremarketPreparationReadResponse>
      ),
      refreshPreparation: () => (
        ipcRenderer.invoke('premarket:refreshPreparation') as Promise<PremarketPreparationRefreshResponse>
      ),
      onOpenScenario: (listener: () => void) => {
        const handler = () => listener()
        ipcRenderer.on('premarket:openScenario', handler)
        return () => { ipcRenderer.removeListener('premarket:openScenario', handler) }
      },
    },
  // ── Backtest (FR-088) ─────────────────────────────────
    backtest: {
      getStartupSyncRequirement: () =>
        ipcRenderer.invoke('backtest:getStartupSyncRequirement') as Promise<{ required: boolean; stockCodes: string[] }>,
      syncIntraday: () =>
        ipcRenderer.invoke('backtest:syncIntraday') as Promise<{ synced: number; backtested: number }>,
      getIntradayCache: (stockCode: string, tradeDate: string) =>
        ipcRenderer.invoke('backtest:getIntradayCache', { stockCode, tradeDate }),
      runBacktest: (forecastId?: number) =>
        ipcRenderer.invoke('backtest:runBacktest', forecastId ? { forecastId } : {}) as Promise<{ processed: number }>,
      getStats: (filter?: string | { stockCode?: string; type?: 'today' | 'morrow' | 'all'; fromTargetDate?: string; toTargetDate?: string; portfolioOnly?: boolean }) => {
        const payload = typeof filter === 'string' ? { stockCode: filter } : (filter ?? {})
        return ipcRenderer.invoke('backtest:getStats', payload)
      },
      updateForecastOutcome: (payload: { forecastId: number; tag: 'valid' | 'invalid' | 'uncertain' | null; note?: string | null }) =>
        ipcRenderer.invoke('backtest:updateForecastOutcome', payload) as Promise<{ ok: boolean; error?: { code: string; message: string } }>
    },
  conditionBlocks: {
      listTemplates: () =>
        ipcRenderer.invoke('conditionBlocks:listTemplates') as Promise<
          | { ok: true; templates: Array<{ id: number; templateKey: string; name: string; description: string | null; version: number; enabled: boolean; updatedAt: number; lastRunAt: number | null; lastMatchCount: number | null }> }
          | { ok: false; error: string; code: string }
        >,
      getTemplate: (id: number) =>
        ipcRenderer.invoke('conditionBlocks:getTemplate', { id }) as Promise<
          | { ok: true; template: BlockStrategyTemplate; row: unknown }
          | { ok: false; error: string; code: string }
        >,
      saveTemplate: (payload: { id?: number; template: BlockStrategyTemplate }) =>
        ipcRenderer.invoke('conditionBlocks:saveTemplate', payload) as Promise<
          | { ok: true; template: BlockStrategyTemplate; row: unknown }
          | { ok: false; error: string; code: string }
        >,
      runScan: (payload: { templateId: number; force?: boolean; scanMode?: 'complete' | 'quick'; userTier?: 'free' | 'pro'; scopeOverride?: { dateStart?: string; dateEnd?: string; dailyPrefilterLimit?: number | null; autoFetchMinuteLimit?: number | null } }) =>
        ipcRenderer.invoke('conditionBlocks:runScan', payload) as Promise<
          | { ok: true; runId: number; cached: boolean; matchedCount: number; totalStocks: number; summary: { scanMode: 'complete' | 'quick'; dateStart: string; dateEnd: string; totalStocks: number; dailyPrefilteredStocks: number; dailyCandidateStocks: number; minuteCompleteStocks: number; minuteIncompleteStocks: number; evaluatedStocks: number; unevaluatedStocks: number; minuteCacheHitGaps: number; minuteMissingGaps: number; minuteFetchAttempted: number; minuteFetchSucceeded: number; minuteFetchFailed: number; minuteFetchEmpty: number; minuteFetchSkippedByLimit: number; minuteFetchSkippedByFailureGuard: number; minuteFetchStoppedByFailureGuard: boolean; minuteUserTier?: 'free' | 'pro'; minuteDataProviderId: string; minuteDataProviderLabel: string; minuteGranularity: '1m' | '5m'; minuteDataSource: 'localFree' | 'userProvided' | 'cloudFree' | 'cloudPro'; minuteDataApproximate: boolean; minuteExactEvaluatedStocks: number; minuteApproxEvaluatedStocks: number; minuteDataQualityNote: string; stocksWithMinuteData: number; evaluatedTradeDays: number; minuteRows: number; matchedCount: number } }
          | { ok: false; error: string; code: string }
        >,
      cancelScan: () =>
        ipcRenderer.invoke('conditionBlocks:cancelScan') as Promise<
          | { ok: true; cancelled: true }
          | { ok: false; error: string; code: string }
        >,
      listMatches: (payload?: { templateKey?: string; runId?: number; limit?: number; offset?: number }) =>
        ipcRenderer.invoke('conditionBlocks:listMatches', payload ?? {}) as Promise<
          | { ok: true; matches: Array<{ id: number; runId: number; templateKey: string; templateVersion: number; tsCode: string; stockName: string | null; tradeDate: string; windowStart: string | null; windowEnd: string | null; totalScore: number; dataStatus: string; evidenceJson: string; createdAt: number }> }
          | { ok: false; error: string; code: string }
        >,
      getMatchEvidence: (id: number) =>
        ipcRenderer.invoke('conditionBlocks:getMatchEvidence', { id }) as Promise<
          | { ok: true; match: unknown; evidence: unknown }
          | { ok: false; error: string; code: string }
        >,
      onProgress: (cb: (progress: { stage: 'prepare' | 'prefilter' | 'minuteCheck' | 'minuteFetch' | 'evaluate' | 'save' | 'done' | 'failed'; current: number; total: number; message: string; stats?: Partial<{ scanMode: 'complete' | 'quick'; dateStart: string; dateEnd: string; totalStocks: number; dailyPrefilteredStocks: number; dailyCandidateStocks: number; minuteCompleteStocks: number; minuteIncompleteStocks: number; evaluatedStocks: number; unevaluatedStocks: number; minuteCacheHitGaps: number; minuteMissingGaps: number; minuteFetchAttempted: number; minuteFetchSucceeded: number; minuteFetchFailed: number; minuteFetchEmpty: number; minuteFetchSkippedByLimit: number; minuteFetchSkippedByFailureGuard: number; minuteFetchStoppedByFailureGuard: boolean; stocksWithMinuteData: number; evaluatedTradeDays: number; minuteRows: number; matchedCount: number }> }) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, data: { stage: 'prepare' | 'prefilter' | 'minuteCheck' | 'minuteFetch' | 'evaluate' | 'save' | 'done' | 'failed'; current: number; total: number; message: string; stats?: Partial<{ scanMode: 'complete' | 'quick'; dateStart: string; dateEnd: string; totalStocks: number; dailyPrefilteredStocks: number; dailyCandidateStocks: number; minuteCompleteStocks: number; minuteIncompleteStocks: number; evaluatedStocks: number; unevaluatedStocks: number; minuteCacheHitGaps: number; minuteMissingGaps: number; minuteFetchAttempted: number; minuteFetchSucceeded: number; minuteFetchFailed: number; minuteFetchEmpty: number; minuteFetchSkippedByLimit: number; minuteFetchSkippedByFailureGuard: number; minuteFetchStoppedByFailureGuard: boolean; stocksWithMinuteData: number; evaluatedTradeDays: number; minuteRows: number; matchedCount: number }> }) => cb(data)
        ipcRenderer.on('conditionBlocks:progress', handler)
        return () => { ipcRenderer.removeListener('conditionBlocks:progress', handler) }
      },
    },
  strategyBacktest: {
      evaluateSignals: (payload: { dateStart: string; dateEnd: string; strategyIds?: string[]; excludeUntradeable?: boolean }) =>
        ipcRenderer.invoke('strategyBacktest:evaluateSignals', payload) as Promise<
          | { ok: true; data: StrategyEffectivenessResult }
          | { ok: false; error: 'INVALID_PARAM' | 'EVALUATION_FAILED'; message: string }
        >,
      run: (payload: { signalSource?: StrategyBacktestSignalSource; strategyKey: string; dateStart: string; dateEnd: string; plan: StrategyBacktestTradePlan; force?: boolean }) =>
        ipcRenderer.invoke('strategyBacktest:run', payload) as Promise<
          | { ok: true; data: { runId: number; cached: boolean; report: StrategyBacktestReport } }
          | { ok: false; error: 'INVALID_PARAM' | 'BACKTEST_FAILED'; message: string }
        >,
      getReport: (runId: number) =>
        ipcRenderer.invoke('strategyBacktest:getReport', { runId }) as Promise<
          | { ok: true; data: { runId: number; report: StrategyBacktestReport; run: unknown } }
          | { ok: false; error: 'INVALID_PARAM' | 'NOT_FOUND' | 'RUN_NOT_COMPLETED' | 'INVALID_REPORT' | 'QUERY_FAILED'; message: string }
        >,
      listRuns: (strategyKey?: string, signalSource?: StrategyBacktestSignalSource) =>
        ipcRenderer.invoke('strategyBacktest:listRuns', { strategyKey, signalSource }) as Promise<
          | { ok: true; data: { runs: StrategyBacktestRunSummary[] } }
          | { ok: false; error: 'INVALID_PARAM' | 'QUERY_FAILED'; message: string }
        >,
      getTrades: (runId: number) =>
        ipcRenderer.invoke('strategyBacktest:getTrades', { runId }) as Promise<
          | { ok: true; data: { trades: StrategyBacktestTradeRow[] } }
          | { ok: false; error: 'INVALID_PARAM' | 'NOT_FOUND' | 'RUN_NOT_COMPLETED' | 'QUERY_FAILED'; message: string }
        >,
      deleteRun: (runId: number) =>
        ipcRenderer.invoke('strategyBacktest:deleteRun', { runId }) as Promise<
          | { ok: true; data: { runId: number } }
          | { ok: false; error: 'INVALID_PARAM' | 'NOT_FOUND' | 'DELETE_FAILED'; message: string }
        >,
      onProgress: (cb: (progress: StrategyBacktestProgress) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, data: StrategyBacktestProgress) => cb(data)
        ipcRenderer.on('strategyBacktest:progress', handler)
        return () => {
          ipcRenderer.removeListener('strategyBacktest:progress', handler)
        }
      },
    },
  strategyLab: {
      listStrategies: () =>
        ipcRenderer.invoke('strategyLab:listStrategies') as Promise<
          | { ok: true; strategies: StrategyLabStrategySummary[] }
          | { ok: false; error: string; code: string }
        >,
      getStrategy: (id: number) =>
        ipcRenderer.invoke('strategyLab:getStrategy', { id }) as Promise<
          | { ok: true; strategy: StrategyLabStrategyDetail }
          | { ok: false; error: string; code: string }
        >,
      saveStrategy: (payload: SaveStrategyLabStrategyRequest) =>
        ipcRenderer.invoke('strategyLab:saveStrategy', payload) as Promise<
          | { ok: true; strategy: StrategyLabStrategyDetail }
          | { ok: false; error: string; code: string }
        >,
      duplicateStrategy: (id: number, name?: string) =>
        ipcRenderer.invoke('strategyLab:duplicateStrategy', { id, name }) as Promise<
          | { ok: true; strategy: StrategyLabStrategyDetail }
          | { ok: false; error: string; code: string }
        >,
      deleteStrategy: (id: number) =>
        ipcRenderer.invoke('strategyLab:deleteStrategy', { id }) as Promise<
          | { ok: true }
          | { ok: false; error: string; code: string }
        >,
      setStrategyEnabled: (id: number, enabled: boolean) =>
        ipcRenderer.invoke('strategyLab:setStrategyEnabled', { id, enabled }) as Promise<
          | { ok: true; strategy: StrategyLabStrategyDetail }
          | { ok: false; error: string; code: string }
        >,
      runStrategy: (strategyId: number) =>
        ipcRenderer.invoke('strategyLab:runStrategy', { strategyId }) as Promise<
          | { ok: true; runId: number; summary: unknown; matchedCount: number }
          | { ok: false; error: string; code: string }
        >,
      listRuns: (payload?: { strategyId?: number; limit?: number }) =>
        ipcRenderer.invoke('strategyLab:listRuns', payload ?? {}) as Promise<
          | { ok: true; runs: StrategyLabRunRow[] }
          | { ok: false; error: string; code: string }
        >,
      getRun: (runId: number) =>
        ipcRenderer.invoke('strategyLab:getRun', { runId }) as Promise<
          | { ok: true; run: StrategyLabRunRow }
          | { ok: false; error: string; code: string }
        >,
      listMatches: (payload?: { runId?: number; strategyId?: number; query?: string; source?: 'screener' | 'conditionBlocks' | 'custom'; minScore?: number; limit?: number; offset?: number }) =>
        ipcRenderer.invoke('strategyLab:listMatches', payload ?? {}) as Promise<
          | { ok: true; matches: StrategyLabMatchRow[] }
          | { ok: false; error: string; code: string }
        >,
      getMatchEvidence: (matchId: number) =>
        ipcRenderer.invoke('strategyLab:getMatchEvidence', { matchId }) as Promise<
          | { ok: true; match: StrategyLabMatchRow; evidence: unknown; action: unknown }
          | { ok: false; error: string; code: string }
        >,
      cancelRun: (runId?: number) =>
        ipcRenderer.invoke('strategyLab:cancelRun', { runId }) as Promise<
          | { ok: true; cancelled: true }
          | { ok: false; error: string; code: string }
        >,
      createBacktestFromRun: (runId: number, plan?: Partial<StrategyBacktestTradePlan>) =>
        ipcRenderer.invoke('strategyLab:createBacktestFromRun', { runId, plan }) as Promise<
          | { ok: true; backtestRunId: number; strategyKey: string }
          | { ok: false; error: string; code: string }
        >,
      onRunProgress: (cb: (progress: { runId: number; strategyId: number; stage: 'prepare' | 'screener' | 'conditionBlocks' | 'save' | 'done' | 'failed' | 'cancelled'; current: number; total: number; message: string }) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, data: { runId: number; strategyId: number; stage: 'prepare' | 'screener' | 'conditionBlocks' | 'save' | 'done' | 'failed' | 'cancelled'; current: number; total: number; message: string }) => cb(data)
        ipcRenderer.on('strategyLab:runProgress', handler)
        return () => {
          ipcRenderer.removeListener('strategyLab:runProgress', handler)
        }
      },
    },
  // ── FR-168: 持仓批量 AI 预测 ────────────────────────
    capitalSimulation: {
      catalog: () => ipcRenderer.invoke('capitalSimulation:catalog') as Promise<CapitalResult<CapitalCatalog>>,
      run: (request: CapitalRequest) => ipcRenderer.invoke('capitalSimulation:run', request) as Promise<CapitalResult<CapitalReport>>,
      get: (id: string) => ipcRenderer.invoke('capitalSimulation:get', id) as Promise<CapitalResult<CapitalReport>>,
    },
  rollingValidation: rollingValidationApi,
  accountLedger: {
      list: () => ipcRenderer.invoke('accountLedger:list') as Promise<LedgerResult<LedgerAccount[]>>,
      get: (accountId: string) => ipcRenderer.invoke('accountLedger:get', accountId) as Promise<LedgerResult<LedgerSnapshot>>,
      create: (input: CreateLedgerAccount) => ipcRenderer.invoke('accountLedger:create', input) as Promise<LedgerResult<LedgerSnapshot>>,
      append: (input: AppendLedgerEvent) => ipcRenderer.invoke('accountLedger:append', input) as Promise<LedgerResult<LedgerSnapshot>>,
      findEvent: (accountId: string, eventId: string) => ipcRenderer.invoke('accountLedger:findEvent', { accountId, eventId }) as Promise<LedgerResult<LedgerRecord | null>>,
    },
  portfolio: {
      list: () =>
        ipcRenderer.invoke('portfolio:list') as Promise<{
          ok: boolean
          data?: { tsCode: string; stockName: string; addedAt: number; costPrice: number | null }[]
          code?: string
          message?: string
        }>,
      add: (tsCode: string, stockName: string) =>
        ipcRenderer.invoke('portfolio:add', { tsCode, stockName }) as Promise<{ ok: boolean; code?: string; message?: string }>,
      remove: (tsCode: string) =>
        ipcRenderer.invoke('portfolio:remove', { tsCode }) as Promise<{ ok: boolean; code?: string; message?: string }>,
      updateCostPrice: (tsCode: string, costPrice: number | null) =>
        ipcRenderer.invoke('portfolio:updateCostPrice', { tsCode, costPrice }) as Promise<{ ok: boolean; code?: string; message?: string }>,
      getDashboard: (options?: { limit?: number; offset?: number }) =>
        ipcRenderer.invoke('portfolio:getDashboard', options ?? {}) as Promise<{ ok: boolean; data?: PortfolioDashboardItem[]; total?: number; code?: string; message?: string }>,
      forecastNow: () =>
        ipcRenderer.invoke('portfolio:forecastNow') as Promise<{ ok: boolean; code?: string }>,
      onForecastProgress: (
        cb: (data: { current: number; total: number; stockCode: string; ok: boolean; error?: string }) => void
      ) => {
        const handler = (_e: Electron.IpcRendererEvent, data: { current: number; total: number; stockCode: string; ok: boolean; error?: string }) => cb(data)
        ipcRenderer.on('portfolio:forecastProgress', handler)
        return () => { ipcRenderer.removeListener('portfolio:forecastProgress', handler) }
      },
    },
  macThs: {
      execute: (payload: MacThsRequest) => ipcRenderer.invoke('macThs:execute', payload) as Promise<MacThsResult>,
      getState: () => ipcRenderer.invoke('macThs:status') as Promise<MacThsProductState>,
      recover: (payload: RecoveryCommand) => ipcRenderer.invoke('macThs:recover', payload) as Promise<MacThsProductState>,
      reviewIntent: (payload: ReviewCommand) => ipcRenderer.invoke('macThs:reviewIntent', payload) as Promise<MacThsProductState>,
      onStateChanged: (listener: (notice: { sessionId: string; stateSequence: number }) => void) => {
        const handler = (_event: unknown, notice: { sessionId: string; stateSequence: number }) => listener(notice)
        ipcRenderer.on('macThs:stateChanged', handler)
        return () => { ipcRenderer.removeListener('macThs:stateChanged', handler) }
      },
    },
}
