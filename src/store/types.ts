import type {
  Briefing,
  BriefingListOptions,
  BriefingSourceStat,
  DailyArchiveRow,
  Source,
  AppSettingsRow,
  DecisionCenterFiltersPreference,
  ImpactRating,
  PublicationTimeScope,
  ScanStatus,
} from '../../electron/main/database/types'
import type { HeatmapHistoryEntry, IndustryMomentumMeta } from '../utils/heatmapMomentum'

export interface MarketSnapshot {
  updatedAt: string
  industries: Array<{
    name: string
    code?: string
    totalMarketCap: number
    weightedChange: number
    stocks: Array<{ code: string; name: string; price: number; change: number; marketCap: number }>
    subIndustries?: Array<{ code: string; name: string; price: number; change: number; marketCap: number }>
  }>
}

/** FR-115: 行业云图数据源类型 */
export type HeatmapProvider = 'sina' | 'eastmoney' | 'tushare'

export type Tab =
  | 'feed'
  | 'sources'
  | 'settings'
  | 'ai-config'
  | 'ai-analysis'
  | 'datasource'
  | 'stock-chart'
  | 'market-heatmap'
  | 'industry-heatmap'
  | 'short-term-strategy'
  | 'trend-watcher'
  | 'decision-center'

export type AIAnalysisSubTab = 'records' | 'deepResearch' | 'industryResearch'

export interface ResearchDiscussionReturnTarget {
  tab: Tab
  subTab?: string
  entityId?: string
  stateKey?: string
  scrollTop?: number
}

export interface StockNavigationContext {
  source: 'decision-signal'
  code: string
  name?: string | null
  signalId: number
  sourceModule: string
  strategyKey: string
  signalType: 'ALERT' | 'OPPORTUNITY' | 'RISK' | 'INFO'
  direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL'
  priority: number
  score?: number | null
  confidence?: number | null
  title: string
  summary?: string | null
  status?: string
  signalTime: number
  occurrenceCount?: number | null
  reasonJson?: string | null
  sourceRefJson?: string | null
}

export interface DecisionCenterRefreshState {
  version: number
  reason: 'signal-updated' | 'portfolio-updated'
}

export interface FirstPortfolioJourneyState {
  step: 'select-stock' | 'complete-holding'
  stockCode: string | null
  stockName: string | null
}

export type DecisionCenterViewMode = 'portfolio' | 'market'

export interface DecisionCenterFiltersState extends DecisionCenterFiltersPreference {
  /** FR-231: 组合模式默认; 旧 localStorage 无该字段时视为 portfolio */
  viewMode: DecisionCenterViewMode
}

export interface DecisionSignalSummaryState {
  totalToday: number
  unreadCount: number
  highPriorityUnreadCount: number
  watchingCount: number
  byType: Record<string, number>
  bySource: Record<string, number>
  topSignals: unknown[]
}

export type ShortTermSubTab =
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

export interface ScanProgressRow {
  sourceId: number
  sourceName: string
  url: string
  status: 'PENDING' | 'SCANNING' | 'SUCCESS' | 'FAILED'
  newCount: number
  error?: string
}

export interface AISessionSummary {
  id: number
  createdAt: string
  provider: string
  model: string
  articleCount: number
  isError: boolean
  hasRound2?: boolean
  hasStructuredResult?: boolean
  structuredStatus?: 'completed' | 'parse_failed' | null
  discussion?: {
    sessionId: number
    status: string
    origin: { type: string; id: string | null; title: string; available: boolean }
    projectTitle: string | null
  } | null
}

export interface AIArticleCandidate {
  id: number
  title: string
  originalUrl: string
  impactRating: string
  publishedAt: number | null
  isExpired: boolean
}

export interface AIPendingAnalysis {
  scanRunId: number | null
  articles: AIArticleCandidate[]
}

export interface AIProgressUsage {
  provider: string
  model: string
  maxTokens?: number | null
  finishReason?: string | null
  inputTokens?: number | null
  outputTokens?: number | null
  totalTokens?: number | null
}

export interface AIProgressState {
  step:
    | 'fetching'
    | 'calling'
    | 'callingRound1'
    | 'parsingStocks'
    | 'recoveringCandidates'
    | 'fetchingPrices'
    | 'callingRound2'
    | 'saving'
    | 'done'
    | 'error'
  current?: number
  total?: number
  usages?: {
    round1?: AIProgressUsage
    candidateRecovery?: AIProgressUsage
    round2?: AIProgressUsage
  }
}

