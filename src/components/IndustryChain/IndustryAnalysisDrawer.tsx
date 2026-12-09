import { lazy, Suspense, useState } from 'react'

const SupplyChainContent = lazy(() =>
  import('../SupplyChain/SupplyChainModal').then((m) => ({ default: m.SupplyChainContent })),
)
const IndustryChainContent = lazy(() =>
  import('./IndustryChainDrawer').then((m) => ({ default: m.IndustryChainContent })),
)

export interface IndustryAnalysisDrawerProps {
  open: boolean
  onClose: () => void
  /** 传导分析文本（传入后立即触发分析） */
  text: string
  /** 产业链 Tab 默认选中的链 id（AI 文本匹配结果） */
  defaultChainId?: string
}

function DrawerPanelFallback() {
  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--g-bg-canvas)] text-sm text-[var(--g-text-secondary)]">
      正在加载产业分析模块...
    </div>
  )
}

export default function IndustryAnalysisDrawer({
  open,
  onClose,
  text,
  defaultChainId,
}: IndustryAnalysisDrawerProps) {
  const [activeTab, setActiveTab] = useState<'supply' | 'chain'>('supply')
  const [chainVisited, setChainVisited] = useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9999]">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />

      <div
        className="absolute right-0 top-0 bottom-0 flex w-[85vw] max-w-[1400px] min-w-[700px] flex-col border-l border-[var(--g-border)] bg-[var(--g-surface)] text-[var(--g-text-primary)] shadow-g-3"
        style={{ animation: 'slideInFromRight 0.2s cubic-bezier(0.2,0,0,1)' }}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--g-border-subtle)] px-5 py-3.5">
          <span className="whitespace-nowrap text-[15px] font-medium text-[var(--g-text-primary)]">
            产业分析
          </span>

          <div className="ml-1 flex gap-1 rounded-full bg-[var(--g-surface-container)] p-1">
            <button
              type="button"
              className={`whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeTab === 'supply'
                  ? 'bg-[var(--g-primary)] text-[var(--g-on-primary)] shadow-g-1'
                  : 'text-[var(--g-text-secondary)] hover:text-[var(--g-text-primary)]'
              }`}
              onClick={() => setActiveTab('supply')}
            >
              传导分析
            </button>
            <button
              type="button"
              className={`whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                activeTab === 'chain'
                  ? 'bg-[var(--g-primary)] text-[var(--g-on-primary)] shadow-g-1'
                  : 'text-[var(--g-text-secondary)] hover:text-[var(--g-text-primary)]'
              }`}
              onClick={() => {
                setChainVisited(true)
                setActiveTab('chain')
              }}
            >
              产业链
            </button>
          </div>

          <button
            type="button"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-[var(--g-text-secondary)] transition-colors hover:bg-[var(--g-surface-container)] hover:text-[var(--g-text-primary)]"
            onClick={onClose}
            title="关闭"
            aria-label="关闭产业分析"
          >
            ×
          </button>
        </div>

        <Suspense fallback={<DrawerPanelFallback />}>
          <div className={activeTab === 'supply' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
            <SupplyChainContent text={text} onClose={onClose} />
          </div>
          {(activeTab === 'chain' || chainVisited) && (
            <div className={activeTab === 'chain' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
              <IndustryChainContent defaultChainId={defaultChainId} onClose={onClose} />
            </div>
          )}
        </Suspense>
      </div>
    </div>
  )
}
