import { ipcRenderer } from 'electron'
import type {
  AfterCloseScheduleStatus,
  BaseDataPackageManifest,
  ChipStructureDetail,
  ChipStructureDone,
  ChipStructureProgress,
  ChipStructureSummary,
  ChipStructureSyncStatus,
  DailyDataProvider,
  DataProbeProvider,
  DataSourcePreference,
  DataSourceProbeResult,
  PublicLimitPoolObservationSnapshot,
  ResearchReportResult,
  SaveDataSourcePreference,
  StockFundamentalReadResult,
  StockFundamentalRefreshResult,
  TrendBenchmarkHealth,
  WencaiResult,
} from '../types'

export const marketDataApi = {
  // ── Data Sources ───────────────────────────────────────
    datasource: {
      getConfig: () => ipcRenderer.invoke('datasource:getConfig') as Promise<DataSourcePreference>,
      saveConfig: (data: SaveDataSourcePreference) =>
        ipcRenderer.invoke('datasource:saveConfig', data),
      validateTushare: (token: string) => ipcRenderer.invoke('datasource:validateTushare', { token }) as Promise<import('../../main/services/tushareCredentialVerification').TushareVerification>,
      bindTushare: (token: string) => ipcRenderer.invoke('datasource:validateTushare', { token, bind: true }) as Promise<import('../../main/services/tushareCredentialVerification').TushareVerification>,
      probe: (provider: DataProbeProvider, stockCode = '000001', tradeDate?: string) =>
        ipcRenderer.invoke('datasource:probe', { provider, stockCode, tradeDate }) as Promise<DataSourceProbeResult>,
      syncPublicLimitPool: (tradeDate: string) =>
        ipcRenderer.invoke('datasource:syncPublicLimitPool', { tradeDate }) as Promise<{
          ok: boolean; tradeDate: string; rows: number;
          quality: 'available' | 'partial' | 'blocked'; message: string
        }>,
      listVerifiedPublicLimitPool: () =>
        ipcRenderer.invoke('datasource:listVerifiedPublicLimitPool') as Promise<PublicLimitPoolObservationSnapshot>,
      choosePython: () => ipcRenderer.invoke('datasource:choosePython') as Promise<string | null>,
      extensionInstallStatus: () => ipcRenderer.invoke('datasource:extensionInstallStatus') as Promise<{
        mode: 'bundled' | 'on-demand';
        progress: import('../../shared/dataSourceTypes').DataExtensionInstallProgress
      }>,
      bridgeStatus: () => ipcRenderer.invoke('datasource:bridgeStatus') as Promise<
        { ok: true; data: unknown } | { ok: false; message: string }
      >,
      installExtensions: () => ipcRenderer.invoke('datasource:installExtensions') as Promise<
        { ok: true; pythonPath: string; message: string } | { ok: false; message: string }
      >,
      reports: (stockCode: string) => ipcRenderer.invoke('datasource:reports', { stockCode }) as Promise<
        ({ ok: true } & ResearchReportResult) | { ok: false; message: string }
      >,
      wencai: (query: string) => ipcRenderer.invoke('datasource:wencai', { query }) as Promise<
        ({ ok: true } & WencaiResult) | { ok: false; message: string }
      >,
      openSourceLink: (url: string) => ipcRenderer.invoke('datasource:openSourceLink', url) as Promise<{ ok: boolean }>,
      listStocks: () => ipcRenderer.invoke('datasource:listStocks') as Promise<{ stockCode: string; stockName: string }[]>,
      getStockPrices: (stockCode: string) => ipcRenderer.invoke('datasource:getStockPrices', { stockCode }),
      getStockPricePage: (stockCode: string, beforeTradeDate?: string, limit = 149) =>
        ipcRenderer.invoke('datasource:getStockPricePage', { stockCode, beforeTradeDate, limit }) as Promise<
          | {
              ok: true
              rows: Array<{
                stockCode: string
                tradeDate: string
                open: number | null
                high: number | null
                low: number | null
                close: number | null
                volume: number | null
                amount: number | null
                pctChg: number | null
                turnoverRate: number | null
                fetchedAt: number
              }>
              hasMore: boolean
            }
          | { ok: false; error: { code: string; message: string } }
        >,
      deleteStock: (stockCode: string) =>
        ipcRenderer.invoke('datasource:deleteStock', { stockCode }) as Promise<{ ok: boolean; reason?: string }>,
      clearAllStocks: () =>
        ipcRenderer.invoke('datasource:clearAllStocks') as Promise<{ ok: boolean }>,
      refreshStock: (stockCode: string, force = true) =>
        ipcRenderer.invoke('datasource:refreshStock', { stockCode, force }) as Promise<
          | {
              ok: true
              provider: DailyDataProvider
              latestTradeDate: string | null
              rowsWritten: number
              totalRows: number
              dataState: 'complete' | 'degraded'
              benchmark: TrendBenchmarkHealth
              message: string
            }
          | { ok: false; reason: 'invalid_code' | 'no_token' | 'not_found' | 'fetch_error'; message?: string }
        >,
      fetchStock: (stockCode: string) =>
        ipcRenderer.invoke('datasource:fetchStock', { stockCode }) as Promise<
          | {
              stockCode: string
              stockName: string
              added: true
              provider: DailyDataProvider | 'local-cache'
              latestTradeDate: string | null
              rowsWritten: number
              totalRows: number
              dataState: 'complete' | 'degraded'
              benchmark: TrendBenchmarkHealth
              message: string
            }
          | { error: { code: 'INVALID_STOCK_CODE' | 'STOCK_NOT_FOUND' | 'FETCH_FAILED'; message: string } }
        >,
      updateStockName: (stockCode: string, stockName: string) =>
        ipcRenderer.invoke('datasource:updateStockName', { stockCode, stockName }) as Promise<{ ok: boolean }>,
      searchStock: (keyword: string) =>
        ipcRenderer.invoke('datasource:searchStock', { keyword }) as Promise<
          | { ok: true; results: Array<{ tsCode: string; name: string; market: string | null }>; empty: false }
          | { ok: true; results: []; empty: true }
        >,
      getIntradayData: (stockCode: string) =>
        ipcRenderer.invoke('datasource:getIntradayData', { stockCode }),
      // FR-123: 个股分钟级 K 线（Tushare 374 rt_min）
      getStockMinuteKline: (tsCode: string, tradeDate?: string) =>
        ipcRenderer.invoke('datasource:getStockMinuteKline', { tsCode, tradeDate }) as Promise<
          | {
              ok: true
              data: Array<{
                stockCode: string
                tradeDate: string
                tsMinute: string
                open: number | null
                high: number | null
                low: number | null
                close: number | null
                vol: number | null
                amount: number | null
                fetchedAt: number
              }>
            }
          | { ok: false; code: 'INVALID_PARAM'; message: string }
        >,
      subscribeStockMinute: (stockCode: string) =>
        ipcRenderer.invoke('datasource:subscribeStockMinute', { stockCode }) as Promise<
          { ok: true } | { ok: false; code: 'INVALID_PARAM' | 'TUSHARE_DISABLED'; message: string }
        >,
      unsubscribeStockMinute: () =>
        ipcRenderer.invoke('datasource:unsubscribeStockMinute') as Promise<{ ok: true }>,
      onStockMinuteUpdated: (cb: (payload: { stockCode: string }) => void) => {
        const handler = (_e: Electron.IpcRendererEvent, payload: { stockCode: string }) => cb(payload)
        ipcRenderer.on('datasource:stockMinuteUpdated', handler)
        return () => { ipcRenderer.removeListener('datasource:stockMinuteUpdated', handler) }
      },
      onStockMinuteFallback: (cb: (payload: { stockCode: string }) => void) => {
        const handler = (_e: Electron.IpcRendererEvent, payload: { stockCode: string }) => cb(payload)
        ipcRenderer.on('datasource:stockMinuteFallback', handler)
        return () => { ipcRenderer.removeListener('datasource:stockMinuteFallback', handler) }
      }
    },
  stockFundamentals: {
      get: (stockCode: string) =>
        ipcRenderer.invoke('stockFundamentals:get', { stockCode }) as Promise<StockFundamentalReadResult>,
      refresh: (stockCode: string) =>
        ipcRenderer.invoke('stockFundamentals:refresh', { stockCode }) as Promise<StockFundamentalRefreshResult>,
    },
  minuteData: {
      getCapabilities: () => ipcRenderer.invoke('minuteData:getCapabilities') as Promise<
        | { ok: true; data: { defaultProvider: string; providers: Array<{ providerId: string; label: string; source: 'localFree' | 'userProvided' | 'cloudFree' | 'cloudPro'; granularity: '1m' | '5m'; historyDepthDays: number | null; coverage: 'allMarket' | 'selectedOnly' | 'unknown'; reliability: 'realtime' | 'cached' | 'approximate'; isApproximate: boolean; requiresCredential: boolean; isCloud: boolean; enabled: boolean; note: string }> } }
        | { ok: false; code: string; message: string }
      >,
      getBars: (payload: { userTier?: 'free' | 'pro'; purpose?: 'conditionBlocks' | 'chart' | 'backtest'; tsCode: string; tradeDate: string; preferredGranularity?: '1m' | '5m'; allowApproximate?: boolean }) =>
        ipcRenderer.invoke('minuteData:getBars', payload) as Promise<
          | { ok: true; data: { status: 'success' | 'empty' | 'failed' | 'unavailable'; bars: Array<{ tsCode: string; tradeDate: string; tsMinute: string; open: number | null; high: number | null; low: number | null; close: number; vol: number | null; amount: number | null }>; capability: { providerId: string; label: string; source: 'localFree' | 'userProvided' | 'cloudFree' | 'cloudPro'; granularity: '1m' | '5m'; isApproximate: boolean; isCloud: boolean; note: string }; coverageStatus?: 'complete' | 'partial' | 'empty' | 'unavailable'; qualityNote?: string; message?: string } }
          | { ok: false; code: 'INVALID_PARAM' | 'PROVIDER_UNAVAILABLE' | 'EMPTY_DATA' | 'UPSTREAM_ERROR'; message: string; data?: unknown }
        >,
      getCloudStatus: () => ipcRenderer.invoke('minuteData:getCloudStatus') as Promise<
        | { ok: true; data: { configured: boolean; signedIn: boolean; plan: string; capabilities: unknown[]; message: string } }
        | { ok: false; code: string; message: string }
      >,
      saveCloudConfig: (payload: { endpoint?: string; accessToken?: string }) =>
        ipcRenderer.invoke('minuteData:saveCloudConfig', payload) as Promise<{ ok: boolean; code?: string; message?: string }>,
    },
  baseDataPackage: {
      exportDailyBase: () => ipcRenderer.invoke('baseDataPackage:exportDailyBase') as Promise<
        | { ok: true; data: { filePath: string; createdAt: number; fileSizeBytes: number; manifest: BaseDataPackageManifest; message: string } }
        | { ok: false; error: string; message: string }
      >,
      previewImport: (filePath?: string) => ipcRenderer.invoke('baseDataPackage:previewImport', { filePath }) as Promise<
        | { ok: true; data: { filePath: string; compatible: boolean; warnings: string[]; manifest: BaseDataPackageManifest } }
        | { ok: false; error: string; message: string }
      >,
      importDailyBase: (filePath: string) => ipcRenderer.invoke('baseDataPackage:importDailyBase', { filePath }) as Promise<
        | { ok: true; data: { importedAt: number; filePath: string; recordCounts: Record<string, number>; message: string } }
        | { ok: false; error: string; message: string }
      >
    },
  // ── Market Overview ────────────────────────────────────
    market: {
      getMarketOverview: (request?: { tradeDate?: string | null; forceRefresh?: boolean }) =>
        ipcRenderer.invoke('market:getMarketOverview', request) as Promise<
          | {
              ok: true
              snapshot: {
                distribution: { label: string; count: number; isPositive: boolean | null }[]
                timeline: { time: string; limitUp: number; limitDown: number }[]
                conceptHeat: {
                  conCode: string
                  conName: string
                  memberCount: number
                  avgChange: number
                  limitUpCount: number
                  limitDownCount: number
                }[]
                generatedAt: number
                isHistorical?: boolean
                tradeDate?: string
                coverage: {
                  distribution: { available: boolean; sampleCount: number }
                  timeline: { mode: 'exact' | 'approximate' | 'missing'; pointCount: number }
                }
                navigation: {
                  selectedTradeDate: string
                  previousTradeDate: string | null
                  nextTradeDate: string | null
                  latestTradeDate: string
                }
                resonance: {
                  tradeDate: string
                  recoverableTradeDates: string[]
                  dataMode: 'realtime' | 'archive' | 'partial'
                  sourceMode: 'realtime' | 'local_archive' | 'network_backfill'
                  sourceLabel: string
                  generatedAt: number
                  coverage: {
                    available: number
                    total: number
                    benchmarkTrends: { available: number; total: number }
                    sectorTrends: { available: number; total: number }
                    boardFacts: { available: number; total: number }
                  }
                  benchmarks: Array<{
                    key: 'shanghai' | 'csi300' | 'chinext'
                    code: string
                    name: string
                    tradeDate: string
                    change: number
                    points: Array<{ time: string; change: number }>
                  }>
                  sectors: Array<{
                    boardCode: string
                    code: string
                    name: string
                    tradeDate: string
                    change: number
                    points: Array<{ time: string; change: number }>
                    breadthRate: number | null
                    upCount: number | null
                    downCount: number | null
                    flatCount: number | null
                    mainNetInflow: number | null
                    mainNetInflowRate: number | null
                    structure: {
                      state: 'broad_strength' | 'concentrated_lead' | 'divergent' | 'broad_weakness' | 'insufficient'
                      available: number
                      total: number
                      leaders: string[]
                      laggards: string[]
                      summary: string
                    }
                    metrics: Record<'shanghai' | 'csi300' | 'chinext', {
                      sampleCount: number
                      correlation: number | null
                      directionAgreement: number | null
                      recentAgreement: number | null
                      excessReturn: number
                      sectorReturn: number
                      benchmarkReturn: number
                      lagMinutes: number | null
                      score: number
                      state: 'leading_sync' | 'synchronized' | 'falling_sync' | 'defensive' | 'lagging' | 'diverging' | 'weak' | 'insufficient'
                    }>
                  }>
                }
                quality: {
                  status: 'complete' | 'partial'
                  missingParts: Array<
                    | 'benchmark_trends'
                    | 'sector_trends'
                    | 'board_facts'
                    | 'distribution'
                    | 'timeline'
                    | 'timeline_approximate'
                  >
                }
              }
            }
          | { ok: false; code: string; error: string }
        >,
      getMarketResonanceChildren: (request: {
        tradeDate: string
        parentIndustryCode: string
        forceRefresh?: boolean
      }) => ipcRenderer.invoke('market:getMarketResonanceChildren', request) as Promise<
        | {
            ok: true
            result: {
              tradeDate: string
              parentIndustryCode: string
              parentIndustryName: string
              factSource: 'local_archive' | 'current_network'
              structure: {
                state: 'broad_strength' | 'concentrated_lead' | 'divergent' | 'broad_weakness' | 'insufficient'
                available: number
                total: number
                leaders: string[]
                laggards: string[]
                summary: string
              }
              trendCoverage: { available: number; total: number }
              children: Array<{
                boardCode: string
                name: string
                tradeDate: string
                change: number
                excessVsParent: number | null
                breadthRate: number | null
                upCount: number | null
                downCount: number | null
                flatCount: number | null
                mainNetInflow: number | null
                mainNetInflowRate: number | null
                points: Array<{ time: string; change: number }>
              }>
            }
          }
        | { ok: false; code: string; error: string }
      >,
      getConceptConstituents: (conCode: string) =>
        ipcRenderer.invoke('market:getConceptConstituents', { conCode }) as Promise<
          | {
              ok: true
              members: {
                tsCode: string
                stockCode: string
                name: string
                change: number
                price: number
              }[]
            }
          | { ok: false; error: string; code: string }
        >
    },
  // ── Market Heatmap (FR-096/FR-114) ────────────────────
    marketHeatmap: {
      getSnapshot: () =>
        ipcRenderer.invoke('marketHeatmap:getSnapshot') as Promise<
          | {
              ok: true
              data: {
                updatedAt: string
                industries: Array<{
                  name: string
                  code?: string
                  totalMarketCap: number
                  weightedChange: number
                  stocks: Array<{
                    code: string
                    name: string
                    price: number
                    change: number
                    marketCap: number
                  }>
                  subIndustries?: Array<{
                    code: string
                    name: string
                    price: number
                    change: number
                    marketCap: number
                  }>
                }>
              }
            }
          | { ok: false; code: 'UPSTREAM_TIMEOUT' | 'UPSTREAM_RATE_LIMITED' | 'UPSTREAM_ERROR' | 'EMPTY_DATA'; message: string }
        >,
      recoverMomentum: (payload: {
        windowMinutes: number
        includeL2: boolean
        forceRefresh?: boolean
        existingRecord?: {
          tradeDate: string
          boundary: 'lunch-close' | 'market-close'
          windowMinutes: number
        }
      }) =>
        ipcRenderer.invoke('marketHeatmap:recoverMomentum', payload) as Promise<
          | {
              ok: true
              data: null | {
                origin: 'historical-recovery'
                sourceProvider: 'eastmoney'
                taxonomy: 'shenwan'
                tradeDate: string
                boundary: 'lunch-close' | 'market-close'
                boundaryTime: string
                baselineTime: string
                capturedAt: number
                windowMinutes: number
                momentum: Record<string, number>
                coverage: {
                  l1: { available: number; total: number }
                  l2: { available: number; total: number }
                }
                warnings: string[]
              }
            }
          | {
              ok: false
              code: 'INVALID_PARAM' | 'UPSTREAM_TIMEOUT' | 'UPSTREAM_RATE_LIMITED' | 'HISTORICAL_DATA_UNAVAILABLE' | 'UPSTREAM_ERROR'
              message: string
            }
        >,
      // FR-114: Hover 懒加载行业成分股
      getIndustryConstituents: (industryCode: string, industryName: string) =>
        ipcRenderer.invoke('marketHeatmap:getIndustryConstituents', { industryCode, industryName }) as Promise<
          | {
              ok: true
              data: Array<{
                code: string
                name: string
                price: number
                change: number
                marketCap: number
              }>
            }
          | {
              ok: false
              code: 'INVALID_PARAM' | 'UPSTREAM_TIMEOUT' | 'UPSTREAM_ERROR'
              message: string
            }
        >
    },
  // ── Sector Flow ────────────────────────────────────────
    sectorFlow: {
      getSnapshot: (request: { forceRefresh?: boolean; tradeDate?: string | null } = {}) =>
        ipcRenderer.invoke('sectorFlow:getSnapshot', request) as Promise<
          | {
              ok: true
              snapshot: {
                items: {
                  boardCode: string
                  boardName: string
                  scope: 'concept' | 'industry'
                  metricMode: 'verified_flow' | 'turnover_strength'
                  totalAmount: number
                  turnoverDirectionStrength: number | null
                  mainNetInflow: number | null
                  mainNetInflowRate: number | null
                  superLargeNetInflow: number | null
                  superLargeNetInflowRate: number | null
                  largeNetInflow: number | null
                  largeNetInflowRate: number | null
                  mediumNetInflow: number | null
                  mediumNetInflowRate: number | null
                  smallNetInflow: number | null
                  smallNetInflowRate: number | null
                  weightedChange: number
                  totalMarketCap: number | null
                  memberCount: number
                  upCount: number
                  downCount: number
                  flatCount: number
                  previousMainNetInflow: number | null
                  leader: {
                    tsCode: string; name: string; change: number; totalAmount: number | null
                    mainNetInflow: number | null; mainNetInflowRate: number | null
                  } | null
                  coreStocks: {
                    tsCode: string; name: string; change: number; totalAmount: number | null
                    mainNetInflow: number | null; mainNetInflowRate: number | null
                  }[]
                  relatedThemes: { boardCode: string; boardName: string }[]
                  sourceUpdatedAt: number | null
                }[]
                guidance: {
                  stance: 'focus' | 'selective' | 'defensive' | 'insufficient'
                  confidence: number
                  summary: string
                  focusThemes: {
                    boardCode: string; boardName: string; scope: 'concept' | 'industry'
                    state: 'continuation' | 'rotation' | 'divergence' | 'retreat' | 'insufficient'
                    score: number; confidence: number; mainNetInflow: number; mainNetInflowRate: number | null
                    previousMainNetInflow: number | null; weightedChange: number; breadthRate: number | null
                    reason: string
                    coreStocks: {
                      tsCode: string; name: string; change: number; totalAmount: number | null
                      mainNetInflow: number | null; mainNetInflowRate: number | null
                    }[]
                    relatedThemes: { boardCode: string; boardName: string }[]
                    confirmations: string[]; invalidations: string[]
                  }[]
                  riskThemes: {
                    boardCode: string; boardName: string; scope: 'concept' | 'industry'
                    state: 'continuation' | 'rotation' | 'divergence' | 'retreat' | 'insufficient'
                    score: number; confidence: number; mainNetInflow: number; mainNetInflowRate: number | null
                    previousMainNetInflow: number | null; weightedChange: number; breadthRate: number | null
                    reason: string
                    coreStocks: {
                      tsCode: string; name: string; change: number; totalAmount: number | null
                      mainNetInflow: number | null; mainNetInflowRate: number | null
                    }[]
                    relatedThemes: { boardCode: string; boardName: string }[]
                    confirmations: string[]; invalidations: string[]
                  }[]
                }
                tradeDate: string | null
                updatedAt: string
                capturedAt: number
                dataMode: 'realtime' | 'archive' | 'degraded' | 'empty'
                metricMode: 'verified_flow' | 'turnover_strength'
                provider: 'eastmoney' | 'local_estimate'
                sourceLabel: string
                quality: {
                  isVerified: boolean
                  partialScopes: Array<'concept' | 'industry'>
                  archived: boolean
                  message: string
                }
                navigation: {
                  selectedTradeDate: string | null
                  previousTradeDate: string | null
                  nextTradeDate: string | null
                  latestTradeDate: string | null
                }
              }
            }
          | { ok: false; error: string; message?: string }
        >,
      getConceptSource: () =>
        ipcRenderer.invoke('sectorFlow:getConceptSource') as Promise<
          | { ok: true; source: 'kpl' | 'ths' | 'dc' }
          | { ok: false; error: string }
        >,
      setConceptSource: (source: 'kpl' | 'ths' | 'dc') =>
        ipcRenderer.invoke('sectorFlow:setConceptSource', { source }) as Promise<
          | { ok: true }
          | { ok: false; error: string; code?: string }
        >,
    },
  // ── Trade Calendar (FR-162) ───────────────────────────
    tradeCal: {
      /** 强制全量同步交易日历 */
      sync: () =>
        ipcRenderer.invoke('tradeCal:sync') as Promise<
          { ok: true } | { ok: false; code: string; message: string }
        >,
      /**
       * 查询近 n 个交易日（升序 YYYYMMDD 数组）。
       * trade_cal 表为空时返回 []，前端需 fallback 到旧逻辑。
       */
      getLastNTradingDays: (n: number, beforeDate?: string) =>
        ipcRenderer.invoke('tradeCal:getLastNTradingDays', { n, beforeDate }) as Promise<string[]>,
    },
  // ── FR-228 筹码结构工作台 ───────────────────────────────
    chipStructure: {
      listStocks: (payload: {
        source?: 'all' | 'watchlist' | 'screener' | 'morningAuction' | 'portfolio'
        mode?: 'relative' | 'absolute'
        status?: 'all' | 'complete' | 'partial' | 'blocked' | 'matched' | 'warning' | 'not_comparable'
        search?: string
        limit?: number
        offset?: number
      } = {}) => ipcRenderer.invoke('chipStructure:listStocks', payload) as Promise<
        | {
            ok: true
            stocks: Array<{
              tsCode: string
              stockName: string | null
              source: 'watchlist' | 'screener' | 'morningAuction' | 'portfolio'
              addedAt: number
              summary: ChipStructureSummary
            }>
            total: number
            statusCounts: {
              complete: number
              partial: number
              blocked: number
              consistencyWarning: number
              stale: number
            }
          }
        | { ok: false; error: { code: string; message: string } }
      >,
      getStockDetail: (payload: {
        tsCode: string
        tradeDate?: string
        mode?: 'relative' | 'absolute'
      }) => ipcRenderer.invoke('chipStructure:getStockDetail', payload) as Promise<
        | { ok: true; detail: ChipStructureDetail | null }
        | { ok: false; error: { code: string; message: string } }
      >,
      getSummaries: (payload: {
        tsCodes: string[]
        tradeDate?: string
        referenceTradeDate?: string
        selectionPolicy?: 'latest_fact' | 'latest_complete'
      }) =>
        ipcRenderer.invoke('chipStructure:getSummaries', payload) as Promise<
          | { ok: true; summaries: ChipStructureSummary[] }
          | { ok: false; error: { code: string; message: string } }
        >,
      refresh: (payload: {
        tsCodes?: string[]
        tradeDate?: string
        scope?: 'structure' | 'institution' | 'all'
        force?: boolean
      } = {}) => ipcRenderer.invoke('chipStructure:refresh', payload) as Promise<
        | { ok: true; started: true; taskId: string; total: number }
        | { ok: false; error: { code: string; message: string } }
      >,
      getSyncStatus: () => ipcRenderer.invoke('chipStructure:getSyncStatus') as Promise<{
        ok: true
        status: ChipStructureSyncStatus
        schedule: AfterCloseScheduleStatus
      }>,
      onProgress: (cb: (progress: ChipStructureProgress) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, data: ChipStructureProgress) => cb(data)
        ipcRenderer.on('chipStructure:progress', handler)
        return () => { ipcRenderer.removeListener('chipStructure:progress', handler) }
      },
      onDone: (cb: (result: ChipStructureDone) => void) => {
        const handler = (_event: Electron.IpcRendererEvent, data: ChipStructureDone) => cb(data)
        ipcRenderer.on('chipStructure:done', handler)
        return () => { ipcRenderer.removeListener('chipStructure:done', handler) }
      },
    },
}
