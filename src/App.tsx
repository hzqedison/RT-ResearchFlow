import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useAppStore } from './store/appStore'
import type { AIPendingAnalysis, Tab } from './store/appStore'
import { isInTradingHours } from './utils/tradingHours'
import { getBeijingMinuteKey, isInClosingMomentumCaptureWindow } from './utils/heatmapMomentum'
import { type MarketOverviewSubTab } from './components/MarketOverview/marketOverviewNavigation'
import { type TrendWatcherSubTab } from './components/TrendWatcher/trendWatcherNavigation'
import type { ConfigDrawerTab } from './components/ConfigDrawer/ConfigDrawer'
import { AppTitleBar } from './components/AppWindow/AppTitleBar'
import {
  NAVIGATION_EXPANDED_STORAGE_KEY,
  NavigationRail,
  readNavigationExpanded,
} from './components/AppWindow/NavigationRail'
import { IndustryResearchTaskBanner } from './components/AppWindow/IndustryResearchTaskBanner'
import { formatBjTime, type MessageCenterItem } from './components/MessageCenter/messageCenterModel'
import { AppConfirmDialog } from './components/shared/AppConfirmDialog'
import { AppToast, type AppToastTone } from './components/shared/AppToast'
import { subscribeAppToast } from './components/shared/appToastBus'
import { DecisionSignalToast } from './components/DecisionSignalToast/DecisionSignalToast'
import {
  buildDecisionSignalToastBatch,
  parseDecisionSignalBriefingId,
  shouldShowDecisionSignalToast,
  type DecisionSignalToastBatch,
  type DecisionSignalToastSignal,
} from './components/DecisionSignalToast/decisionSignalToastModel'
import { useDecisionSignalToastPreview } from '@renderer/components/DecisionSignalToast/useDecisionSignalToastPreview'
import { useInitializationFlow } from './hooks/useInitializationFlow'

const FeedWorkbench = lazy(() =>
  import('./components/BriefingFeed/FeedWorkbench').then((module) => ({ default: module.FeedWorkbench })),
)
const ConfigDrawer = lazy(() =>
  import('./components/ConfigDrawer/ConfigDrawer').then((module) => ({ default: module.ConfigDrawer })),
)
const MessageCenterDrawer = lazy(() =>
  import('./components/MessageCenter/MessageCenterDrawer').then((module) => ({
    default: module.MessageCenterDrawer,
  })),
)
const ColdStartGuide = lazy(() =>
  import('./components/Onboarding/ColdStartGuide').then((module) => ({ default: module.ColdStartGuide })),
)
const ScanProgressModal = lazy(() =>
  import('./components/ScanProgressModal/ScanProgressModal').then((module) => ({
    default: module.ScanProgressModal,
  })),
)
const AIAnalysisConfirmDialog = lazy(() =>
  import('./components/AIAnalysisConfirmDialog/AIAnalysisConfirmDialog').then((module) => ({
    default: module.AIAnalysisConfirmDialog,
  })),
)
const AIAnalysisProgressPanel = lazy(() =>
  import('./components/AIAnalysisProgressPanel/AIAnalysisProgressPanel').then((module) => ({
    default: module.AIAnalysisProgressPanel,
  })),
)

const AIAnalysis = lazy(() =>
  import('./components/AIAnalysis/AIAnalysis').then((module) => ({ default: module.AIAnalysis })),
)
const DeepResearchWorkbench = lazy(() =>
  import('./components/AIAnalysis/DeepResearchWorkbench').then((module) => ({
    default: module.DeepResearchWorkbench,
  })),
)
const IndustryResearch = lazy(() =>
  import('./components/IndustryResearch/IndustryResearch').then((module) => ({
    default: module.IndustryResearch,
  })),
)
const StockChart = lazy(() =>
  import('./components/StockChart/StockChart').then((module) => ({ default: module.StockChart })),
)
const MarketHeatmap = lazy(() =>
  import('./components/MarketHeatmap/MarketHeatmap').then((module) => ({ default: module.MarketHeatmap })),
)
const MarketOverview = lazy(() =>
  import('./components/MarketOverview/MarketOverview').then((module) => ({ default: module.MarketOverview })),
)
const ShortTermStrategy = lazy(() =>
  import('./components/ShortTermStrategy/ShortTermStrategy').then((module) => ({
    default: module.ShortTermStrategy,
  })),
)
const TrendWatcher = lazy(() =>
  import('./components/TrendWatcher/TrendWatcher').then((module) => ({ default: module.TrendWatcher })),
)
const DecisionCenter = lazy(() =>
  import('./components/DecisionCenter/DecisionCenter').then((module) => ({ default: module.DecisionCenter })),
)

