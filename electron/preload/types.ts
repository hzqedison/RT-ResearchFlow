import type { AppendLedgerEvent, CreateLedgerAccount, LedgerAccount, LedgerRecord, LedgerResult, LedgerSnapshot } from '../shared/accountLedger'
import type { CapitalCatalog, CapitalReport, CapitalRequest, CapitalResult } from '../shared/capitalSimulation'
import type { HistoricalDailyProgressResult } from '../shared/historicalDailyProgress'
import type { ConceptSource, DiagnosticReadiness, EvaluationCounts, FactSyncReceipt } from '../shared/dataReadiness'
import type { SupportDiagnosticPreview, SupportFeedbackResult, SupportFeedbackSaveOutcome } from '../shared/supportDiagnostics'
import type { AppUpdateCheck, AppUpdateDownload, AppUpdateInfo, AppUpdateProgress, AppUpdateResult } from '../shared/appUpdateTypes'
import type { DailyDataProvider, DataProbeProvider, DataSourcePreference, SaveDataSourcePreference, DataSourceProbeResult, ResearchReportResult, WencaiResult, PublicLimitPoolObservationSnapshot } from '../shared/dataSourceTypes'
import type { MacThsRequest, MacThsResult, MacThsProductState, RecoveryCommand, ReviewCommand } from '../shared/macThsTypes'
import type { IpcRendererEvent } from 'electron'
import type {
  BriefingListOptions,
  AppSettingsRow,
  DecisionCenterFiltersPreference,
  ParseStrategy,
  ChipStructureDetail,
  ChipStructureSummary,
  StrategyLabMatchRow,
  StrategyLabRunRow,
} from '../main/database/types'
import type {
  SaveStrategyLabStrategyRequest,
  StrategyLabStrategyDetail,
  StrategyLabStrategySummary,
} from '../main/services/strategyLabService'
import type { BlockStrategyTemplate } from '../main/services/conditionBlocks/types'
import type {
  AiEvaluationCaseResultRecord,
  AiEvaluationRunRecord,
} from '../main/database/aiEvaluationRepository'
import type {
  AiEvaluationConfiguredTarget,
  AiEvaluationRunDetail,
} from '../main/services/aiEvaluationService'
import type {
  StockFundamentalReadResult,
  StockFundamentalRefreshResult,
} from '../main/services/stockFundamentalService'
import type {
  ResearchEvidenceCompareRequest,
  ResearchEvidenceCompareResponse,
  ResearchEvidenceStartDiscussionRequest,
  ResearchEvidenceStartDiscussionResponse,
} from '../main/ipc/researchEvidenceHandlers'
import type {
  ResearchAccessApiResult,
  ResearchAccessAuditRequest,
  ResearchAccessAuditView,
  ResearchAccessCreateRequest,
  ResearchAccessCredentialDelivery,
  ResearchAccessProfileOperationRequest,
  ResearchAccessUpdateRequest,
  ResearchAccessWorkbench,
} from '../main/ipc/researchAccessHandlers'
import type {
  ResearchAgentDetailResponse,
  ResearchAgentDeleteResponse,
  ResearchAgentListResponse,
  ResearchAgentMutationResponse,
  ResearchAgentMutationRequest,
  ResearchAgentDirectPreflightRequest,
  ResearchAgentPreflightResponse,
  ResearchAgentRetryRequest,
  ResearchAgentRetryResponse,
  ResearchAgentStartDirectRequest,
  ResearchAgentStartDirectResponse,
  ResearchAgentStartRequest,
  ResearchAgentStartReviewRequest,
  ResearchAgentStartReviewResponse,
  ResearchAgentStartResponse,
} from '../main/ipc/researchAgentHandlers'
import type { ResearchAgentRunnerProgress } from '../main/services/researchAgentRunner'
import type { PremarketCaptureStatusView } from '../main/services/premarketCaptureCoordinator'
import type { PremarketCaptureActionResponse } from '../main/ipc/premarketHandlers'
import type {
  PremarketExplainResponse,
  PremarketPreparationReadResponse,
  PremarketPreparationRefreshResponse,
  PremarketScenarioReadResponse,
  PremarketScenarioRetryProgress,
  PremarketScenarioRetryResponse,
} from '../main/services/premarketRehearsalTypes'

export type {
  AiEvaluationCaseResultRecord,
  AiEvaluationConfiguredTarget,
  AiEvaluationRunDetail,
  AiEvaluationRunRecord,
  AppSettingsRow,
  AppUpdateCheck,
  AppUpdateDownload,
  AppUpdateInfo,
  AppUpdateProgress,
  AppUpdateResult,
  AppendLedgerEvent,
  BlockStrategyTemplate,
  BriefingListOptions,
  CapitalCatalog,
  CapitalReport,
  CapitalRequest,
  CapitalResult,
  ChipStructureDetail,
  ChipStructureSummary,
  ConceptSource,
  CreateLedgerAccount,
  DailyDataProvider,
  DataProbeProvider,
  DataSourcePreference,
  DataSourceProbeResult,
  DecisionCenterFiltersPreference,
  DiagnosticReadiness,
  EvaluationCounts,
  FactSyncReceipt,
  HistoricalDailyProgressResult,
  IpcRendererEvent,
  LedgerAccount,
  LedgerRecord,
  LedgerResult,
  LedgerSnapshot,
  MacThsProductState,
  MacThsRequest,
  MacThsResult,
  ParseStrategy,
  PremarketCaptureActionResponse,
  PremarketCaptureStatusView,
  PremarketExplainResponse,
  PremarketPreparationReadResponse,
  PremarketPreparationRefreshResponse,
  PremarketScenarioReadResponse,
  PremarketScenarioRetryProgress,
  PremarketScenarioRetryResponse,
  PublicLimitPoolObservationSnapshot,
  RecoveryCommand,
  ResearchAccessApiResult,
  ResearchAccessAuditRequest,
  ResearchAccessAuditView,
  ResearchAccessCreateRequest,
  ResearchAccessCredentialDelivery,
  ResearchAccessProfileOperationRequest,
  ResearchAccessUpdateRequest,
  ResearchAccessWorkbench,
  ResearchAgentDeleteResponse,
  ResearchAgentDetailResponse,
  ResearchAgentDirectPreflightRequest,
  ResearchAgentListResponse,
  ResearchAgentMutationRequest,
  ResearchAgentMutationResponse,
  ResearchAgentPreflightResponse,
  ResearchAgentRetryRequest,
  ResearchAgentRetryResponse,
  ResearchAgentRunnerProgress,
  ResearchAgentStartDirectRequest,
  ResearchAgentStartDirectResponse,
  ResearchAgentStartRequest,
  ResearchAgentStartResponse,
  ResearchAgentStartReviewRequest,
  ResearchAgentStartReviewResponse,
  ResearchEvidenceCompareRequest,
  ResearchEvidenceCompareResponse,
  ResearchEvidenceStartDiscussionRequest,
  ResearchEvidenceStartDiscussionResponse,
  ResearchReportResult,
  ReviewCommand,
  SaveDataSourcePreference,
  SaveStrategyLabStrategyRequest,
  StockFundamentalReadResult,
  StockFundamentalRefreshResult,
  StrategyLabMatchRow,
  StrategyLabRunRow,
  StrategyLabStrategyDetail,
  StrategyLabStrategySummary,
  SupportDiagnosticPreview,
  SupportFeedbackResult,
  SupportFeedbackSaveOutcome,
  WencaiResult,
}

