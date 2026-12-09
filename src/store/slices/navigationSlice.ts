import type { StateCreator } from 'zustand'
import type { AppState, DecisionCenterFiltersState, NavigationSlice } from '../types'
import { persistDecisionCenterFilters, saveDecisionCenterFilters } from './decisionSlice'

export const createNavigationSlice: StateCreator<AppState, [], [], NavigationSlice> = (set, get) => ({
  activeTab: 'decision-center',
  aiAnalysisSubTab: 'records',
  pendingIndustryResearchProjectId: null,
  pendingResearchDiscussionSessionId: null,
  pendingResearchDiscussionReturnTarget: null,
  researchDiscussionDrafts: {},
  pendingStockCode: null,
  pendingDisplay: null,
  pendingStockContext: null,
  firstPortfolioJourney: null,
  theme: 'light',
  shortTermActiveSubTab: 'morningAuction',

  setActiveTab: (tab) => set({ activeTab: tab }),
  setAIAnalysisSubTab: (subTab) => set({ aiAnalysisSubTab: subTab }),

  navigateToIndustryResearch: (projectId) =>
    set({
      activeTab: 'ai-analysis',
      aiAnalysisSubTab: 'industryResearch',
      pendingIndustryResearchProjectId: projectId ?? null,
      pendingResearchDiscussionSessionId: null,
    }),

  clearPendingIndustryResearchProject: () => set({ pendingIndustryResearchProjectId: null }),

  navigateToResearchDiscussion: (sessionId, initialDraft) =>
    set((state) => ({
      activeTab: 'ai-analysis',
      aiAnalysisSubTab: 'records',
      pendingResearchDiscussionSessionId: sessionId,
      pendingIndustryResearchProjectId: null,
      researchDiscussionDrafts:
        initialDraft?.trim() && !state.researchDiscussionDrafts[sessionId]
          ? { ...state.researchDiscussionDrafts, [sessionId]: initialDraft }
          : state.researchDiscussionDrafts,
    })),

  clearPendingResearchDiscussion: () => set({ pendingResearchDiscussionSessionId: null }),

  setResearchDiscussionDraft: (sessionId, draft) =>
    set((state) => ({
      researchDiscussionDrafts: { ...state.researchDiscussionDrafts, [sessionId]: draft },
    })),

  clearResearchDiscussionDraft: (sessionId) =>
    set((state) => {
      const next = { ...state.researchDiscussionDrafts }
      delete next[sessionId]
      return { researchDiscussionDrafts: next }
    }),

  returnFromResearchDiscussion: (target) => {
    if (
      target.tab === 'ai-analysis' &&
      target.subTab === 'records' &&
      target.stateKey === 'research-discussion' &&
      target.entityId &&
      /^\d+$/.test(target.entityId)
    ) {
      set({
        activeTab: 'ai-analysis',
        aiAnalysisSubTab: 'records',
        pendingResearchDiscussionSessionId: Number(target.entityId),
        pendingIndustryResearchProjectId: null,
        pendingResearchDiscussionReturnTarget: target,
      })
      return
    }
    if (target.tab === 'ai-analysis' && target.subTab === 'deepResearch') {
      set({
        activeTab: 'ai-analysis',
        aiAnalysisSubTab: 'deepResearch',
        pendingIndustryResearchProjectId: null,
        pendingResearchDiscussionSessionId: null,
        pendingResearchDiscussionReturnTarget: target,
      })
      return
    }
    if (target.tab === 'ai-analysis' && target.subTab === 'industryResearch') {
      set({
        activeTab: 'ai-analysis',
        aiAnalysisSubTab: 'industryResearch',
        pendingIndustryResearchProjectId: target.entityId ?? null,
        pendingResearchDiscussionSessionId: null,
        pendingResearchDiscussionReturnTarget: target,
      })
      return
    }
    if (target.tab === 'feed' && target.entityId && /^\d+$/.test(target.entityId)) {
      set({
        activeTab: 'feed',
        selectedBriefingId: Number(target.entityId),
        pendingResearchDiscussionSessionId: null,
        pendingResearchDiscussionReturnTarget: target,
      })
      return
    }
    set({
      activeTab: target.tab,
      pendingResearchDiscussionSessionId: null,
      pendingResearchDiscussionReturnTarget: target,
    })
  },

  clearResearchDiscussionReturnTarget: () => set({ pendingResearchDiscussionReturnTarget: null }),

  navigateToStock: (code, name, context) => {
    const normalized = code.includes('.') ? code.split('.')[0] : code
    set({
      activeTab: 'stock-chart',
      pendingStockCode: normalized,
      pendingDisplay: name ? { code: normalized, name } : null,
      pendingStockContext: context ? { ...context, code: normalized, name: name ?? context.name ?? null } : null,
    })
  },

  clearPendingStockCode: () => set({ pendingStockCode: null }),
  clearPendingStockContext: () => set({ pendingStockContext: null }),

  startFirstPortfolioJourney: () =>
    set({
      activeTab: 'stock-chart',
      firstPortfolioJourney: {
        step: 'select-stock',
        stockCode: null,
        stockName: null,
      },
    }),

  advanceFirstPortfolioJourney: (code, name) => {
    const journey = get().firstPortfolioJourney
    if (!journey) return
    const normalized = code.includes('.') ? code.split('.')[0] : code
    set({
      firstPortfolioJourney: {
        step: 'complete-holding',
        stockCode: normalized,
        stockName: name ?? null,
      },
    })
  },

  finishFirstPortfolioJourney: () => {
    const current = get().decisionCenterFilters
    const filters: DecisionCenterFiltersState = {
      ...current,
      status: 'active',
      portfolioOnly: true,
      viewMode: 'portfolio',
    }
    saveDecisionCenterFilters(filters)
    persistDecisionCenterFilters(filters)
    set({
      activeTab: 'decision-center',
      decisionCenterFilters: filters,
      decisionCenterRefresh: { version: Date.now(), reason: 'portfolio-updated' },
      firstPortfolioJourney: null,
      pendingStockCode: null,
      pendingDisplay: null,
      pendingStockContext: null,
    })
  },

  clearFirstPortfolioJourney: () => set({ firstPortfolioJourney: null }),

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light'
    set({ theme: next })
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('theme', next)
    window.api.settings.setTheme(next)
  },

  initTheme: async () => {
    try {
      const theme = (await window.api.settings.getTheme()) as 'light' | 'dark'
      const valid = theme === 'dark' ? 'dark' : 'light'
      set({ theme: valid })
      document.documentElement.classList.toggle('dark', valid === 'dark')
      localStorage.setItem('theme', valid)
    } catch {
      // fallback to light
    }
  },

  setShortTermActiveSubTab: async (subTab) => {
    set({ shortTermActiveSubTab: subTab })
    try {
      await window.api.shortTerm.setActiveSubTab(subTab)
    } catch {
      // persist failure non-fatal
    }
  },

  initShortTermActiveSubTab: async () => {
    try {
      const res = await window.api.shortTerm.getActiveSubTab()
      if (res.ok) set({ shortTermActiveSubTab: res.subTab })
    } catch {
      // keep default
    }
  },
})
