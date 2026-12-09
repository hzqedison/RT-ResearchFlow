import { stopChipStructureWork, waitForChipStructureWorkIdle } from '../services/chipStructureWorkOwner'
import { stopChipMonitorWork, waitForChipMonitorWorkIdle } from '../services/chipMonitorWorkOwner'
import { stopPublicMarketWork, waitForPublicMarketWorkIdle } from '../services/publicMarketWorkOwner'
import { stopTushareHistoricalWork, waitForTushareHistoricalWorkIdle } from '../services/tushareHistoricalWorkOwner'
import { stopTradeCalendarWork, waitForTradeCalendarWorkIdle } from '../services/tradeCalSyncService'
import { stopScheduler, waitForSchedulerIdle } from '../services/schedulerService'
import { stopDailyCleanup } from '../services/cleanerService'
import { stopScan, isScanning } from '../services/scanEngine'
import { stopHeartbeat } from '../services/catchUpService'
import { stopResearchAccessTransport } from '../services/researchAccessTransport'

async function waitForScanIdle(timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs
  while (isScanning() && Date.now() < deadline) {
    await new Promise<void>((resolve) => setTimeout(resolve, 50))
  }
}

/**
 * 向所有已注册的后台工作者发送停止信号（同步、幂等）。
 */
export function stopAllBackgroundWorkers(): void {
  stopHeartbeat()
  stopChipMonitorWork()
  stopChipStructureWork()
  stopTradeCalendarWork()
  stopTushareHistoricalWork()
  stopPublicMarketWork()
  stopScheduler()
  stopDailyCleanup()
  stopScan()
}

/**
 * 等待所有后台工作者排空并释放本地传输句柄。
 */
export async function waitForAllBackgroundWorkersIdle(perWorkerTimeoutMs = 5000): Promise<void> {
  await Promise.allSettled([
    waitForSchedulerIdle(perWorkerTimeoutMs),
    waitForPublicMarketWorkIdle(perWorkerTimeoutMs),
    waitForTushareHistoricalWorkIdle(perWorkerTimeoutMs),
    waitForChipMonitorWorkIdle(perWorkerTimeoutMs),
    waitForChipStructureWorkIdle(perWorkerTimeoutMs),
    waitForTradeCalendarWorkIdle(perWorkerTimeoutMs),
    waitForScanIdle(perWorkerTimeoutMs),
    stopResearchAccessTransport(),
  ])
}