export interface ChipStructureSyncStatus {
  taskId: string
  scope: 'structure' | 'institution' | 'all'
  stage: 'structure' | 'institution' | null
  state: 'idle' | 'running' | 'completed' | 'partial' | 'failed' | 'cancelled'
  done: number
  total: number
  success: number
  noRecord: number
  partial: number
  failed: number
  currentStock: string | null
  startedAt: number | null
  completedAt: number | null
  failureReasons: Array<{ code: string; count: number }>
}
export interface AfterCloseScheduleStatus {
  scheduledTime: '18:00'
  active: boolean
  nextRunAt: number
  lastRun: {
    id: number
    tradeDate: string
    trigger: 'scheduled' | 'startup_catch_up'
    status: 'running' | 'completed' | 'partial' | 'failed' | 'blocked'
    startedAt: number
    completedAt: number | null
    updatedAt: number
    attemptCount: number
    tasks: Partial<Record<
      'short_term_daily' | 'market_daily' | 'chip_structure' | 'sector_snapshot' | 'trend_scores',
      {
        status: 'running' | 'completed' | 'partial' | 'failed' | 'blocked'
        startedAt: number
        completedAt: number | null
        message: string | null
      }
    >>
    errorSummary: string | null
  } | null
}
export interface ChipStructureProgress {
  taskId: string
  scope: 'structure' | 'institution' | 'all'
  stage: 'structure' | 'institution' | null
  done: number
  total: number
  currentStock: string
  success: number
  noRecord: number
  partial: number
  failed: number
}
export interface ChipStructureDone {
  taskId: string
  scope: 'structure' | 'institution' | 'all'
  stage: 'structure' | 'institution' | null
  state: 'completed' | 'partial' | 'failed'
  success: number
  noRecord: number
  partial: number
  failed: number
  failureReasons: Array<{ code: string; count: number }>
  completedAt: number
}
export // FR-125: 晨间集合竞价快照内联类型（preload 层避免跨进程深 import）
interface MorningAuctionThemePeer {
  tsCode: string
  stockName: string
  auctionPctChg: number
  auctionAmount: number
}
export interface MorningAuctionThemeEvidence {
  name: string
  score: number
  direct: boolean
  peerCount: number
  activePeerCount: number
  averageAuctionPct: number | null
  totalAuctionAmount: number
  peers: MorningAuctionThemePeer[]
  basis: string[]
}
export interface MorningAuctionThemeAttribution {
  state: 'direct' | 'resonance' | 'unresolved'
  confidence: 'high' | 'medium' | 'low' | 'none'
  primary: MorningAuctionThemeEvidence | null
  resonance: MorningAuctionThemeEvidence[]
  staticThemes: string[]
  allThemes: string[]
  directReason: string | null
  sourceTradeDate: string | null
  summary: string
}
export interface MorningAuctionMarketTheme {
  name: string
  aliases: string[]
  state: 'confirmed_continuation' | 'unconfirmed_continuation' | 'new_rotation' | 'isolated_risk' | 'auction_only' | 'insufficient'
  score: number
  confidence: number
  stockCodes: string[]
  stocks: Array<{
    tsCode: string
    stockName: string
    auctionPctChg: number
    auctionAmount: number
    role: 'primary' | 'resonance'
  }>
  auction: {
    candidateCount: number
    activeCandidateCount: number
    primaryCandidateCount: number
    directCandidateCount: number
    medianPctChg: number | null
    totalAuctionAmount: number
    leaderConcentration: number | null
    limitUpCount: number
  }
  flow: null | {
    tradeDate: string
    boardCode: string
    boardName: string
    mainNetInflow: number
    mainNetInflowRate: number | null
    weightedChange: number
    breadthRate: number | null
    matchKind: 'name' | 'member_overlap'
  }
  summary: string
  basis: string[]
  risks: string[]
}
export interface MorningAuctionMarketThemeSummary {
  status: 'ready' | 'no_verified_flow' | 'no_auction_theme'
  flowTradeDate: string | null
  candidateStockCount: number
  attributedStockCount: number
  coverageRate: number | null
  summary: string
  themes: MorningAuctionMarketTheme[]
}
export type MorningAuctionPriceHistoryState = 'ready' | 'partial' | 'insufficient' | 'unavailable' | 'failed'
export type MorningAuctionPriceHistoryReason =
  | 'LOCAL_READY'
  | 'REMOTE_BACKFILLED'
  | 'SAMPLE_INSUFFICIENT'
  | 'NO_HISTORY_DATA'
  | 'REMOTE_BACKFILL_FAILED'
  | 'LOCAL_READ_FAILED'
