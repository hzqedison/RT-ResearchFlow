import { ipcRenderer } from 'electron'
import type {
  BriefingListOptions,
  ParseStrategy,
} from '../types'

export const briefingApi = {
  // ── Briefings ──────────────────────────────────────────
    briefings: {
      list: (options?: BriefingListOptions) =>
        ipcRenderer.invoke('briefings:list', options ?? {}),
      getById: (id: number) =>
        ipcRenderer.invoke('briefings:getById', id),
      markRead: (id: number) =>
        ipcRenderer.invoke('briefings:markRead', id),
      markAllRead: (options?: BriefingListOptions) =>
        ipcRenderer.invoke('briefings:markAllRead', options ?? {})
    },
  // ── Sources ────────────────────────────────────────────
    sources: {
      list: () => ipcRenderer.invoke('sources:list'),
      add: (data: {
        nameCN: string
        nameEN: string
        url: string
        feedUrl?: string
        parseStrategy: ParseStrategy
        contentSelector?: string
        detailSelector?: string
        authorityWeight?: number
      }) => ipcRenderer.invoke('sources:add', data),
      toggle: (id: number, isEnabled: boolean) =>
        ipcRenderer.invoke('sources:toggle', id, isEnabled),
      delete: (id: number) => ipcRenderer.invoke('sources:delete', id) as Promise<boolean>,
      test: (id: number) => ipcRenderer.invoke('sources:test', id),
      update: (
        id: number,
        data: {
          nameCN: string
          nameEN: string
          url: string
          feedUrl?: string | null
          category?: string
          parseStrategy: ParseStrategy
          contentSelector?: string | null
          detailSelector?: string | null
          authorityWeight?: number
          isEnabled?: boolean
          financeSectionFilter?: string | null
        }
      ) => ipcRenderer.invoke('sources:update', id, data)
    },
  // ── Detail content (on-demand fetch + cache) ───────────
    detail: {
      getContent: (briefingId: number) =>
        ipcRenderer.invoke('detail:getContent', briefingId) as Promise<{
          content: string | null
          status: 'OK' | 'NO_DETAIL_SELECTOR' | 'FETCH_ERROR' | 'PARSER_ERROR' | 'NO_MATCH'
          error?: string
        }>
    },
  // ── Cache management ───────────────────────────────────
    cache: {
      getStats: () =>
        ipcRenderer.invoke('cache:getStats') as Promise<{ count: number; estimatedBytes: number }>,
      clear: (range: 'all' | '1month' | '3months' | '1year') =>
        ipcRenderer.invoke('cache:clear', range) as Promise<number>
    },
  // ── Scan ───────────────────────────────────────────────
    scan: {
      getStatus: () => ipcRenderer.invoke('scan:getStatus'),
      triggerManual: () => ipcRenderer.invoke('scan:triggerManual'),
      stop: () => ipcRenderer.invoke('scan:stop')
    },
  // ── Archive ────────────────────────────────────────────
    archive: {
      listDates: (limit?: number) => ipcRenderer.invoke('archive:listDates', limit),
      getDate: (date: string) => ipcRenderer.invoke('archive:getDate', date)
    },
}