export interface BriefingSlice {
  briefings: Briefing[]
  totalCount: number
  unreadCount: number
  briefingSourceStats: BriefingSourceStat[]
  isLoadingBriefings: boolean
  selectedDate: string | null
  selectedRating: ImpactRating | null
  selectedSourceId: number | null
  publicationTimeScope: PublicationTimeScope
  searchQuery: string
  scanStatus: ScanStatus | null
  isScanning: boolean
  archiveDates: DailyArchiveRow[]
  sources: Source[]
  settings: AppSettingsRow | null
  catchUpMessage: string | null
  selectedBriefingId: number | null
  briefingDeepLinkId: number | null
  currentPage: number
  scanProgressModal: { isOpen: boolean; rows: ScanProgressRow[] }
  loadBriefings: (options?: BriefingListOptions) => Promise<void>
  loadMoreBriefings: () => Promise<void>
  goToPage: (page: number) => Promise<void>
  markRead: (id: number) => Promise<void>
  markAllRead: () => Promise<void>
  setFilter: (
    filter: Partial<
      Pick<
        BriefingSlice,
        'selectedDate' | 'selectedRating' | 'selectedSourceId' | 'publicationTimeScope' | 'searchQuery'
      >
    >,
  ) => void
  loadScanStatus: () => Promise<void>
  triggerManualScan: () => Promise<void>
  loadArchiveDates: () => Promise<void>
  loadSources: () => Promise<void>
  loadSettings: () => Promise<void>
  updateSettings: (data: Partial<Omit<AppSettingsRow, 'id'>>) => Promise<void>
  selectBriefing: (id: number | null) => void
  navigateToBriefing: (id: number) => void
  clearBriefingDeepLink: () => void
  setCatchUpMessage: (msg: string | null) => void
  handleNewBriefings: () => void
  openScanProgressModal: (sources: Source[]) => void
  closeScanProgressModal: () => void
  updateSourceProgress: (row: Omit<ScanProgressRow, 'sourceName' | 'url'> & { sourceName: string; url: string }) => void
}

export interface NavigationSlice {
  activeTab: Tab
  setActiveTab: (tab: Tab) => void
  aiAnalysisSubTab: AIAnalysisSubTab
  pendingIndustryResearchProjectId: string | null
  pendingResearchDiscussionSessionId: number | null
  pendingResearchDiscussionReturnTarget: ResearchDiscussionReturnTarget | null
  researchDiscussionDrafts: Record<number, string>
  setAIAnalysisSubTab: (subTab: AIAnalysisSubTab) => void
  navigateToIndustryResearch: (projectId?: string | null) => void
  clearPendingIndustryResearchProject: () => void
  navigateToResearchDiscussion: (sessionId: number, initialDraft?: string | null) => void
  clearPendingResearchDiscussion: () => void
  setResearchDiscussionDraft: (sessionId: number, draft: string) => void
  clearResearchDiscussionDraft: (sessionId: number) => void
  returnFromResearchDiscussion: (target: ResearchDiscussionReturnTarget) => void
  clearResearchDiscussionReturnTarget: () => void
  pendingStockCode: string | null
  pendingDisplay: { code: string; name: string } | null
  pendingStockContext: StockNavigationContext | null
  firstPortfolioJourney: FirstPortfolioJourneyState | null
  navigateToStock: (code: string, name?: string, context?: StockNavigationContext | null) => void
  clearPendingStockCode: () => void
  clearPendingStockContext: () => void
  startFirstPortfolioJourney: () => void
  advanceFirstPortfolioJourney: (code: string, name?: string | null) => void
  finishFirstPortfolioJourney: () => void
  clearFirstPortfolioJourney: () => void
  theme: 'light' | 'dark'
  toggleTheme: () => void
  initTheme: () => Promise<void>
  shortTermActiveSubTab: ShortTermSubTab
  setShortTermActiveSubTab: (subTab: ShortTermSubTab) => Promise<void>
  initShortTermActiveSubTab: () => Promise<void>
}

export interface DecisionSlice {
  decisionSignalSummary: DecisionSignalSummaryState | null
  decisionUnreadHighPriorityCount: number
  decisionCenterFilters: DecisionCenterFiltersState
  premarketScenarioOpenRequest: number
  decisionCenterRefresh: DecisionCenterRefreshState | null
  loadDecisionSignalSummary: () => Promise<void>
  initDecisionCenterFilters: () => Promise<void>
  setDecisionCenterFilters: (filter: Partial<DecisionCenterFiltersState>) => void
  openPremarketScenario: () => void
  requestDecisionCenterRefresh: (reason: DecisionCenterRefreshState['reason']) => void
}

export interface HeatmapSlice {
  heatmapSnapshot: MarketSnapshot | null
  heatmapLoading: boolean
  heatmapError: string
  heatmapPollingStarted: boolean
  heatmapHistory: HeatmapHistoryEntry[]
  industryMomentum: Record<string, number>
  industryMomentumMeta: IndustryMomentumMeta | null
  heatmapMomentumRecoveryLoading: boolean
  heatmapMomentumRecoveryError: string
  heatmapSnapshotByProvider: Record<HeatmapProvider, MarketSnapshot | null>
  heatmapHistoryByProvider: Record<HeatmapProvider, HeatmapHistoryEntry[]>
  activeHeatmapProvider: HeatmapProvider
  fetchHeatmapSnapshot: () => Promise<void>
  recoverHeatmapMomentum: (forceRefresh?: boolean) => Promise<void>
  initHeatmapPolling: () => void
  setHeatmapProvider: (provider: HeatmapProvider) => Promise<void>
}

export interface AISlice {
  aiSessions: AISessionSummary[]
  aiPendingAnalysis: AIPendingAnalysis | null
  isAnalyzing: boolean
  aiHasApiKey: boolean
  aiProgress: AIProgressState | null
  loadAISessions: () => Promise<void>
  loadAIConfig: () => Promise<void>
  setAIPendingAnalysis: (data: AIPendingAnalysis | null) => void
  setAiProgress: (progress: AIProgressState | null) => void
  runAIAnalysis: (data: AIPendingAnalysis) => Promise<void>
}

export type AppState = BriefingSlice & NavigationSlice & DecisionSlice & HeatmapSlice & AISlice