export interface MorningAuctionPriceHistoryStatus {
  state: MorningAuctionPriceHistoryState
  availableDays: number
  reason: MorningAuctionPriceHistoryReason
  remoteAttempted: boolean
}
export interface MorningAuctionPriceHistoryCoverage {
  requestedCount: number
  covered3dCount: number
  covered5dCount: number
  readyCount: number
  partialCount: number
  insufficientCount: number
  unavailableCount: number
  failedCount: number
  updatedAt: number
}
export interface MorningAuctionStock {
  tsCode: string
  stockCode: string
  stockName: string
  auctionPrice: number
  prevClose: number
  pctChg: number
  auctionAmount: number
  auctionTurnover: number
  volumeRatio: number | null
  currentPrice: number | null
  currentPctChg: number | null
  currentAmount: number | null
  pctChg3d: number | null
  pctChg5d: number | null
  priceHistory?: MorningAuctionPriceHistoryStatus
  conceptNames: string[]
  themeAttribution?: MorningAuctionThemeAttribution | null
}
export interface WeakToStrongStock extends MorningAuctionStock {
  prevDayMeta: string
  signalStrength: number
}
export interface BoardCategoryStock extends MorningAuctionStock {
  limitTimes: number
  hotNum: number
}
export interface MorningAuctionSnapshot {
  tradeDate: string
  generatedAt: number
  isMock: boolean
  threeOne: {
    firstBoard: MorningAuctionStock[]
    secondBoard: MorningAuctionStock[]
    brokenBoard: MorningAuctionStock[]
    brokenConsec: MorningAuctionStock[]
    allMarket: MorningAuctionStock[]
  }
  weakToStrong: {
    badBoard: WeakToStrongStock[]
    tailAttack: WeakToStrongStock[]
    brokenBoard: WeakToStrongStock[]
    afternoonReseal: WeakToStrongStock[]
    reversal: WeakToStrongStock[]
  }
  boardCategory: {
    first: BoardCategoryStock[]
    second: BoardCategoryStock[]
    third: BoardCategoryStock[]
    n: BoardCategoryStock[]
  }
  marketThemes?: MorningAuctionMarketThemeSummary
  priceHistoryCoverage?: MorningAuctionPriceHistoryCoverage
}
export type MorningAuctionVerificationStatus = 'pending' | 'checked' | 'blocked' | 'not_applicable'
export interface MorningAuctionInsight {
  tradeDate: string
  tsCode: string
  stockName: string
  poolKey: string
  schemaVersion: number
  score: number
  scoreBreakdown: Array<{
    key: string; label: string; value: number | null; weight: number; contribution: number; reason: string
  }>
  entryReasons: string[]
  verificationItems: Array<{
    key: string; label: string; status: MorningAuctionVerificationStatus; source: string
    reason: string; updatedAt: number; checkedByUser?: boolean
    themeAttribution?: MorningAuctionThemeAttribution
  }>
  riskFlags: Array<{
    key: string; label: string; severity: 'low' | 'medium' | 'high'; reason: string
  }>
  intradayPreview: {
    latestTime: string | null; maxPctChg: number | null; maxDrawdownFromOpen: number | null
    amountChangePct: number | null; touchedLimitUp: boolean | null; priceVsAuctionPct: number | null
  } | null
  backtestSummary: {
    sampleSize: number; winRate: number | null; avgReturn: number | null; maxDrawdown: null
  } | null
  chipEvidence: ChipStructureSummary | null
  themeAttribution: MorningAuctionThemeAttribution | null
  chipStatus: 'available' | 'missing' | 'insufficient'
  status: 'completed' | 'partial' | 'failed'
  errorMessage: string | null
  generatedAt: number
  updatedAt: number
}
export interface MorningAuctionInsightStatusSummary {
  tradeDate: string
  generatedAt: number | null
  completedCount: number
  missingCount: number
  blockedVerificationCount: number
}
export interface MorningAuctionTradeDateStatus {
  isTradeDay: boolean
  previousTradeDate: string | null
  nextTradeDate: string | null
  recommendedTradeDate: string | null
}
export // FR-250: 尾盘行为与次日风险研判快照内联类型
type ClosingHalfHourDataMode = 'realtime' | 'eod' | 'history'
export type ClosingHalfHourTier = 'active' | 'confirm' | 'retreat' | 'insufficient'
export type ClosingHalfHourDataStatus = 'complete' | 'partial' | 'insufficient'
export type ClosingHalfHourStance = 'active' | 'selective' | 'defensive' | 'insufficient'
export type ClosingHalfHourDimensionStatus = 'strong' | 'neutral' | 'weak' | 'unknown'
export type ClosingHalfHourLegacyForm =
  | 'spikeBreakOpen'
  | 'dipReboundNotBreakOpen'
  | 'mildPullAboveBaseline'
  | 'riseFallHoldBaseline'
  | 'flatNoMove'
  | 'lastTenSharpDrop'
