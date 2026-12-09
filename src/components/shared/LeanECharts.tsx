import { forwardRef } from 'react'
import ReactEChartsCore from 'echarts-for-react/lib/core'
import type { EChartsReactProps } from 'echarts-for-react'
import * as echarts from 'echarts/core'
import { BarChart, HeatmapChart, LineChart, TreemapChart } from 'echarts/charts'
import {
  AriaComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  TreemapChart,
  BarChart,
  LineChart,
  HeatmapChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  VisualMapComponent,
  DataZoomComponent,
  AriaComponent,
  CanvasRenderer,
])

export type LeanEChartsInstance = ReactEChartsCore

export const LeanECharts = forwardRef<ReactEChartsCore, EChartsReactProps>(function LeanECharts(
  props,
  ref,
) {
  return <ReactEChartsCore ref={ref} echarts={echarts} {...props} />
})

export default LeanECharts
