import type { StateCreator } from 'zustand'
import { buildHeatmapFailureMessage } from '../../utils/heatmapFailure'
import {
  computeIndustryMomentum,
  createPersistedIndustryMomentum,
  getBeijingDate,
  hasMeaningfulIndustryMomentum,
  parsePersistedIndustryMomentum,
  type HeatmapHistoryEntry,
  type IndustryMomentumMeta,
} from '../../utils/heatmapMomentum'
import { isInTradingHours } from '../../utils/tradingHours'
import type { AppState, HeatmapProvider, HeatmapSlice, MarketSnapshot } from '../types'

// 30分钟配置需要至少31个一分钟样本，额外余量用于轮询抖动。
const HEATMAP_HISTORY_MAX = 40
const HEATMAP_LIVE_FRESHNESS_MS = 90_000
let heatmapMomentumRecoveryPendingCount = 0

function getTodayBjDate(): string {
  return getBeijingDate(Date.now())
}

function getProviderCacheKey(provider: HeatmapProvider, date: string): string {
  return `heatmapCache_${provider}_${date}`
}

function getMomentumCacheKey(provider: HeatmapProvider): string {
  return `heatmapMomentumLatest_${provider}`
}

function readPersistedMomentum(
  provider: HeatmapProvider,
  now = Date.now(),
): { momentum: Record<string, number>; meta: IndustryMomentumMeta } | null {
  try {
    const key = getMomentumCacheKey(provider)
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { version?: unknown }
    const record = parsePersistedIndustryMomentum(parsed, now)
    if (!record) {
      localStorage.removeItem(key)
      return null
    }
    return {
      momentum: record.momentum,
      meta: {
        mode: 'last-session',
        origin: record.origin,
        sourceProvider: parsed.version === 1 ? provider : record.sourceProvider,
        scope: record.scope,
        boundary: record.boundary,
        capturedAt: record.capturedAt,
        tradeDate: record.tradeDate,
        windowMinutes: record.windowMinutes,
        ...(record.coverage ? { coverage: record.coverage } : {}),
      },
    }
  } catch {
    return null
  }
}

function persistMomentum(
  provider: HeatmapProvider,
  momentum: Record<string, number>,
  capturedAt: number,
  windowMinutes: number,
): void {
  try {
    const record = createPersistedIndustryMomentum(momentum, capturedAt, windowMinutes, {
      origin: 'live-capture',
      sourceProvider: provider,
      scope: 'provider-snapshot',
      boundary: 'live',
    })
    localStorage.setItem(getMomentumCacheKey(provider), JSON.stringify(record))
  } catch {
    // localStorage 不可用时仅保留当前会话状态。
  }
}

function persistRecoveredMomentum(
  provider: HeatmapProvider,
  recovered: {
    sourceProvider: 'eastmoney'
    boundary: 'lunch-close' | 'market-close'
    capturedAt: number
    windowMinutes: number
    momentum: Record<string, number>
    coverage: IndustryMomentumMeta['coverage']
  },
): void {
  try {
    const existing = readPersistedMomentum(provider)
    if (
      existing &&
      existing.meta.windowMinutes === recovered.windowMinutes &&
      existing.meta.capturedAt >= recovered.capturedAt
    ) {
      return
    }
    const record = createPersistedIndustryMomentum(
      recovered.momentum,
      recovered.capturedAt,
      recovered.windowMinutes,
      {
        origin: 'historical-recovery',
        sourceProvider: recovered.sourceProvider,
        scope: recovered.coverage?.l2.total ? 'shenwan-l1-l2' : 'shenwan-l1',
        boundary: recovered.boundary,
        coverage: recovered.coverage,
      },
    )
    localStorage.setItem(getMomentumCacheKey(provider), JSON.stringify(record))
  } catch {
    // localStorage 不可用时由调用方保留当前会话状态。
  }
}