export interface ClosingHalfHourMetrics {
  baseline1430: number | null
  latestPrice: number | null
  latestTime: string | null
  tailReturnPct: number | null
  tailHighPct: number | null
  tailLowPct: number | null
  lateReturnPct: number | null
  closePositionPct: number | null
  maxDrawdownPct: number | null
  pathEfficiencyPct: number | null
  tailVolumeSharePct: number | null
  tailVolumePace: number | null
  pointCount: number
}
export interface ClosingHalfHourDimension {
  key: 'direction' | 'closePosition' | 'participation' | 'stability' | 'keyLevel'
  label: string
  score: number | null
  maxScore: number
  status: ClosingHalfHourDimensionStatus
  value: string
  detail: string
}
export interface ClosingHalfHourStockJudgment {
  tier: ClosingHalfHourTier
  title: string
  summary: string
  totalScore: number | null
  confidence: number
  completeness: number
  dataStatus: ClosingHalfHourDataStatus
  missingFields: string[]
  metrics: ClosingHalfHourMetrics
  dimensions: ClosingHalfHourDimension[]
  evidence: string[]
  risks: string[]
  confirmations: string[]
  invalidations: string[]
  legacyForms: ClosingHalfHourLegacyForm[]
}
export interface ClosingHalfHourStock {
  tsCode: string
  stockCode: string
  stockName: string
  open: number | null
  previousClose: number | null
  closeFinal: number | null
  pctChg: number | null
  amountYuan: number | null
  judgment: ClosingHalfHourStockJudgment
}
export interface ClosingHalfHourWorkbenchJudgment {
  stance: ClosingHalfHourStance
  title: string
  summary: string
  activeCount: number
  confirmCount: number
  retreatCount: number
  insufficientCount: number
  analyzedCount: number
  completeness: number
  dataStatus: ClosingHalfHourDataStatus
  missingFields: string[]
  strategyVersion: string
}
export interface ClosingHalfHourSnapshot {
  requestedTradeDate: string
  tradeDate: string
  generatedAt: number
  dataMode: ClosingHalfHourDataMode
  candidateSource: 'realtimeActive' | 'localMinuteCache' | 'eodLimitList' | 'savedSignal'
  windowStatus: 'waiting' | 'live' | 'closed' | 'historical'
  latestMinute: string | null
  candidateCount: number
  stocks: ClosingHalfHourStock[]
  judgment: ClosingHalfHourWorkbenchJudgment
  strategyVersion: string
}
export // FR-127: 打板助手实时涨停监控快照内联类型
type LimitTimeWindow = 'before1030' | 'between1030_1130' | 'after1300' | 'unknown'
export type LimitBoardQualityTier = 'focus' | 'watch' | 'fragile'
export type LimitBoardDataStatus = 'complete' | 'partial' | 'insufficient'
export interface LimitBoardQualityDimension {
  key: 'time' | 'stability' | 'seal' | 'theme' | 'boardPosition'
  label: string
  score: number | null
  maxScore: number
  status: 'strong' | 'neutral' | 'weak' | 'unknown'
  value: string
  detail: string
}
export interface LimitBoardStockQuality {
  tier: LimitBoardQualityTier
  title: string
  summary: string
  totalScore: number | null
  confidence: number
  dataStatus: LimitBoardDataStatus
  completeness: number
  missingFields: string[]
  dimensions: LimitBoardQualityDimension[]
  evidence: string[]
  risks: string[]
  confirmations: string[]
  invalidations: string[]
}
export interface LimitBoardStock {
  tsCode: string
  stockCode: string
  stockName: string
  limitTime: string
  limitPrice: number
  pctChg: number
  fundAmount: number
  openTimes: number
  limitTimes: number
  conceptName: string
  conceptZtNum: number
  hasDumpInstWarning: boolean
  dumpInstDesc: string | null
  timeWindow: LimitTimeWindow
  quality: LimitBoardStockQuality
}
export interface LimitBoardSnapshot {
  tradeDate: string
  generatedAt: number
  isMock: boolean
  inTradingHours: boolean
  totalLimitCount: number
  conceptList: string[]
  stocks: LimitBoardStock[]
  dataMode: 'realtime' | 'eod'
  rtDataTime: string | null
  strategyVersion: string
  workbench: {
    stance: 'focus' | 'selective' | 'defensive' | 'insufficient'
    title: string
    summary: string
    dataStatus: LimitBoardDataStatus
    completeness: number
    missingFields: string[]
    focusCount: number
    watchCount: number
    fragileCount: number
    themes: Array<{
      name: string
      stockCount: number
      focusCount: number
      watchCount: number
      averageScore: number | null
    }>
    strategyVersion: string
  }
}
export type SecondBoardDataMode = 'realtime' | 'eod' | 'fallback'
export type SecondBoardTier = 'core' | 'contender' | 'fragile' | 'insufficient'
export type SecondBoardDataStatus = 'complete' | 'partial' | 'insufficient'
export interface SecondBoardThemeContext {
  name: string
  consecutiveCount: number
  limitUpCount: number | null
  maxBoards: number | null
  heightLevels: number[]
  ladderDepth: number
  supportCount: number | null
  formed: boolean
}
export interface SecondBoardDimension {
  key: 'boardPosition' | 'stability' | 'seal' | 'turnover' | 'themeLadder'
  label: string
  score: number | null
  maxScore: number
  status: 'strong' | 'neutral' | 'weak' | 'unknown'
  value: string
  detail: string
}
export interface SecondBoardStockJudgment {
  tier: SecondBoardTier
  title: string
  summary: string
  totalScore: number | null
  confidence: number
  dataStatus: SecondBoardDataStatus
  completeness: number
  missingFields: string[]
  dimensions: SecondBoardDimension[]
  evidence: string[]
  risks: string[]
  confirmations: string[]
  invalidations: string[]
  theme: SecondBoardThemeContext | null
}
export interface SecondBoardStock {
  tsCode: string
  stockCode: string
  stockName: string
  pctChg: number | null
  limitTimes: number | null
  firstTime: string | null
  lastTime: string | null
  openTimes: number | null
  fundAmount: number | null
  turnoverRatio: number | null
  prevTurnoverRatio: number | null
  conceptName: string | null
  conceptLimitUpCount: number | null
  hasDumpInstWarning: boolean
  dumpInstDesc: string | null
  dataMode: SecondBoardDataMode
  judgment: SecondBoardStockJudgment
}
export interface SecondBoardSnapshot {
  tradeDate: string
  generatedAt: number
  isMock: boolean
  totalSecondBoardCount: number
  conceptList: string[]
  stocks: SecondBoardStock[]
  dataMode: SecondBoardDataMode
  rtDataTime: string | null
  strategyVersion: string
  workbench: {
    stance: 'formed' | 'selective' | 'defensive' | 'insufficient'
    title: string
    summary: string
    dataStatus: SecondBoardDataStatus
    completeness: number
    missingFields: string[]
    highestBoard: number | null
    heightDistribution: Array<{ boards: number; count: number }>
    coreCount: number
    contenderCount: number
    fragileCount: number
    insufficientCount: number
    formedThemeCount: number
    isolatedHighCount: number
    themes: SecondBoardThemeContext[]
    strategyVersion: string
  }
}
export interface FirstYinStock {
  tsCode: string
  stockCode: string
  stockName: string
  price: number | null
  pctChg: number | null
  turnoverRatio: number | null
  peakTurnoverRatio: number | null
  peakBoards: number
  peakDate: string
  divergenceDate: string
  sessionsSinceDivergence: number
  confirmPrice: number | null
  invalidationPrice: number | null
  conceptName: string | null
  conceptLimitUpCount: number | null
  judgment: import('../main/services/firstYinDipJudgmentModel').FirstYinStockJudgment
}
export interface FirstYinSnapshot {
  requestedTradeDate: string
  tradeDate: string
  generatedAt: number
  dataMode: import('../main/services/firstYinDipJudgmentModel').FirstYinDataMode
  rtDataTime: string | null
  candidateCount: number
  conceptList: string[]
  stocks: FirstYinStock[]
  judgment: import('../main/services/firstYinDipJudgmentModel').FirstYinWorkbenchJudgment
  strategyVersion: string
}
export type DipBuyRadarSnapshot = import('../main/services/dipBuyRadarService').DipBuyRadarSnapshot
export interface BaseDataPackageManifest {
  formatVersion: number
  app: string
  exportedAt: number
  tradeDateStart: string | null
  tradeDateEnd: string | null
  recordCounts: Record<string, number>
  tables: string[]
}
export // FR-151b: 个性选股快照
type ScreenerSignalKey = 'crossUp' | 'volAmplified' | 'bullTrend' | 'macdBull' | 'hasTurnover' | 'moneyInflow'
export type ScreenerTieBreaker = 'pctChg' | 'turnoverRate' | 'amount'
export interface ScreenerRankBreakdownItem {
  key: ScreenerSignalKey
  label: string
  matched: boolean
  weight: number
  strength: number
  contribution: number
}
export interface ScreenerMoneyFlowSummary {
  source: 'real' | 'estimated' | 'none'
  mainNetInflow: number | null
  mainNetInflowRatio: number | null
  netMfAmount: number | null
  detail?: {
    small: { buy: number | null; sell: number | null }
    medium: { buy: number | null; sell: number | null }
    large: { buy: number | null; sell: number | null }
    extraLarge: { buy: number | null; sell: number | null }
  }
}
export interface ScreenerRankConfig {
  weights: Record<ScreenerSignalKey, number>
  tieBreaker: ScreenerTieBreaker
  normalizeEnabled: boolean
  normalizationCaps: {
    volAmplified: number
    macdBull: number
    hasTurnover: number
    moneyInflow: number
  }
  updatedAt: number
}
export interface ScreenerStock {
  tsCode: string
  stockName: string
  close: number
  pctChg: number
  turnoverRate: number | null
  vol: number
  amount: number
  signalScore: number
  conditionsMet: string[]
  concepts: string[]
  turnoverMissing?: boolean
  rankScore: number
  rankBreakdown: ScreenerRankBreakdownItem[]
  signalStrength: Record<ScreenerSignalKey, number>
  moneyFlow: ScreenerMoneyFlowSummary | null
}
export interface ScreenerSnapshot {
  tradeDate: string
  calculatedAt: string
  isCached: boolean
  mode: 'realtime' | 'eod' | 'eod-fallback'
  rtTime?: string
  totalScanned: number
  stocks: ScreenerStock[]
}
export interface ScreenerInsight {
  tradeDate: string
  tsCode: string
  stockName: string | null
  sections: {
    hitReason: string
    catalyst: string
    technicalContext: string
    risks: string
  }
  confidenceBoundary: string
  evidenceSummary: string[]
  evidenceHash: string
  fromCache: boolean
  provider: string | null
  model: string | null
  usage?: { inputTokens?: number; outputTokens?: number; totalTokens?: number }
  finishReason?: string | null
  complianceBlocked: boolean
  updatedAt: number
}
export type DecisionSignalSourceModule = 'news' | 'ai' | 'short_term' | 'trend' | 'market' | 'sector_flow' | 'manual'
export type DecisionSignalType = 'ALERT' | 'OPPORTUNITY' | 'RISK' | 'INFO'
export type DecisionSignalDirection = 'BULLISH' | 'BEARISH' | 'NEUTRAL'
export type DecisionSignalStatus = 'NEW' | 'READ' | 'WATCHING' | 'DISMISSED' | 'EXPIRED'
export type DecisionSignalResolution =
  | 'RESOLVED_VALID'
  | 'RESOLVED_INVALID'
  | 'RESOLVED_MISSED'
  | 'RESOLVED_DUPLICATE'
  | 'RESOLVED_DATA_ISSUE'
  | 'RESOLVED_MANUAL'