const CONFIG_TAB_MAP: Partial<Record<Tab, ConfigDrawerTab>> = {
  sources: 'sources',
  settings: 'settings',
  'ai-config': 'ai-config',
  datasource: 'datasource',
}

function readMarketOverviewSubTab(): MarketOverviewSubTab {
  const saved = localStorage.getItem('marketOverviewSubTab')
  return saved === 'heatmap' || saved === 'sectorFlow' || saved === 'industry' ? saved : 'industry'
}

function WorkbenchFallback() {
  return (
    <div
      className="flex min-h-0 flex-1 items-center justify-center bg-[var(--g-bg-canvas)]"
      role="status"
      aria-live="polite"
      aria-label="正在加载工作台"
    >
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <span
          className="h-7 w-7 animate-spin rounded-full border-[2.5px] border-[var(--g-border)] border-t-[var(--g-primary)] motion-reduce:[animation-duration:1.8s]"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-[var(--g-text-secondary)]">正在加载工作台...</span>
      </div>
    </div>
  )
}

export default function App() {
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false)
  const [configDrawerTab, setConfigDrawerTab] = useState<ConfigDrawerTab>('settings')
  const [messageCenterOpen, setMessageCenterOpen] = useState(false)
  const [navigationExpanded, setNavigationExpanded] = useState(() => readNavigationExpanded())
  const [marketOverviewSubTab, setMarketOverviewSubTab] = useState<MarketOverviewSubTab>(() =>
    readMarketOverviewSubTab(),
  )
  const [trendWatcherSubTab, setTrendWatcherSubTab] = useState<TrendWatcherSubTab>('portfolio')
  const [startupBacktestSync, setStartupBacktestSync] = useState<{ stockCodes: string[] } | null>(null)
  const [startupBacktestSyncing, setStartupBacktestSyncing] = useState(false)
  const [startupBacktestError, setStartupBacktestError] = useState<string | null>(null)
  const [appToast, setAppToast] = useState<{ message: string; tone: AppToastTone } | null>(null)
  const [decisionSignalToast, setDecisionSignalToast] = useState<DecisionSignalToastBatch | null>(null)
  const [decisionSignalToastKey, setDecisionSignalToastKey] = useState(0)
  const decisionSignalBufferRef = useRef<DecisionSignalToastSignal[]>([])
  const decisionSignalAggregationTimerRef = useRef<number | null>(null)
  const heatmapCloseCaptureMinuteRef = useRef<string | null>(null)

  const showDecisionSignalToastPreview = useCallback((signal: DecisionSignalToastSignal) => {
    const notice = buildDecisionSignalToastBatch([signal])
    if (!notice) return
    setDecisionSignalToastKey((current) => current + 1)
    setDecisionSignalToast(notice)
  }, [])
  const priorityNewsPreview = useDecisionSignalToastPreview(showDecisionSignalToastPreview)

  const {
    catchUpMessage,
    unreadCount,
    scanStatus,
    isScanning,
    scanProgressOpen,
    settings,
    loadBriefings,
    loadArchiveDates,
    loadSources,
    loadSettings,
    loadScanStatus,
    loadAIConfig,
    setCatchUpMessage,
    handleNewBriefings,
    updateSourceProgress,
    aiPendingAnalysis,
    setAIPendingAnalysis,
    aiProgress,
    setAiProgress,
    activeTab,
    setActiveTab,
    theme,
    toggleTheme,
    initTheme,
    initShortTermActiveSubTab,
    initDecisionCenterFilters,
    loadDecisionSignalSummary,
    decisionUnreadHighPriorityCount,
    heatmapPollingStarted,
    initHeatmapPolling,
    fetchHeatmapSnapshot,
    recoverHeatmapMomentum,
    shortTermActiveSubTab,
    setShortTermActiveSubTab,
    aiAnalysisSubTab,
    setAIAnalysisSubTab,
    clearPendingResearchDiscussion,
    navigateToIndustryResearch,
    navigateToBriefing,
    openPremarketScenario,
  } = useAppStore(
    useShallow((s) => ({
      catchUpMessage: s.catchUpMessage,
      unreadCount: s.unreadCount,
      scanStatus: s.scanStatus,
      isScanning: s.isScanning,
      scanProgressOpen: s.scanProgressModal.isOpen,
      settings: s.settings,
      loadBriefings: s.loadBriefings,
      loadArchiveDates: s.loadArchiveDates,
      loadSources: s.loadSources,
      loadSettings: s.loadSettings,
      loadScanStatus: s.loadScanStatus,
      loadAIConfig: s.loadAIConfig,
      setCatchUpMessage: s.setCatchUpMessage,
      handleNewBriefings: s.handleNewBriefings,
      updateSourceProgress: s.updateSourceProgress,
      aiPendingAnalysis: s.aiPendingAnalysis,
      setAIPendingAnalysis: s.setAIPendingAnalysis,
      aiProgress: s.aiProgress,
      setAiProgress: s.setAiProgress,
      activeTab: s.activeTab,
      setActiveTab: s.setActiveTab,
      theme: s.theme,
      toggleTheme: s.toggleTheme,
      initTheme: s.initTheme,
      initShortTermActiveSubTab: s.initShortTermActiveSubTab,
      initDecisionCenterFilters: s.initDecisionCenterFilters,
      loadDecisionSignalSummary: s.loadDecisionSignalSummary,
      decisionUnreadHighPriorityCount: s.decisionUnreadHighPriorityCount,
      heatmapPollingStarted: s.heatmapPollingStarted,
      initHeatmapPolling: s.initHeatmapPolling,
      fetchHeatmapSnapshot: s.fetchHeatmapSnapshot,
      recoverHeatmapMomentum: s.recoverHeatmapMomentum,
      shortTermActiveSubTab: s.shortTermActiveSubTab,
      setShortTermActiveSubTab: s.setShortTermActiveSubTab,
      aiAnalysisSubTab: s.aiAnalysisSubTab,
      setAIAnalysisSubTab: s.setAIAnalysisSubTab,
      clearPendingResearchDiscussion: s.clearPendingResearchDiscussion,
      navigateToIndustryResearch: s.navigateToIndustryResearch,
      navigateToBriefing: s.navigateToBriefing,
      openPremarketScenario: s.openPremarketScenario,
    })),
  )

  const {
    onboardingSnapshot,
    onboardingLoading,
    onboardingOpen,
    initializationFlow,
    initializationModel,
    loadOnboardingHealth,
    openOnboardingGuide: openGuideState,
    closeOnboardingGuide,
    startInitializationFlow,
    retryInitializationTask,
  } = useInitializationFlow({
    onCompleteSummaryRefresh: loadDecisionSignalSummary,
  })

  const openOnboardingGuide = useCallback(() => {
    setConfigDrawerOpen(false)
    openGuideState()
  }, [openGuideState])

  const openConfigDrawerWithTab = useCallback((tab: ConfigDrawerTab) => {
    setConfigDrawerTab(tab)
    setConfigDrawerOpen(true)
  }, [])

  const configuredMomentumWindowMinutes = settings?.momentumWindowMinutes ?? null

  // Bootstrap: load initial data
  useEffect(() => {
    void Promise.all([
      loadBriefings(),
      loadArchiveDates(),
      loadSources(),
      loadSettings(),
      loadScanStatus(),
      loadAIConfig(),
      initTheme(),
      initShortTermActiveSubTab(),
      initDecisionCenterFilters(),
      loadDecisionSignalSummary(),
    ])
    window.api.notifyReady()
    const backtestApi = window.api.backtest as typeof window.api.backtest & {
      getStartupSyncRequirement?: () => Promise<{ required: boolean; stockCodes: string[] }>
    }
    if (typeof backtestApi.getStartupSyncRequirement === 'function') {
      void backtestApi
        .getStartupSyncRequirement()
        .then((result) => {
          if (result.required && result.stockCodes.length > 0) {
            setStartupBacktestSync({ stockCodes: result.stockCodes })
          }
        })
        .catch((error) => {
          console.warn('[Backtest Startup] Failed to inspect intraday requirement:', error)
        })
    }
  }, [])

  useEffect(() => subscribeAppToast(setAppToast), [])

  useEffect(() => {
    if (configuredMomentumWindowMinutes == null) return
    void recoverHeatmapMomentum()
  }, [configuredMomentumWindowMinutes, recoverHeatmapMomentum])

  useEffect(() => window.api.premarket.onOpenScenario(openPremarketScenario), [openPremarketScenario])

  useEffect(() => {
    const configTab = CONFIG_TAB_MAP[activeTab]
    if (!configTab) return
    setConfigDrawerTab(configTab)
    setConfigDrawerOpen(true)
    setActiveTab('decision-center')
  }, [activeTab, setActiveTab])

  // 行业云图可见时每 60s 刷新；离开页面立即停止
  useEffect(() => {
    if (activeTab !== 'industry-heatmap') return
    if (!heatmapPollingStarted) {
      initHeatmapPolling()
      return
    }
    void fetchHeatmapSnapshot()
    const interval = window.setInterval(() => {
      if (isInTradingHours()) void fetchHeatmapSnapshot()
    }, 60_000)
    return () => window.clearInterval(interval)
  }, [activeTab, heatmapPollingStarted, initHeatmapPolling, fetchHeatmapSnapshot])

  // 盘后回看：收盘窗口有界补采
  useEffect(() => {
    if (activeTab === 'industry-heatmap') return
    const capture = () => {
      const now = Date.now()
      const momentumWindowMinutes = settings?.momentumWindowMinutes ?? 3
      if (!isInClosingMomentumCaptureWindow(now, momentumWindowMinutes)) return
      const minuteKey = getBeijingMinuteKey(now)
      if (heatmapCloseCaptureMinuteRef.current === minuteKey) return
      heatmapCloseCaptureMinuteRef.current = minuteKey
      if (!heatmapPollingStarted) {
        initHeatmapPolling()
        return
      }
      void fetchHeatmapSnapshot()
    }
    capture()
    const interval = window.setInterval(capture, 15_000)
    return () => window.clearInterval(interval)
  }, [activeTab, settings?.momentumWindowMinutes, heatmapPollingStarted, initHeatmapPolling, fetchHeatmapSnapshot])

  // Subscribe to push events from main process
  useEffect(() => {
    const offCatchup = window.api.on('catchup:status', (data) => {
      setCatchUpMessage((data as { message: string }).message)
    })
    const offNew = window.api.on('briefings:new', () => {
      handleNewBriefings()
    })
    const offCompleted = window.api.on('scan:completed', () => {
      loadScanStatus()
      handleNewBriefings()
    })
    const offStarted = window.api.on('scan:started', () => {
      loadScanStatus()
    })
    const offProgress = window.api.on('scan:source-progress', (data) => {
      const d = data as {
        sourceId: number
        sourceName: string
        url: string
        status: 'PENDING' | 'SCANNING' | 'SUCCESS' | 'FAILED'
        newCount: number
        error?: string
      }
      updateSourceProgress(d)
    })
    const offAiAvailable = window.api.on('scan:aiAnalysisAvailable', (data) => {
      const d = data as AIPendingAnalysis
      if (settings?.autoAiAnalysisPrompt) setAIPendingAnalysis(d)
    })
    const offAiProgress = window.api.ai.onAnalyzeProgress((data) => {
      setAiProgress(data)
    })
    const offDecisionSignal = window.api.decision.onSignalCreated((signal) => {
      void loadDecisionSignalSummary()
      if (!shouldShowDecisionSignalToast(signal, settings)) return
      decisionSignalBufferRef.current.push(signal)
      if (decisionSignalAggregationTimerRef.current !== null) return
      decisionSignalAggregationTimerRef.current = window.setTimeout(() => {
        const notice = buildDecisionSignalToastBatch(decisionSignalBufferRef.current)
        decisionSignalBufferRef.current = []
        decisionSignalAggregationTimerRef.current = null
        if (!notice) return
        setDecisionSignalToastKey((current) => current + 1)
        setDecisionSignalToast(notice)
      }, 250)
    })

    return () => {
      offCatchup()
      offNew()
      offCompleted()
      offStarted()
      offProgress()
      offAiAvailable()
      offAiProgress()
      offDecisionSignal()
      if (decisionSignalAggregationTimerRef.current !== null) {
        window.clearTimeout(decisionSignalAggregationTimerRef.current)
        decisionSignalAggregationTimerRef.current = null
      }
      decisionSignalBufferRef.current = []
    }
  }, [
    settings?.autoAiAnalysisPrompt,
    settings?.decision_notify_in_app_enabled,
    settings?.decision_notify_min_priority,
  ])

  async function handleStartupBacktestSync() {
    setStartupBacktestSyncing(true)
    setStartupBacktestError(null)
    try {
      const result = await window.api.backtest.syncIntraday()
      setStartupBacktestSync(null)
      setAppToast({
        message: `分时数据同步完成，已缓存 ${result.synced} 条记录，回测 ${result.backtested} 条预测。`,
        tone: 'success',
      })
    } catch (error) {
      setStartupBacktestError(
        error instanceof Error ? error.message : '分时数据同步失败，请检查网络或数据源配置。',
      )
    } finally {
      setStartupBacktestSyncing(false)
    }
  }

  function handleNavigationToggle() {
    setNavigationExpanded((current) => {
      const next = !current
      try {
        localStorage.setItem(NAVIGATION_EXPANDED_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // The preference remains available for the current renderer session.
      }
      return next
    })
  }

  function openDecisionSignalNotice(signal: DecisionSignalToastSignal): void {
    setDecisionSignalToast(null)
    const briefingId = parseDecisionSignalBriefingId(signal)
    if (briefingId !== null) navigateToBriefing(briefingId)
  }

  async function startPriorityNewsPreview(): Promise<void> {
    if (await priorityNewsPreview.start()) setConfigDrawerOpen(false)
  }

  async function showNextPriorityNewsPreview(): Promise<void> {
    if (await priorityNewsPreview.showNext()) setConfigDrawerOpen(false)
  }

  const messages = useMemo<MessageCenterItem[]>(() => {
    const items: MessageCenterItem[] = []
    if (catchUpMessage) {
      items.push({
        id: 'catch-up-status',
        title: '启动补漏状态更新',
        description: catchUpMessage,
        source: '资讯',
        tone: catchUpMessage.includes('失败')
          ? 'danger'
          : catchUpMessage.includes('完成')
            ? 'success'
            : 'info',
        actionLabel: '查看资讯',
        onAction: () => {
          setActiveTab('feed')
          setMessageCenterOpen(false)
        },
      })
    }
    if (isScanning) {
      items.push({
        id: 'scan-running',
        title: '资讯扫描正在运行',
        description: '扫描进度会在当前任务完成后更新资讯列表。',
        source: '资讯',
        tone: 'info',
        actionLabel: '查看资讯',
        onAction: () => {
          setActiveTab('feed')
          setMessageCenterOpen(false)
        },
      })
    } else if (scanStatus?.lastScanAt) {
      items.push({
        id: 'scan-last',
        title: '最近一次资讯扫描完成',
        description: `上次扫描时间 ${formatBjTime(scanStatus.lastScanAt)}。立即扫描已移入资讯页工具区。`,
        source: '资讯',
        timeLabel: formatBjTime(scanStatus.lastScanAt),
        tone: 'success',
        actionLabel: '打开资讯',
        onAction: () => {
          setActiveTab('feed')
          setMessageCenterOpen(false)
        },
      })
    }
    if (unreadCount > 0) {
      items.push({
        id: 'briefing-unread',
        title: `${unreadCount} 条资讯未读`,
        description: '未读资讯已回到资讯模块上下文中处理，不再占用全局顶部状态栏。',
        source: '资讯',
        tone: 'info',
        actionLabel: '处理资讯',
        onAction: () => {
          setActiveTab('feed')
          setMessageCenterOpen(false)
        },
      })
    }
    if (decisionUnreadHighPriorityCount > 0) {
      items.push({
        id: 'decision-high-priority',
        title: `${decisionUnreadHighPriorityCount} 条高优先级信号未读`,
        description: '这类消息只提示你回到今日看板，具体研判和处置仍在今日看板完成。',
        source: '今日看板',
        tone: 'warning',
        actionLabel: '打开看板',
        onAction: () => {
          setActiveTab('decision-center')
          setMessageCenterOpen(false)
        },
      })
    }
    if (initializationFlow.running) {
      items.push({
        id: 'initialization-running',
        title: '一键初始化正在执行',
        description: initializationFlow.message ?? '初始化任务仍在进行中。',
        source: '初始化',
        tone: 'info',
        actionLabel: '查看引导',
        onAction: () => {
          openOnboardingGuide()
          setMessageCenterOpen(false)
        },
      })
    } else if (initializationFlow.error) {
      items.push({
        id: 'initialization-error',
        title: '初始化任务需要处理',
        description: initializationFlow.error,
        source: '初始化',
        tone: 'danger',
        actionLabel: '查看引导',
        onAction: () => {
          openOnboardingGuide()
          setMessageCenterOpen(false)
        },
      })
    }
    return items
  }, [
    catchUpMessage,
    decisionUnreadHighPriorityCount,
    initializationFlow.error,
    initializationFlow.message,
    initializationFlow.running,
    isScanning,
    openOnboardingGuide,
    scanStatus?.lastScanAt,
    setActiveTab,
    unreadCount,
  ])

  return (
    <div className="g-canvas flex h-screen flex-col select-none">
      <AppTitleBar navigationExpanded={navigationExpanded} activeTab={activeTab} />
      <Suspense fallback={null}>
        {scanProgressOpen && <ScanProgressModal />}
        {aiPendingAnalysis && <AIAnalysisConfirmDialog />}
        {aiProgress && <AIAnalysisProgressPanel />}
      </Suspense>
      <AppToast
        message={appToast?.message ?? null}
        tone={appToast?.tone}
        testId="app-global-toast"
        onClose={() => setAppToast(null)}
      />
      <DecisionSignalToast
        notice={decisionSignalToast}
        noticeKey={decisionSignalToastKey}
        raised={aiProgress != null}
        onOpen={openDecisionSignalNotice}
        onClose={() => setDecisionSignalToast(null)}
      />
      <AppConfirmDialog
        open={startupBacktestSync != null}
        title="补齐预测回测分时数据"
        message={`检测到 ${startupBacktestSync?.stockCodes.length ?? 0} 只股票缺少历史分时缓存。补齐后，预测准确率统计会使用更完整的真实行情。`}
        tone="default"
        statusLabel="可稍后处理"
        confirmLabel="立即同步"
        cancelLabel="稍后再说"
        busy={startupBacktestSyncing}
        error={startupBacktestError}
        testId="startup-backtest-sync-dialog"
        onCancel={() => {
          setStartupBacktestSync(null)
          setStartupBacktestError(null)
        }}
        onConfirm={() => {
          void handleStartupBacktestSync()
        }}
      >
        {startupBacktestSync && (
          <div className="text-xs leading-5 text-[var(--g-text-secondary)]">
            <span className="font-medium text-[var(--g-text-primary)]">待补股票：</span>
            <span className="ml-1 font-mono tabular-nums">
              {startupBacktestSync.stockCodes.slice(0, 10).join('、')}
              {startupBacktestSync.stockCodes.length > 10 ? ` 等 ${startupBacktestSync.stockCodes.length} 只` : ''}
            </span>
          </div>
        )}
      </AppConfirmDialog>
      <Suspense fallback={null}>
        {configDrawerOpen && (
          <ConfigDrawer
            open={configDrawerOpen}
            activeTab={configDrawerTab}
            onTabChange={setConfigDrawerTab}
            onClose={() => setConfigDrawerOpen(false)}
            onOpenGuide={openOnboardingGuide}
            theme={theme}
            onToggleTheme={toggleTheme}
            initializationFlow={initializationFlow}
            onStartInitialization={startInitializationFlow}
            priorityNewsPreview={priorityNewsPreview.state}
            onStartPriorityNewsPreview={startPriorityNewsPreview}
            onShowNextPriorityNewsPreview={showNextPriorityNewsPreview}
            onStopPriorityNewsPreview={priorityNewsPreview.stop}
          />
        )}
        {messageCenterOpen && (
          <MessageCenterDrawer
            open={messageCenterOpen}
            messages={messages}
            onClose={() => setMessageCenterOpen(false)}
          />
        )}
        {onboardingOpen && (
          <ColdStartGuide
            snapshot={onboardingSnapshot}
            loading={onboardingLoading}
            flow={initializationFlow}
            onRefresh={loadOnboardingHealth}
            onOpenConfig={openConfigDrawerWithTab}
            onNavigate={setActiveTab}
            onStartInitialization={startInitializationFlow}
            onRetryTask={retryInitializationTask}
            onClose={closeOnboardingGuide}
          />
        )}
      </Suspense>

      <div className="flex min-h-0 flex-1">
        <NavigationRail
          navigationExpanded={navigationExpanded}
          onToggleNavigationExpanded={handleNavigationToggle}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          trendWatcherSubTab={trendWatcherSubTab}
          setTrendWatcherSubTab={setTrendWatcherSubTab}
          marketOverviewSubTab={marketOverviewSubTab}
          setMarketOverviewSubTab={setMarketOverviewSubTab}
          shortTermActiveSubTab={shortTermActiveSubTab}
          setShortTermActiveSubTab={setShortTermActiveSubTab}
          aiAnalysisSubTab={aiAnalysisSubTab}
          setAIAnalysisSubTab={setAIAnalysisSubTab}
          clearPendingResearchDiscussion={clearPendingResearchDiscussion}
          decisionUnreadHighPriorityCount={decisionUnreadHighPriorityCount}
          messagesCount={messages.length}
          messageCenterOpen={messageCenterOpen}
          onOpenMessageCenter={() => setMessageCenterOpen(true)}
          configDrawerOpen={configDrawerOpen}
          onOpenConfigDrawer={() => openConfigDrawerWithTab('settings')}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <IndustryResearchTaskBanner
            hidden={activeTab === 'ai-analysis' && aiAnalysisSubTab === 'industryResearch'}
            onNavigateToProject={navigateToIndustryResearch}
          />
          <main className="flex min-h-0 flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
            <Suspense fallback={<WorkbenchFallback />}>
              {activeTab === 'feed' && <FeedWorkbench />}

              {activeTab === 'ai-analysis' && (
                <div
                  data-testid="ai-analysis-page"
                  className="flex flex-1 overflow-hidden bg-[var(--g-bg-canvas)]"
                >
                  {aiAnalysisSubTab === 'records' && <AIAnalysis />}
                  {aiAnalysisSubTab === 'deepResearch' && (
                    <DeepResearchWorkbench onOpenAiConfig={() => openConfigDrawerWithTab('ai-config')} />
                  )}
                  {aiAnalysisSubTab === 'industryResearch' && <IndustryResearch />}
                </div>
              )}

              {activeTab === 'stock-chart' && (
                <div
                  data-testid="stock-chart-page"
                  className="flex flex-1 overflow-hidden bg-[var(--g-bg-canvas)]"
                >
                  <StockChart />
                </div>
              )}

              {activeTab === 'market-heatmap' && (
                <div className="flex flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
                  <MarketHeatmap />
                </div>
              )}

              {activeTab === 'industry-heatmap' && (
                <div className="flex flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
                  <MarketOverview
                    activeSubTab={marketOverviewSubTab}
                    onSubTabChange={setMarketOverviewSubTab}
                  />
                </div>
              )}

              {activeTab === 'short-term-strategy' && (
                <div className="flex min-h-0 flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
                  <ShortTermStrategy />
                </div>
              )}

              {activeTab === 'trend-watcher' && (
                <div className="flex-1 overflow-hidden bg-[var(--g-bg-canvas)]">
                  <TrendWatcher
                    activeSubTab={trendWatcherSubTab}
                    onSubTabChange={setTrendWatcherSubTab}
                  />
                </div>
              )}

              {activeTab === 'decision-center' && (
                <div
                  data-testid="decision-center-page"
                  className="flex-1 overflow-hidden bg-[var(--g-bg-canvas)]"
                >
                  <DecisionCenter
                    initialization={initializationModel}
                    initializationFlow={initializationFlow}
                    onOpenGuide={openOnboardingGuide}
                    onStartInitialization={startInitializationFlow}
                    onOpenConfig={openConfigDrawerWithTab}
                  />
                </div>
              )}
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  )
}
