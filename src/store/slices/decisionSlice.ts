import type { StateCreator } from 'zustand'
import type {
  AppState,
  DecisionCenterFiltersState,
  DecisionCenterViewMode,
  DecisionSlice,
} from '../types'

const DECISION_CENTER_FILTERS_STORAGE_KEY = 'decisionCenterFilters'
const DEFAULT_DECISION_CENTER_FILTERS: DecisionCenterFiltersState = {
  status: 'active',
  type: 'all',
  source: 'all',
  portfolioOnly: true,
  minPriority: 1,
  viewMode: 'portfolio',
}

export function clampDecisionPriority(value: unknown): number {
  const priority = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(priority)) return DEFAULT_DECISION_CENTER_FILTERS.minPriority
  return Math.max(1, Math.min(5, Math.round(priority)))
}

export function normalizeDecisionCenterViewMode(value: unknown): DecisionCenterViewMode {
  return value === 'market' ? 'market' : 'portfolio'
}

export function normalizeDecisionCenterFilters(value: unknown): DecisionCenterFiltersState {
  const parsed =
    value && typeof value === 'object'
      ? (value as Partial<DecisionCenterFiltersState> & { viewMode?: unknown })
      : {}
  const viewMode = Object.prototype.hasOwnProperty.call(parsed, 'viewMode')
    ? normalizeDecisionCenterViewMode(parsed.viewMode)
    : 'portfolio'
  return {
    status: typeof parsed.status === 'string' ? parsed.status : DEFAULT_DECISION_CENTER_FILTERS.status,
    type: typeof parsed.type === 'string' ? parsed.type : DEFAULT_DECISION_CENTER_FILTERS.type,
    source: typeof parsed.source === 'string' ? parsed.source : DEFAULT_DECISION_CENTER_FILTERS.source,
    portfolioOnly: viewMode === 'portfolio' ? true : parsed.portfolioOnly === true,
    minPriority: clampDecisionPriority(parsed.minPriority),
    viewMode,
  }
}

export function readDecisionCenterFiltersFromLocalStorage(): DecisionCenterFiltersState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(DECISION_CENTER_FILTERS_STORAGE_KEY)
    return raw ? normalizeDecisionCenterFilters(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function readDecisionCenterFilters(): DecisionCenterFiltersState {
  return readDecisionCenterFiltersFromLocalStorage() ?? { ...DEFAULT_DECISION_CENTER_FILTERS }
}

export function saveDecisionCenterFilters(filters: DecisionCenterFiltersState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DECISION_CENTER_FILTERS_STORAGE_KEY, JSON.stringify(filters))
  } catch {
    // localStorage 不可用时仅保留当前会话状态。
  }
}

export function persistDecisionCenterFilters(filters: DecisionCenterFiltersState): void {
  if (typeof window === 'undefined') return
  const settingsApi = window.api?.settings
  if (!settingsApi || typeof settingsApi.setDecisionCenterFilters !== 'function') return
  void settingsApi.setDecisionCenterFilters(filters).catch((error) => {
    console.error('[DecisionCenter] 持久化筛选偏好失败', error)
  })
}

export const createDecisionSlice: StateCreator<AppState, [], [], DecisionSlice> = (set, get) => ({
  decisionSignalSummary: null,
  decisionUnreadHighPriorityCount: 0,
  decisionCenterFilters: readDecisionCenterFilters(),
  premarketScenarioOpenRequest: 0,
  decisionCenterRefresh: null,

  loadDecisionSignalSummary: async () => {
    try {
      const res = await window.api.decision.getSignalSummary()
      if (res.ok && res.data) {
        set({
          decisionSignalSummary: res.data,
          decisionUnreadHighPriorityCount: res.data.highPriorityUnreadCount,
        })
      }
    } catch {
      // 摘要加载失败不影响主导航
    }
  },

  initDecisionCenterFilters: async () => {
    const settingsApi = window.api?.settings
    if (!settingsApi || typeof settingsApi.getDecisionCenterFilters !== 'function') return
    const initial = get().decisionCenterFilters
    try {
      const persisted = await settingsApi.getDecisionCenterFilters()
      if (get().decisionCenterFilters !== initial) {
        persistDecisionCenterFilters(get().decisionCenterFilters)
        return
      }
      const next = persisted
        ? normalizeDecisionCenterFilters(persisted)
        : (readDecisionCenterFiltersFromLocalStorage() ?? initial)
      if (!persisted) await settingsApi.setDecisionCenterFilters(next)
      saveDecisionCenterFilters(next)
      set({ decisionCenterFilters: next })
    } catch (error) {
      console.error('[DecisionCenter] 读取持久筛选偏好失败', error)
    }
  },

  setDecisionCenterFilters: (filter) => {
    const current = get().decisionCenterFilters
    const nextViewMode =
      filter.viewMode == null ? current.viewMode : normalizeDecisionCenterViewMode(filter.viewMode)
    const next: DecisionCenterFiltersState = {
      ...current,
      ...filter,
      viewMode: nextViewMode,
      minPriority: filter.minPriority == null ? current.minPriority : clampDecisionPriority(filter.minPriority),
      portfolioOnly:
        nextViewMode === 'portfolio'
          ? true
          : filter.portfolioOnly == null
            ? filter.viewMode != null
              ? false
              : current.portfolioOnly
            : filter.portfolioOnly === true,
    }
    set({ decisionCenterFilters: next })
    saveDecisionCenterFilters(next)
    persistDecisionCenterFilters(next)
  },

  openPremarketScenario: () =>
    set({
      activeTab: 'decision-center',
      premarketScenarioOpenRequest: Date.now(),
    }),

  requestDecisionCenterRefresh: (reason) => set({ decisionCenterRefresh: { version: Date.now(), reason } }),
})
