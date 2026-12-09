import { useEffect, useState } from 'react'
import {
  buildFinancialCollectionProgress,
  buildResearchStageProgress,
  type ProjectFinancialCollectionView,
} from '../IndustryResearch/industryResearchProgressModel'

interface IndustryResearchBackgroundTask {
  projectId: string
  runId: string
  status: string
  stage: string
  progressCurrent: number
  progressTotal: number
  message: string
  updatedAt: number
  financialCollection?: ProjectFinancialCollectionView | null
}

interface IndustryResearchRunPollView {
  id: string
  projectId: string
  status: string
  currentStage: string
  progressCurrent: number
  progressTotal: number
  progressMessage: string
  updatedAt: number
  financialCollection?: ProjectFinancialCollectionView | null
}

function researchTaskLabel(task: IndustryResearchBackgroundTask): string {
  if (task.status === 'succeeded') return '产业研究已完成'
  if (task.status === 'failed') return '产业研究生成失败'
  if (task.status === 'cancelled') return '产业研究已取消'
  return task.message || '产业研究正在生成'
}

function isTerminalResearchTask(task: IndustryResearchBackgroundTask): boolean {
  return task.status === 'succeeded' || task.status === 'failed' || task.status === 'cancelled'
}

interface IndustryResearchTaskBannerProps {
  hidden: boolean
  onNavigateToProject: (projectId: string) => void
}

export function IndustryResearchTaskBanner({
  hidden,
  onNavigateToProject,
}: IndustryResearchTaskBannerProps) {
  const [task, setTask] = useState<IndustryResearchBackgroundTask | null>(null)

  useEffect(() => {
    if (!task || isTerminalResearchTask(task)) return
    let disposed = false
    const refresh = async () => {
      const response = (await window.api.industryResearch.getGenerationRun(task.projectId, task.runId)) as {
        ok: boolean
        data?: { run?: IndustryResearchRunPollView | null }
      }
      const run = response.ok ? response.data?.run : null
      if (disposed || !run || run.id !== task.runId) return
      setTask((current) =>
        current?.runId === run.id
          ? {
              projectId: run.projectId,
              runId: run.id,
              status: run.status,
              stage: run.currentStage,
              progressCurrent: run.progressCurrent,
              progressTotal: run.progressTotal,
              message: run.progressMessage,
              updatedAt: run.updatedAt,
              financialCollection: run.financialCollection ?? current.financialCollection,
            }
          : current,
      )
    }
    const timer = window.setInterval(() => {
      void refresh()
    }, 12_000)
    return () => {
      disposed = true
      window.clearInterval(timer)
    }
  }, [task?.projectId, task?.runId, task?.status])

  useEffect(() => {
    const stop = window.api.industryResearch.onGenerationProgress?.((payload) => {
      setTask({
        ...payload,
        financialCollection: payload.financialCollection as ProjectFinancialCollectionView | null | undefined,
      })
    })
    return () => {
      stop?.()
    }
  }, [])

  useEffect(() => {
    if (!task || !isTerminalResearchTask(task)) return
    const timer = window.setTimeout(() => {
      setTask((current) => (current?.runId === task.runId ? null : current))
    }, 10_000)
    return () => window.clearTimeout(timer)
  }, [task])

  if (!task || hidden) return null

  const stageProgress = buildResearchStageProgress({
    status: task.status,
    stage: task.stage,
    progressCurrent: task.progressCurrent,
    progressTotal: task.progressTotal,
    financialCollection: task.financialCollection,
  })
  const financialProgress =
    task.stage === 'companies' && task.financialCollection?.status === 'running'
      ? buildFinancialCollectionProgress(task.financialCollection)
      : null

  const toneClass =
    task.status === 'failed'
      ? 'border-[var(--g-danger-border)] bg-[var(--g-danger-soft)] text-[var(--g-danger)]'
      : task.status === 'succeeded'
        ? 'border-[var(--g-success-border)] bg-[var(--g-success-soft)] text-[var(--g-success)]'
        : 'border-[var(--g-border-subtle)] bg-[var(--g-surface-tint)] text-[var(--g-primary-tonal-text)]'

  return (
    <button
      type="button"
      data-testid="industry-research-background-task"
      aria-live="polite"
      aria-label={`${researchTaskLabel(task)}，点击返回产业研究项目`}
      onClick={() => onNavigateToProject(task.projectId)}
      className={`flex min-h-[48px] shrink-0 flex-col justify-center gap-1 border-b px-5 py-1.5 text-left text-xs transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--g-primary)] ${toneClass}`}
    >
      <div className="flex w-full min-w-0 items-center gap-2">
        {!isTerminalResearchTask(task) && (
          <span
            className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        <span className="shrink-0 font-semibold">
          {isTerminalResearchTask(task) ? researchTaskLabel(task) : '产业研究后台'}
        </span>
        {!isTerminalResearchTask(task) && stageProgress && (
          <span className="shrink-0 opacity-80">{stageProgress.label}</span>
        )}
        <span className="min-w-0 flex-1 truncate opacity-85" title={task.message}>
          {isTerminalResearchTask(task) ? task.message : financialProgress?.currentLabel || task.message}
        </span>
        <span className="shrink-0 font-semibold">查看</span>
      </div>
      {!isTerminalResearchTask(task) && stageProgress && (
        <div className="flex w-full min-w-0 items-center gap-2 pl-[22px]">
          <div
            data-testid="industry-research-background-progress"
            role="progressbar"
            aria-label={
              financialProgress
                ? `公司财务采集，${financialProgress.processedLabel}`
                : `产业研究${stageProgress.completedLabel}，${stageProgress.label}`
            }
            aria-valuemin={0}
            aria-valuemax={financialProgress?.total || 100}
            aria-valuenow={financialProgress?.processed ?? stageProgress.percent}
            aria-valuetext={
              financialProgress
                ? financialProgress.processedLabel
                : task.stage === 'report'
                  ? `${stageProgress.completedLabel}，研究报告生成中，尚未完成`
                  : `${stageProgress.percent}%`
            }
            className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-current/15"
          >
            <div
              className="h-full rounded-full bg-current transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${financialProgress?.percent ?? stageProgress.percent}%` }}
            />
          </div>
          <span className="shrink-0 tabular-nums text-[10px] opacity-80">
            {financialProgress?.processedLabel ||
              (task.stage === 'report' ? stageProgress.completedLabel : stageProgress.positionLabel)}
          </span>
        </div>
      )}
    </button>
  )
}