export const createHeatmapSlice: StateCreator<AppState, [], [], HeatmapSlice> = (set, get) => ({
  heatmapSnapshot: null,
  heatmapLoading: false,
  heatmapError: '',
  heatmapPollingStarted: false,
  heatmapHistory: [],
  industryMomentum: {},
  industryMomentumMeta: null,
  heatmapMomentumRecoveryLoading: false,
  heatmapMomentumRecoveryError: '',
  heatmapSnapshotByProvider: { sina: null, eastmoney: null, tushare: null },
  heatmapHistoryByProvider: { sina: [], eastmoney: [], tushare: [] },
  activeHeatmapProvider: 'sina',

  fetchHeatmapSnapshot: async () => {
    if (get().heatmapLoading) return
    const targetProvider = get().activeHeatmapProvider
    set({ heatmapLoading: true, heatmapError: '' })
    try {
      const res = await window.api.marketHeatmap.getSnapshot()
      if (res.ok) {
        const now = Date.now()
        const snapshot = res.data as MarketSnapshot
        const prevHistory = get().heatmapHistoryByProvider[targetProvider] ?? []
        const newHistory: HeatmapHistoryEntry[] = [...prevHistory, { snapshot, fetchedAt: now }].slice(
          -HEATMAP_HISTORY_MAX,
        )

        const momentumWindowMinutes = get().settings?.momentumWindowMinutes ?? 3
        const computedMomentum = computeIndustryMomentum(newHistory, momentumWindowMinutes)
        let momentum = computedMomentum
        let momentumMeta: IndustryMomentumMeta | null = null
        if (isInTradingHours(now) && hasMeaningfulIndustryMomentum(computedMomentum)) {
          persistMomentum(targetProvider, computedMomentum, now, momentumWindowMinutes)
          momentumMeta = {
            mode: 'live',
            origin: 'live-capture',
            sourceProvider: targetProvider,
            scope: 'provider-snapshot',
            boundary: 'live',
            capturedAt: now,
            tradeDate: getBeijingDate(now),
            windowMinutes: momentumWindowMinutes,
          }
        } else {
          const persisted = readPersistedMomentum(targetProvider, now)
          momentum = persisted?.momentum ?? {}
          momentumMeta = persisted?.meta ?? null
        }

        const nextSnapshotMap = { ...get().heatmapSnapshotByProvider, [targetProvider]: snapshot }
        const nextHistoryMap = { ...get().heatmapHistoryByProvider, [targetProvider]: newHistory }

        if (get().activeHeatmapProvider === targetProvider) {
          set({
            heatmapSnapshotByProvider: nextSnapshotMap,
            heatmapHistoryByProvider: nextHistoryMap,
            heatmapSnapshot: snapshot,
            heatmapHistory: newHistory,
            industryMomentum: momentum,
            industryMomentumMeta: momentumMeta,
          })
        } else {
          set({
            heatmapSnapshotByProvider: nextSnapshotMap,
            heatmapHistoryByProvider: nextHistoryMap,
          })
        }

        try {
          const today = getTodayBjDate()
          const todayKey = getProviderCacheKey(targetProvider, today)
          localStorage.setItem(todayKey, JSON.stringify(snapshot))
          for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i)
            if (!k || !k.startsWith('heatmapCache_')) continue
            if (k === getProviderCacheKey('sina', today)) continue
            if (k === getProviderCacheKey('eastmoney', today)) continue
            if (k === getProviderCacheKey('tushare', today)) continue
            localStorage.removeItem(k)
          }
        } catch {
          // 写入失败静默忽略
        }
      } else {
        const hasSnapshot = get().heatmapSnapshotByProvider[targetProvider] !== null
        const message = buildHeatmapFailureMessage(targetProvider, res, hasSnapshot)
        if (get().activeHeatmapProvider === targetProvider) {
          set({ heatmapError: message })
        }
      }
    } catch {
      if (get().activeHeatmapProvider === targetProvider) {
        const hasSnapshot = get().heatmapSnapshotByProvider[targetProvider] !== null
        set({
          heatmapError: buildHeatmapFailureMessage(targetProvider, { code: 'UPSTREAM_ERROR' }, hasSnapshot),
        })
      }
    } finally {
      set({ heatmapLoading: false })
    }
  },

  recoverHeatmapMomentum: async (forceRefresh = false) => {
    let targetProvider = get().activeHeatmapProvider
    if (!get().heatmapPollingStarted) {
      try {
        targetProvider = await window.api.settings.getMarketHeatmapProvider()
      } catch {
        // 设置读取失败时使用当前内存中的 provider。
      }
    }
    const windowMinutes = get().settings?.momentumWindowMinutes ?? 3
    const existing = readPersistedMomentum(targetProvider)
    heatmapMomentumRecoveryPendingCount += 1
    set({ heatmapMomentumRecoveryLoading: true, heatmapMomentumRecoveryError: '' })
    try {
      const response = await window.api.marketHeatmap.recoverMomentum({
        windowMinutes,
        includeL2: targetProvider !== 'sina',
        forceRefresh,
        ...(existing?.meta.origin === 'historical-recovery' && existing.meta.boundary !== 'live'
          ? {
              existingRecord: {
                tradeDate: existing.meta.tradeDate,
                boundary: existing.meta.boundary,
                windowMinutes: existing.meta.windowMinutes,
              },
            }
          : {}),
      })
      if (!response.ok) {
        if (get().activeHeatmapProvider === targetProvider || !get().heatmapPollingStarted) {
          set({ heatmapMomentumRecoveryError: response.message })
        }
        return
      }
      if (!response.data) {
        const stillActive = get().activeHeatmapProvider === targetProvider || !get().heatmapPollingStarted
        if (stillActive && existing) {
          set({
            activeHeatmapProvider: targetProvider,
            industryMomentum: existing.momentum,
            industryMomentumMeta: existing.meta,
          })
        }
        return
      }

      persistRecoveredMomentum(targetProvider, response.data)
      const persisted = readPersistedMomentum(targetProvider)
      const stillActive = get().activeHeatmapProvider === targetProvider || !get().heatmapPollingStarted
      if (stillActive && persisted) {
        set({
          activeHeatmapProvider: targetProvider,
          industryMomentum: persisted.momentum,
          industryMomentumMeta: persisted.meta,
        })
      }
    } catch {
      if (get().activeHeatmapProvider === targetProvider || !get().heatmapPollingStarted) {
        set({ heatmapMomentumRecoveryError: '历史分钟数据暂不可用，请稍后重试' })
      }
    } finally {
      heatmapMomentumRecoveryPendingCount = Math.max(0, heatmapMomentumRecoveryPendingCount - 1)
      set({ heatmapMomentumRecoveryLoading: heatmapMomentumRecoveryPendingCount > 0 })
    }
  },

  initHeatmapPolling: () => {
    if (get().heatmapPollingStarted) return

    void (async () => {
      let provider: HeatmapProvider = 'sina'
      try {
        provider = await window.api.settings.getMarketHeatmapProvider()
      } catch {
        // 失败保持默认 sina
      }

      const today = getTodayBjDate()
      const snapMap: Record<HeatmapProvider, MarketSnapshot | null> = {
        sina: null,
        eastmoney: null,
        tushare: null,
      }
      for (const p of ['sina', 'eastmoney', 'tushare'] as const) {
        try {
          const cached = localStorage.getItem(getProviderCacheKey(p, today))
          if (cached) {
            const parsed = JSON.parse(cached)
            if (parsed && Array.isArray(parsed.industries)) {
              snapMap[p] = parsed as MarketSnapshot
            }
          }
        } catch {
          // 单个失败不影响另一个
        }
      }

      const activeSnapshot = snapMap[provider]
      const persistedMomentum = readPersistedMomentum(provider)
      set({
        activeHeatmapProvider: provider,
        heatmapSnapshotByProvider: snapMap,
        heatmapSnapshot: activeSnapshot,
        industryMomentum: persistedMomentum?.momentum ?? {},
        industryMomentumMeta: persistedMomentum?.meta ?? null,
        heatmapPollingStarted: true,
      })

      await get().recoverHeatmapMomentum()
      await get().fetchHeatmapSnapshot()
    })()
  },

  setHeatmapProvider: async (provider) => {
    if (get().activeHeatmapProvider === provider) return

    try {
      await window.api.settings.setMarketHeatmapProvider(provider)
    } catch {
      // 持久化失败不阻塞 UI 切换
    }

    const cachedSnapshot = get().heatmapSnapshotByProvider[provider]
    const cachedHistory = get().heatmapHistoryByProvider[provider] ?? []

    const now = Date.now()
    const momentumWindowMinutes = get().settings?.momentumWindowMinutes ?? 3
    const lastEntry = cachedHistory[cachedHistory.length - 1]
    const computedMomentum = cachedSnapshot ? computeIndustryMomentum(cachedHistory, momentumWindowMinutes) : {}
    const canReuseLive = Boolean(
      lastEntry &&
        isInTradingHours(now) &&
        isInTradingHours(lastEntry.fetchedAt) &&
        now - lastEntry.fetchedAt <= HEATMAP_LIVE_FRESHNESS_MS &&
        hasMeaningfulIndustryMomentum(computedMomentum),
    )
    let momentum = computedMomentum
    let momentumMeta: IndustryMomentumMeta | null = null
    if (canReuseLive && lastEntry) {
      persistMomentum(provider, computedMomentum, lastEntry.fetchedAt, momentumWindowMinutes)
      momentumMeta = {
        mode: 'live',
        origin: 'live-capture',
        sourceProvider: provider,
        scope: 'provider-snapshot',
        boundary: 'live',
        capturedAt: lastEntry.fetchedAt,
        tradeDate: getBeijingDate(lastEntry.fetchedAt),
        windowMinutes: momentumWindowMinutes,
      }
    } else {
      const persisted = readPersistedMomentum(provider, now)
      momentum = persisted?.momentum ?? {}
      momentumMeta = persisted?.meta ?? null
    }

    set({
      activeHeatmapProvider: provider,
      heatmapSnapshot: cachedSnapshot,
      heatmapHistory: cachedHistory,
      industryMomentum: momentum,
      industryMomentumMeta: momentumMeta,
      heatmapError: '',
    })

    await get().recoverHeatmapMomentum()
    void get().fetchHeatmapSnapshot()
  },
})
