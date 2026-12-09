import type { BrowserWindow } from 'electron'
import type { MacThsOrderService } from '../services/macThsOrderService'
import { registerBriefingHandlers } from '../ipc/briefingHandlers'
import { registerSourceHandlers } from '../ipc/sourceHandlers'
import { registerScanHandlers } from '../ipc/scanHandlers'
import { registerSettingsHandlers } from '../ipc/settingsHandlers'
import { registerArchiveHandlers } from '../ipc/archiveHandlers'
import { registerDetailHandlers } from '../ipc/detailHandlers'
import { registerAIHandlers } from '../ipc/aiHandlers'
import { registerAiEvaluationHandlers } from '../ipc/aiEvaluationHandlers'
import { registerSkillHandlers } from '../ipc/skillHandlers'
import { registerBacktestHandlers } from '../ipc/backtestHandlers'
import { registerMarketHeatmapHandlers } from '../ipc/marketHeatmapHandlers'
import { registerShortTermHandlers } from '../ipc/shortTermHandlers'
import { registerMarketOverviewHandlers } from '../ipc/marketOverviewHandlers'
import { registerScreenerHandlers } from '../ipc/screenerHandlers'
import { registerSectorFlowHandlers } from '../ipc/sectorFlowHandlers'
import { registerTradeCalHandlers } from '../ipc/tradeCalHandlers'
import { registerMacThsHandlers } from '../ipc/macThsHandlers'
import { registerAppUpdateHandlers } from '../ipc/appUpdateHandlers'
import { registerSupportDiagnosticsHandlers } from '../ipc/supportDiagnosticsHandlers'
import { registerTrendHandlers } from '../ipc/trendHandlers'
import { registerDecisionHandlers } from '../ipc/decisionHandlers'
import { registerPortfolioHandlers } from '../ipc/portfolioHandlers'
import { registerSupplyChainHandlers } from '../ipc/supplyChainHandlers'
import { registerIndustryResearchHandlers } from '../ipc/industryResearchHandlers'
import { registerDiagnosticsHandlers } from '../ipc/diagnosticsHandlers'
import { registerDataSafetyHandlers } from '../ipc/dataSafetyHandlers'
import { registerBaseDataPackageHandlers } from '../ipc/baseDataPackageHandlers'
import { registerConditionBlockHandlers } from '../ipc/conditionBlockHandlers'
import { registerStrategyBacktestHandlers } from '../ipc/strategyBacktestHandlers'
import { registerMinuteDataHandlers } from '../ipc/minuteDataHandlers'
import { registerStrategyLabHandlers } from '../ipc/strategyLabHandlers'
import { registerChipStructureHandlers } from '../ipc/chipStructureHandlers'
import { registerStockFundamentalHandlers } from '../ipc/stockFundamentalHandlers'
import { registerResearchEvidenceHandlers } from '../ipc/researchEvidenceHandlers'
import { registerResearchAccessHandlers } from '../ipc/researchAccessHandlers'
import { registerResearchAgentHandlers } from '../ipc/researchAgentHandlers'
import { registerPremarketHandlers } from '../ipc/premarketHandlers'

export interface IpcRegistryContext {
  getMainWindow: () => BrowserWindow | null
  getTrustedWindow: () => BrowserWindow | null
  macThsOrderService: MacThsOrderService
}

/**
 * 集中按业务域注册所有 IPC 处理器，保持主入口清晰且易于审计。
 */
export function registerAllIpcHandlers(ctx: IpcRegistryContext): void {
  const { getMainWindow, getTrustedWindow, macThsOrderService } = ctx

  // 1. 资讯、监控源与系统设置
  registerBriefingHandlers()
  registerSourceHandlers()
  registerScanHandlers()
  registerSettingsHandlers(getTrustedWindow)
  registerArchiveHandlers()
  registerDetailHandlers()
  registerAppUpdateHandlers(getTrustedWindow)
  registerSupportDiagnosticsHandlers(getTrustedWindow)
  registerDiagnosticsHandlers(getTrustedWindow)
  registerDataSafetyHandlers(getTrustedWindow)

  // 2. AI 研判、深度研究与产业链
  registerAIHandlers(getTrustedWindow)
  registerAiEvaluationHandlers()
  registerSkillHandlers()
  registerSupplyChainHandlers()
  registerIndustryResearchHandlers(getMainWindow)
  registerResearchEvidenceHandlers()
  registerResearchAccessHandlers()
  registerResearchAgentHandlers(getMainWindow)

  // 3. 行情、数据底座与筹码基本面
  registerMarketHeatmapHandlers()
  registerMarketOverviewHandlers()
  registerSectorFlowHandlers()
  registerTradeCalHandlers()
  registerBaseDataPackageHandlers()
  registerMinuteDataHandlers()
  registerChipStructureHandlers()
  registerStockFundamentalHandlers()

  // 4. 短线策略、长线趋势、回测与今日决策
  registerBacktestHandlers()
  registerShortTermHandlers()
  registerScreenerHandlers()
  registerTrendHandlers()
  registerDecisionHandlers()
  registerConditionBlockHandlers()
  registerStrategyBacktestHandlers()
  registerStrategyLabHandlers(getMainWindow)
  registerPremarketHandlers()

  // 5. 持仓组合与交易执行
  registerPortfolioHandlers(getMainWindow)
  registerMacThsHandlers(getMainWindow, macThsOrderService)
}
