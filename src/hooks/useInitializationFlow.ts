import { useCallback, useEffect, useMemo, useState } from 'react'
import { buildOnboardingModel, type DiagnosticsHealthSnapshot } from '../components/Onboarding/onboardingModel'
import { buildInitializationModel } from '../components/Onboarding/initializationModel'
import {
  createInitialFlowState,
  getQuickStartDeferral,
  INITIALIZATION_TASKS,
  shouldSkipInitializationTask,
  type InitializationFlowState,
  type InitializationTaskKey,
} from '../components/Onboarding/initializationTaskModel'

const ONBOARDING_DISMISSED_KEY = 'trade-watch:onboarding:v1:dismissed'

interface UseInitializationFlowOptions {
  onCompleteSummaryRefresh: () => Promise<void>
}

export function useInitializationFlow({ onCompleteSummaryRefresh }: UseInitializationFlowOptions) {
  const [onboardingSnapshot, setOnboardingSnapshot] = useState<DiagnosticsHealthSnapshot | null>(null)
  const [onboardingLoading, setOnboardingLoading] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [onboardingDismissed, setOnboardingDismissed] = useState(
    () => localStorage.getItem(ONBOARDING_DISMISSED_KEY) === '1',
  )
  const [initializationFlow, setInitializationFlow] = useState<InitializationFlowState>(() =>
    createInitialFlowState(),
  )

  const loadOnboardingHealth = useCallback(async () => {
    setOnboardingLoading(true)
    try {
      const res = await window.api.diagnostics.getHealth()
      if (res.ok) {
        setOnboardingSnapshot(res.data)
      }
    } catch (err) {
      console.warn('[Onboarding] Failed to load diagnostics health', err)
    } finally {
      setOnboardingLoading(false)
    }
  }, [])

  const updateInitializationTask = useCallback(
    (taskKey: InitializationTaskKey, patch: Partial<InitializationFlowState['tasks'][number]>) => {
      setInitializationFlow((prev) => ({
        ...prev,
        tasks: prev.tasks.map((task) => (task.key === taskKey ? { ...task, ...patch } : task)),
      }))
    },
    [],
  )

  useEffect(() => {
    void loadOnboardingHealth()
  }, [loadOnboardingHealth])

  useEffect(() => {
    const off = window.api.diagnostics.onHistoricalDailyProgress?.((progress) => {
      updateInitializationTask('sync-historical-daily', {
        message: `${progress.message}（${progress.processedTradeDays}/${progress.totalTradeDays}, 写入 ${progress.insertedRows} 行）`,
      })
      if (initializationFlow.currentTaskKey === 'sync-historical-daily') {
        setInitializationFlow((prev) => ({ ...prev, message: progress.message }))
      }
    })
    return () => off?.()
  }, [initializationFlow.currentTaskKey, updateInitializationTask])

  useEffect(() => {
    if (onboardingDismissed || !onboardingSnapshot) return
    const model = buildOnboardingModel(onboardingSnapshot)
    if (model.shouldPrompt) setOnboardingOpen(true)
  }, [onboardingDismissed, onboardingSnapshot])

  const openOnboardingGuide = useCallback(() => {
    setOnboardingDismissed(false)
    localStorage.removeItem(ONBOARDING_DISMISSED_KEY)
    setOnboardingOpen(true)
    void loadOnboardingHealth()
  }, [loadOnboardingHealth])

  const closeOnboardingGuide = useCallback(() => {
    localStorage.setItem(ONBOARDING_DISMISSED_KEY, '1')
    setOnboardingDismissed(true)
    setOnboardingOpen(false)
  }, [])

  const onboardingModel = useMemo(() => buildOnboardingModel(onboardingSnapshot), [onboardingSnapshot])
  const initializationModel = useMemo(
    () =>
      buildInitializationModel(
        onboardingSnapshot,
        onboardingModel.nextStep?.action,
        onboardingLoading || initializationFlow.running,
      ),
    [onboardingSnapshot, onboardingModel.nextStep?.action, onboardingLoading, initializationFlow.running],
  )

  const runInitializationFlow = useCallback(
    async (onlyTaskKey?: InitializationTaskKey) => {
      if (initializationFlow.running) return
      const startedAt = Date.now()
      setOnboardingDismissed(false)
      localStorage.removeItem(ONBOARDING_DISMISSED_KEY)
      setOnboardingOpen(true)

      const queue = onlyTaskKey
        ? INITIALIZATION_TASKS.filter((task) => task.key === onlyTaskKey)
        : INITIALIZATION_TASKS
      setInitializationFlow((prev) => ({
        running: true,
        startedAt,
        tasks: prev.tasks.map((task) =>
          queue.some((item) => item.key === task.key)
            ? { ...task, status: 'pending', startedAt: undefined, endedAt: undefined, message: undefined, error: undefined }
            : task,
        ),
        message: onlyTaskKey ? '正在重试初始化任务。' : '正在执行一键初始化。',
        error: undefined,
      }))

      let latestSnapshot = onboardingSnapshot
      const pendingTaskKeys = new Set<InitializationTaskKey>()
      for (const task of queue) {
        const skipReason = shouldSkipInitializationTask(latestSnapshot, task)
        if (skipReason) {
          updateInitializationTask(task.key, {
            status: 'skipped',
            message: skipReason,
            startedAt: Date.now(),
            endedAt: Date.now(),
          })
          continue
        }

        const deferredReason = getQuickStartDeferral(task, Boolean(onlyTaskKey))
        if (deferredReason) {
          pendingTaskKeys.add(task.key)
          updateInitializationTask(task.key, {
            status: 'deferred',
            message: deferredReason,
            startedAt: Date.now(),
            endedAt: Date.now(),
          })
          continue
        }

        if (task.requiresTushare) {
          const datasourceReady =
            latestSnapshot?.groups.flatMap((group) => group.items).find((item) => item.key === 'config.tushare')
              ?.status === 'ok'
          if (!datasourceReady) {
            const message = 'Tushare 未配置或不可用；该增强任务可稍后重试，不影响资讯和六位代码直查等本地优先能力。'
            pendingTaskKeys.add(task.key)
            updateInitializationTask(task.key, {
              status: 'retryable',
              startedAt: Date.now(),
              endedAt: Date.now(),
              error: message,
            })
            if (task.failurePolicy === 'stop') {
              setInitializationFlow((prev) => ({
                ...prev,
                running: false,
                endedAt: Date.now(),
                currentTaskKey: undefined,
                error: message,
              }))
              return
            }
            continue
          }
        }

        const taskStartedAt = Date.now()
        setInitializationFlow((prev) => ({
          ...prev,
          currentTaskKey: task.key,
          message: `正在执行：${task.title}`,
        }))
        updateInitializationTask(task.key, {
          status: 'running',
          startedAt: taskStartedAt,
          endedAt: undefined,
          message: undefined,
          error: undefined,
        })

        try {
          const res = await window.api.diagnostics.runCheck(task.action)
          if (!res.ok) {
            const message = res.message || '任务执行失败'
            pendingTaskKeys.add(task.key)
            updateInitializationTask(task.key, { status: 'retryable', endedAt: Date.now(), error: message })
            if (task.failurePolicy === 'stop') {
              setInitializationFlow((prev) => ({
                ...prev,
                running: false,
                endedAt: Date.now(),
                currentTaskKey: undefined,
                error: message,
              }))
              await loadOnboardingHealth()
              return
            }
            continue
          }
          if (res.data.status === 'started') {
            pendingTaskKeys.add(task.key)
            updateInitializationTask(task.key, {
              status: 'deferred',
              endedAt: Date.now(),
              message: res.data.message,
            })
            continue
          }
          updateInitializationTask(task.key, { status: 'success', endedAt: Date.now(), message: res.data.message })
          if (task.action === 'refreshHealth') {
            const health = await window.api.diagnostics.getHealth()
            if (health.ok) {
              latestSnapshot = health.data
              setOnboardingSnapshot(health.data)
            }
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : `${task.title} 执行失败`
          pendingTaskKeys.add(task.key)
          updateInitializationTask(task.key, { status: 'retryable', endedAt: Date.now(), error: message })
          if (task.failurePolicy === 'stop') {
            setInitializationFlow((prev) => ({
              ...prev,
              running: false,
              endedAt: Date.now(),
              currentTaskKey: undefined,
              error: message,
            }))
            await loadOnboardingHealth()
            return
          }
        }
      }

      await loadOnboardingHealth()
      const finalMessage =
        pendingTaskKeys.size > 0
          ? onlyTaskKey
            ? `${queue[0]?.title ?? '该任务'}仍待处理，可稍后重试；基础入口不受阻塞。`
            : `基础入口已开放，${pendingTaskKeys.size} 项数据增强任务待处理。`
          : onlyTaskKey
            ? `${queue[0]?.title ?? '该任务'}已完成。`
            : '初始化任务已完成。'
      setInitializationFlow((prev) => ({
        ...prev,
        running: false,
        endedAt: Date.now(),
        currentTaskKey: undefined,
        message: finalMessage,
        error: undefined,
      }))
      void onCompleteSummaryRefresh()
    },
    [initializationFlow.running, loadOnboardingHealth, onCompleteSummaryRefresh, onboardingSnapshot, updateInitializationTask],
  )

  const startInitializationFlow = useCallback(() => {
    void runInitializationFlow()
  }, [runInitializationFlow])

  const retryInitializationTask = useCallback(
    (taskKey: InitializationTaskKey) => {
      void runInitializationFlow(taskKey)
    },
    [runInitializationFlow],
  )

  return {
    onboardingSnapshot,
    onboardingLoading,
    onboardingOpen,
    initializationFlow,
    initializationModel,
    loadOnboardingHealth,
    openOnboardingGuide,
    closeOnboardingGuide,
    startInitializationFlow,
    retryInitializationTask,
  }
}
