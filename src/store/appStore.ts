import { create } from 'zustand'
import { createAISlice } from './slices/aiSlice'
import { createBriefingSlice } from './slices/briefingSlice'
import { createDecisionSlice } from './slices/decisionSlice'
import { createHeatmapSlice } from './slices/heatmapSlice'
import { createNavigationSlice } from './slices/navigationSlice'
import type { AppState } from './types'

export type {
  AIAnalysisSubTab,
  AIArticleCandidate,
  AIPendingAnalysis,
  AIProgressState,
  AIProgressUsage,
  AISessionSummary,
  AppState,
  DecisionCenterFiltersState,
  DecisionCenterRefreshState,
  DecisionCenterViewMode,
  DecisionSignalSummaryState,
  FirstPortfolioJourneyState,
  HeatmapProvider,
  MarketSnapshot,
  ResearchDiscussionReturnTarget,
  ScanProgressRow,
  ShortTermSubTab,
  StockNavigationContext,
  Tab,
} from './types'

export const useAppStore = create<AppState>()((...args) => ({
  ...createBriefingSlice(...args),
  ...createNavigationSlice(...args),
  ...createDecisionSlice(...args),
  ...createHeatmapSlice(...args),
  ...createAISlice(...args),
}))
