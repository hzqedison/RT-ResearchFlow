import type { StateCreator } from 'zustand'
import type { AISlice, AppState } from '../types'

export const createAISlice: StateCreator<AppState, [], [], AISlice> = (set, get) => ({
  aiSessions: [],
  aiPendingAnalysis: null,
  isAnalyzing: false,
  aiHasApiKey: false,
  aiProgress: null,

  loadAISessions: async () => {
    const result = await window.api.ai.listSessions()
    set({ aiSessions: result.items })
  },

  loadAIConfig: async () => {
    const config = await window.api.ai.getConfig()
    set({ aiHasApiKey: !!config.hasApiKey })
  },

  setAIPendingAnalysis: (data) => {
    set({ aiPendingAnalysis: data })
  },

  setAiProgress: (progress) => {
    set({ aiProgress: progress })
  },

  runAIAnalysis: async (data) => {
    set({ isAnalyzing: true, aiPendingAnalysis: null })
    try {
      await window.api.ai.analyze({ briefingIds: data.articles.map((a) => a.id), scanRunId: data.scanRunId })
      await get().loadAISessions()
    } finally {
      set({ isAnalyzing: false })
    }
  },
})
