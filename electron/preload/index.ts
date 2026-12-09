import { contextBridge } from 'electron'
import { systemApi } from './modules/systemApi'
import { briefingApi } from './modules/briefingApi'
import { aiResearchApi } from './modules/aiResearchApi'
import { marketDataApi } from './modules/marketDataApi'
import { strategyTradingApi } from './modules/strategyTradingApi'

const api = {
  ...systemApi,
  ...briefingApi,
  ...aiResearchApi,
  ...marketDataApi,
  ...strategyTradingApi,
}

contextBridge.exposeInMainWorld('api', api)

export type API = typeof api