export type DecisionSignalEventType =
  | 'CREATED'
  | 'UPDATED'
  | 'READ'
  | 'WATCHED'
  | 'DISMISSED'
  | 'EXPIRED'
  | 'RESOLVED'
  | 'REOPENED'
  | 'NOTE_ADDED'
export interface DecisionSignalItem {
  id: number
  sourceModule: DecisionSignalSourceModule
  strategyKey: string
  tsCode: string | null
  stockName: string | null
  conceptCode: string | null
  conceptName: string | null
  signalType: DecisionSignalType
  direction: DecisionSignalDirection
  priority: number
  score: number | null
  confidence: number | null
  title: string
  summary: string
  reasonJson: string | null
  sourceRefJson: string | null
  status: DecisionSignalStatus
  dedupKey: string
  signalTime: number
  expireAt: number | null
  createdAt: number
  updatedAt: number
  firstSeenAt: number | null
  lastSeenAt: number | null
  occurrenceCount: number
  acknowledgedAt: number | null
  watchedAt: number | null
  dismissedAt: number | null
  resolvedAt: number | null
  resolution: DecisionSignalResolution | null
  resolutionNote: string | null
}
export interface DecisionSignalEventItem {
  id: number
  signalId: number
  eventType: DecisionSignalEventType
  fromStatus: DecisionSignalStatus | null
  toStatus: DecisionSignalStatus | null
  resolution: DecisionSignalResolution | null
  reason: string | null
  note: string | null
  createdAt: number
}
export interface DecisionSignalSummary {
  totalToday: number
  unreadCount: number
  highPriorityUnreadCount: number
  watchingCount: number
  byType: Record<DecisionSignalType, number>
  bySource: Partial<Record<DecisionSignalSourceModule, number>>
  topSignals: DecisionSignalItem[]
}
export interface DecisionReviewSignalItem {
  id: number
  sourceModule: DecisionSignalSourceModule
  strategyKey: string
  tsCode: string | null
  stockName: string | null
  conceptCode: string | null
  conceptName: string | null
  signalType: DecisionSignalType
  direction: DecisionSignalDirection
  priority: number
  score: number | null
  confidence: number | null
  title: string
  summary: string
  reasonJson: string | null
  sourceRefJson: string | null
  status: DecisionSignalStatus
  signalTime: number
  firstSeenAt: number | null
  lastSeenAt: number | null
  occurrenceCount: number
  resolution: DecisionSignalResolution | null
  resolutionNote: string | null
}
export interface DecisionReviewStats {
  rangeDays: number
  startTime: number
  endTime: number
  sampleSize: number
  summary: {
    total: number
    resolved: number
    watching: number
    dismissed: number
    unresolved: number
    readUnresolved: number
    repeated: number
  }
  bySource: Partial<Record<DecisionSignalSourceModule, number>>
  byType: Partial<Record<DecisionSignalType, number>>
  byResolution: Partial<Record<DecisionSignalResolution, number>>
  byPriority: Record<'P1' | 'P2' | 'P3' | 'P4' | 'P5', number>
  noiseSuggestions: Array<{
    id: string
    level: 'high' | 'medium' | 'low'
    targetType: 'source' | 'strategy' | 'review' | 'data'
    title: string
    summary: string
    metric: string
    actionLabel: string
    sourceModule?: DecisionSignalSourceModule
    strategyKey?: string
  }>
  pendingReview: DecisionReviewSignalItem[]
  repeatedSignals: DecisionReviewSignalItem[]
}
export interface DecisionHistorySignalsResult {
  rangeDays: number
  startTime: number
  endTime: number
  total: number
  offset: number
  limit: number
  items: DecisionReviewSignalItem[]
  availableDates: string[]
  selectedTradeDate: string | null
}
export interface DecisionSignalDateContext {
  today: string
  displayDate: string
  latestTradeDate: string | null
  isFallback: boolean
  isTradingDay: boolean
}
export interface DecisionPortfolioRiskReview {
  rangeDays: number
  totalPortfolio: number
  missingCostPrice: number
  withRiskSignals: number
  unresolvedRiskSignals: number
  repeatedRiskSignals: number
  items: Array<{
    tsCode: string
    stockName: string
    costPrice: number | null
    totalSignals: number
    riskSignals: number
    unresolvedSignals: number
    repeatedSignals: number
    latestSignal: DecisionReviewSignalItem | null
  }>
}
export interface DecisionReviewStatsFilters {
  rangeDays?: number
  sourceModules?: DecisionSignalSourceModule[]
  types?: DecisionSignalType[]
  statuses?: DecisionSignalStatus[]
  tsCode?: string
  portfolioOnly?: boolean
  offset?: number
  limit?: number
  tradeDate?: string
}
export interface DecisionOutcomeMemoryFilters {
  rangeDays?: number
  horizonDays?: number
  portfolioOnly?: boolean
  limit?: number
}
export interface DecisionOutcomeMemoryResult {
  rangeDays: number
  horizonDays: number
  generatedAt: number
  sampleSize: number
  evaluableSize: number
  samples: Array<{
    tsCode: string
    stockName: string | null
    tag: string
    judgmentAt: number
    signalId: number
    title: string
    note: string
    direction: string
    forwardReturnPct: number | null
    outcomeLabel: 'aligned' | 'mixed' | 'misaligned' | 'blocked'
    outcomeReason: string
    baseTradeDate: string | null
    endTradeDate: string | null
  }>
  bias: {
    byTag: Array<{
      tag: string
      total: number
      evaluable: number
      aligned: number
      misaligned: number
      mixed: number
      blocked: number
    }>
    insufficientSample: boolean
    hint: string
  }
}
export type ReviewReportKind = 'daily' | 'weekly'
export interface ReviewReportSnapshot {
  kind: ReviewReportKind
  rangeDays: number
  generatedAt: number
  title: string
  headline: string
  summary: {
    holdingCount: number
    portfolioSignalCount: number
    processedCount: number
    openRiskCount: number
    evidenceGapCount: number
    followUpCount: number
  }
  processed: unknown[]
  openRisks: unknown[]
  evidenceGaps: unknown[]
  followUps: unknown[]
  disclaimer: string
  emptyDay: boolean
}
export interface SavedReviewReportSummary {
  id: string
  kind: ReviewReportKind
  periodStart: string
  periodEnd: string
  rangeDays: number
  generatedAt: number
  savedAt: number
  schemaVersion: number
  title: string
  headline: string
  openRiskCount: number
  evidenceGapCount: number
  followUpCount: number
  versionNumber: number
  versionCount: number
}
export interface SavedReviewReportDetail extends SavedReviewReportSummary {
  snapshot: ReviewReportSnapshot
}
export interface ReviewReportListFilters {
  kind?: ReviewReportKind
  periodStart?: string
  periodEnd?: string
  includeAllVersions?: boolean
  offset?: number
  limit?: number
}
export type DecisionJudgmentTag = 'watch' | 'risk_off' | 'noise' | 'insufficient' | 'done'
export interface DecisionJudgmentEvidenceSnapshot {
  primaryTitle: string
  primarySummary: string
  sourceCount: number
  maxPriority: number
  trustHint: string
  evidence: Array<{
    key: string
    label: string
    status: 'ready' | 'missing' | 'blocked'
    detail: string
  }>
}
export interface SaveDecisionJudgmentPayload {
  requestId: string
  judgmentGroupId?: string
  tsCode: string
  stockName?: string
  tag: DecisionJudgmentTag
  note?: string
  sourceSignalId?: number
  relatedSignalIds?: number[]
  evidenceSnapshot: DecisionJudgmentEvidenceSnapshot
  reviewDueAt?: number | null
}
export interface DecisionJudgmentSummary {
  id: string
  judgmentGroupId: string
  versionNumber: number
  tsCode: string
  stockName: string | null
  tag: DecisionJudgmentTag
  note: string
  sourceSignalId: number | null
  reviewDueAt: number | null
  createdAt: number
  schemaVersion: number
  versionCount: number
  sourceSignalAvailable: boolean
}
export interface DecisionJudgmentDetail extends DecisionJudgmentSummary {
  relatedSignalIds: number[]
  evidenceSnapshot: DecisionJudgmentEvidenceSnapshot
  versions: DecisionJudgmentSummary[]
}
export interface DecisionJudgmentListFilters {
  tsCode?: string
  tags?: DecisionJudgmentTag[]
  from?: number
  to?: number
  latestPerGroup?: boolean
  limit?: number
  offset?: number
}
export type DecisionJudgmentFollowUpAction = 'maintain' | 'revise' | 'close'
export interface DecisionJudgmentFollowUpTask {
  judgmentId: string
  judgmentGroupId: string
  tsCode: string
  stockName: string | null
  tag: DecisionJudgmentTag
  note: string
  reviewDueAt: number
  createdAt: number
  overdueMs: number
  status: 'due'
}
export interface CompleteDecisionJudgmentFollowUpPayload {
  requestId: string
  judgmentId: string
  action: DecisionJudgmentFollowUpAction
  tag?: DecisionJudgmentTag
  note?: string
  nextReviewDueAt?: number | null
}
export interface DecisionJudgmentFollowUpRecord {
  id: string
  requestId: string
  sourceJudgmentId: string
  resultJudgmentId: string
  action: DecisionJudgmentFollowUpAction
  note: string
  completedAt: number
  schemaVersion: number
  resultJudgment: DecisionJudgmentSummary
}
export interface DecisionSignalFilters {
  sourceModules?: DecisionSignalSourceModule[]
  statuses?: DecisionSignalStatus[]
  types?: DecisionSignalType[]
  minPriority?: number
  tsCode?: string
  conceptCode?: string
  limit?: number
  portfolioOnly?: boolean
}
export type PortfolioPositionAdvice = 'HOLD' | 'WATCH' | 'TAKE_PROFIT' | 'STOP_LOSS'
export interface ChipSummary {
  tradeDate: string
  bottomPct: number | null
  bottomAvgCost: number | null
  loosening1d: number | null
  loosening3d: number | null
  loosening5d: number | null
  pctChg: number | null
  turnoverRate: number | null
}
export interface PortfolioDashboardItem {
  tsCode: string
  stockCode: string
  stockName: string
  addedAt: number
  costPrice: number | null
  price: number | null
  change: number | null
  profitPct: number | null
  positionAdvice: PortfolioPositionAdvice | null
  positionAdviceReason: string | null
  chip: ChipSummary | null
  trend: {
    totalScore: number | null
    maScore: number | null
    maAbove60: boolean | null
    drawdown: number | null
    macdAboveZero: boolean | null
    bollAboveMid: boolean | null
    dataSource: 'realtime' | 'eod' | null
    dataTime: string | null
  }
  forecast: {
    id: number
    provider: string
    model: string | null
    targetDate: string | null
    direction: string | null
    summary: string | null
    createdAt: number
    backtestDirection: string | null
    backtestMape: number | null
  } | null
  todaySignals: { count: number; maxPriority: number | null; latestTitle: string | null; latestSignalTime: number | null }
  news: Array<{ briefingId: number; title: string; impactLevel: string | null; publishedAt: number | null }>
  supplyChain: { chainGroup: string | null; eventType: string | null; direction: string | null; confidence: number | null; topNodes: string[] } | null
  sectorFlow: {
    conceptName: string
    metricMode: 'verified_flow' | 'turnover_strength'
    mainNetInflow: number | null
    mainNetInflowRate: number | null
    previousMainNetInflow: number | null
    turnoverDirectionStrength: number | null
    weightedChange: number | null
  } | null
}
export type TrendWorkbenchState = 'strengthening' | 'strong' | 'stable' | 'weakening' | 'broken' | 'insufficient'
export interface TrendBenchmarkHealth {
  tsCode: '000300.SH'
  state: 'current' | 'stale' | 'missing' | 'insufficient' | 'calendar-unknown'
  latestTradeDate: string | null
  expectedTradeDate: string | null
  bars: number
  requiredBars: 21
  calendarSource: 'trade-calendar' | 'weekday-fallback'
  refreshOutcome: 'not-requested' | 'not-needed' | 'updated' | 'unchanged' | 'failed' | 'deduplicated'
  attempted: boolean
  rowsWritten: number
  errorCode: 'HTTP_ERROR' | 'UPSTREAM_ERROR' | 'EMPTY_RESPONSE' | 'NETWORK_ERROR' | 'EXPECTED_DATE_MISSING' | 'INSUFFICIENT_HISTORY' | 'CALENDAR_UNAVAILABLE' | null
  message: string
}
export interface TrendWorkbenchItem {
  tsCode: string
  stockCode: string
  stockName: string
  categories: string[]
  subCategories: string[]
  groupTags: string[]
  notes: string[]
  isPortfolio: boolean
  costPrice: number | null
  profitPct: number | null
  positionAdvice: PortfolioPositionAdvice | null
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
  scoreSource: 'realtime' | 'eod'
  scoreDate: string
  quoteSource: 'realtime' | 'eod'
  quoteTime: string
  scoreVersion: 'v2' | 'legacy'
  validWeight: number | null
  scoreDelta5d: number | null
  scoreDelta20d: number | null
  trendState: TrendWorkbenchState
  scoreHistory: Array<{ tradeDate: string; totalScore: number }>
  dataCoverage: {
    bars: number
    requiredBars: number
    latestTradeDate: string | null
    state: 'ready' | 'partial' | 'missing'
  }
  dimensions: {
    maArrangement: number | null
    maAbove60: number | null
    relativeStrength: number | null
    drawdownQuality: number | null
    turnoverQuality: number | null
    macd: number | null
    boll: number | null
  } | null
  facts: {
    stockReturn20d: number | null
    benchmarkReturn20d: number | null
    excessReturn20d: number | null
    maxDrawdown20d: number | null
    turnoverRatio: number | null
  } | null
  benchmarkHealth: TrendBenchmarkHealth
}
export interface TrendWorkbenchSnapshot {
  generatedAt: number
  items: TrendWorkbenchItem[]
  events: Array<{
    id: number | undefined
    tsCode: string
    stockCode: string
    stockName: string
    alertType: string
    kind: 'risk' | 'opportunity'
    alertDate: string
    triggerPrice: number | null
    referencePrice: number | null
    currentPrice: number | null
    changeSinceTrigger: number | null
    createdAt: number
    isPortfolio: boolean
    currentState: 'active' | 'recovered' | 'unknown'
  }>
  dataHealth: {
    total: number
    ready: number
    partial: number
    missing: number
    latestTradeDate: string | null
    benchmark: TrendBenchmarkHealth
  }
}
export interface StrategyBacktestTradePlan {
  entryRule: 'nextOpen' | 'signalClose'
  holdDays: number
  stopProfit?: number | null
  stopLoss?: number | null
  feeBps: number
}
export type StrategyBacktestSignalSource = 'shortTerm' | 'trendAlerts' | 'decisionSignals'
export type StrategyBacktestTrustStatus = 'reliable' | 'degraded' | 'blocked'
export type StrategyBacktestTrustReason =
  | 'NO_SIGNALS'
  | 'NO_VALID_TRADES'
  | 'UNADJUSTED_PRICES'
  | 'TRADING_CALENDAR_NOT_ENFORCED'
  | 'LIMIT_RULES_NOT_ENFORCED'
  | 'APPROXIMATE_DRAWDOWN'
  | 'REALIZED_EQUITY_ONLY'
  | 'OVERLAPPING_POSITIONS_NOT_CAPITAL_ALLOCATED'
  | 'SHARPE_NOT_ANNUALIZED'
  | 'DATA_QUALITY_DEGRADED'
  | 'DATA_QUALITY_BLOCKED'
  | 'TEMPORAL_ORDER_VIOLATION'
  | 'SAME_DAY_CLOSE_ENTRY'
  | 'SAMPLE_SIZE_LOW'
  | 'SIGNAL_DATE_CONCENTRATED'
  | 'DROP_RATE_HIGH'
  | 'PERIOD_DIRECTION_UNSTABLE'
  | 'OUT_OF_SAMPLE_NOT_VALIDATED'
  | 'LEGACY_REPORT'
export interface StrategyBacktestCredibility {
  version: 1
  assessedAt: number
  conclusion: 'unavailable' | 'exploratory' | 'comparable'
  summary: string
  dataQualityFingerprint: string
  gates: Array<{
    key: 'dataFoundation' | 'temporalIntegrity' | 'executionRealism' | 'sampleAdequacy' | 'stabilityValidation'
    title: string
    status: StrategyBacktestTrustStatus
    summary: string
    details: string[]
  }>
  sample: { totalSignals: number; validSignals: number; signalDayCount: number; missingRate: number | null }
  periodSlices: Array<{ label: '前半区间' | '后半区间'; sampleCount: number; avgReturn: number | null; winRate: number | null }>
}
export type StrategyBacktestEquityModel = 'equal_weighted_exit_day_compound'
export interface StrategyBacktestEquityPoint {
  date: string
  realizedReturnPct: number
  tradeCount: number
  equity: number
  drawdownPct: number
}
export interface StrategyBacktestStrengthDecile {
  bucket: number
  minStrength: number
  maxStrength: number
  count: number
  winRate: number | null
  avgReturn: number | null
  medianReturn: number | null
  profitFactor: number | null
  expectancy: number | null
}
export interface StrategyBacktestReport {
  schemaVersion: 1 | 2 | 3 | 4
  generatedAt: number
  trust: {
    status: StrategyBacktestTrustStatus
    reasons: StrategyBacktestTrustReason[]
    engineVersion: string
    factFingerprint: string
    credibility?: StrategyBacktestCredibility
  }
  strategyKey: string
  signalSource?: StrategyBacktestSignalSource
  dateRange: { start: string; end: string }
  plan: StrategyBacktestTradePlan
  totalSignals: number
  validTrades: number
  dropRate: number | null
  winRate: number | null
  avgReturn: number | null
  medianReturn: number | null
  profitFactor: number | null
  expectancy: number | null
  equityModel: StrategyBacktestEquityModel
  totalReturn: number | null
  equityCurve: StrategyBacktestEquityPoint[] | null
  maxDrawdown: number | null
  sharpeLike: number | null
  byStrengthDecile: StrategyBacktestStrengthDecile[] | null
  benchmarkReturn: number | null
  excessReturn?: number | null
  benchmarkNote?: string | null
}
export interface StrategyBacktestRunSummary {
  id: number
  strategyKey: string
  signalSource?: StrategyBacktestSignalSource
  dateStart: string
  dateEnd: string
  plan: StrategyBacktestTradePlan
  status: 'completed' | 'failed'
  trustStatus: StrategyBacktestTrustStatus
  errorMessage: string | null
  createdAt: number
}
export interface StrategyBacktestTradeRow {
  runId: number
  strategyKey: string
  tsCode: string
  stockName?: string | null
  signalDate: string
  entryDate: string | null
  entryPrice: number | null
  exitDate: string | null
  exitPrice: number | null
  grossReturnPct: number | null
  netReturnPct: number | null
  returnPct: number | null
  exitReason: string | null
  status: 'executed' | 'data_insufficient'
  strength: number | null
  metaJson: string | null
}
export interface StrategyBacktestProgress {
  stage: 'cache' | 'signals' | 'prices' | 'trades' | 'benchmark' | 'save' | 'done' | 'failed'
  current: number
  total: number
  message: string
}
export type StrategyEffectivenessHorizon = 1 | 2 | 3 | 5
export type StrategyEffectivenessSource = 'auction' | 'strategyLab'
export type StrategyEffectivenessDirection = 'long' | 'short'
export type StrategyEffectivenessEntryBasis = 'auction_925' | 'next_trade_open'
export type StrategyEffectivenessHorizonRecord = Record<'1' | '2' | '3' | '5', number | null>
export interface StrategyEffectivenessCatalogItem {
  id: string
  label: string
  description: string
  source: StrategyEffectivenessSource
  direction: StrategyEffectivenessDirection
  version: string
  entryBasis: StrategyEffectivenessEntryBasis
  latestRunAt: number | null
  availableDateStart: string | null
  availableDateEnd: string | null
  available: boolean
  unavailableReason: string | null
}
export interface StrategyEffectivenessMetric {
  horizon: StrategyEffectivenessHorizon
  validCount: number
  missingRate: number | null
  avgReturn: number | null
  medianReturn: number | null
  winRate: number | null
  profitFactor: number | null
  dateWeightedReturn: number | null
  avgExcess: number | null
  p25: number | null
  p75: number | null
  best: number | null
  worst: number | null
}
export interface StrategyEffectivenessResult {
  generatedAt: number
  dateRange: { start: string; end: string }
  horizons: StrategyEffectivenessHorizon[]
  selectedStrategyIds: string[]
  catalog: StrategyEffectivenessCatalogItem[]
  rankings: Array<{
    strategyId: string
    label: string
    source: StrategyEffectivenessSource
    direction: StrategyEffectivenessDirection
    version: string
    entryBasis: StrategyEffectivenessEntryBasis
    signalCount: number
    signalDayCount: number
    metrics: StrategyEffectivenessMetric[]
  }>
  overlaps: Array<{
    leftStrategyId: string
    rightStrategyId: string
    intersectionCount: number
    unionCount: number
    overlapRate: number | null
  }>
  observations: Array<{
    id: string
    strategyId: string
    strategyLabel: string
    source: StrategyEffectivenessSource
    version: string
    tsCode: string
    stockName: string | null
    signalDate: string
    direction: StrategyEffectivenessDirection
    entryBasis: StrategyEffectivenessEntryBasis
    entryDate: string | null
    entryPrice: number | null
    score: number | null
    status: 'valid' | 'partial' | 'data_insufficient' | 'excluded'
    missingReason: 'ONE_WORD_LIMIT' | 'NO_ENTRY_PRICE' | 'NO_FUTURE_CLOSE' | null
    returns: StrategyEffectivenessHorizonRecord
    benchmarkReturns: StrategyEffectivenessHorizonRecord
    excessReturns: StrategyEffectivenessHorizonRecord
  }>
  credibility: StrategyBacktestCredibility
  coverage: {
    totalSignals: number
    validSignals: number
    partialSignals: number
    excludedSignals: number
    insufficientSignals: number
    truncated: boolean
    note: string
  }
}
