import type { StateCreator } from 'zustand'
import type { AppState, BriefingSlice, ScanProgressRow } from '../types'

const PAGE_SIZE = 100

export const createBriefingSlice: StateCreator<AppState, [], [], BriefingSlice> = (set, get) => ({
  briefings: [],
  totalCount: 0,
  unreadCount: 0,
  briefingSourceStats: [],
  isLoadingBriefings: false,
  selectedDate: null,
  selectedRating: null,
  selectedSourceId: null,
  publicationTimeScope: 'all',
  searchQuery: '',
  scanStatus: null,
  isScanning: false,
  archiveDates: [],
  sources: [],
  settings: null,
  catchUpMessage: null,
  selectedBriefingId: null,
  briefingDeepLinkId: null,
  currentPage: 1,
  scanProgressModal: { isOpen: false, rows: [] },

  loadBriefings: async (options) => {
    set({ isLoadingBriefings: true, currentPage: 1 })
    try {
      const { selectedDate, selectedRating, selectedSourceId, publicationTimeScope, searchQuery } = get()
      const result = await window.api.briefings.list({
        date: options?.date ?? selectedDate ?? undefined,
        impactRating: options?.impactRating ?? selectedRating ?? undefined,
        sourceId: options?.sourceId ?? selectedSourceId ?? undefined,
        publicationTimeScope: options?.publicationTimeScope ?? publicationTimeScope,
        search: (options?.search ?? searchQuery) || undefined,
        limit: PAGE_SIZE,
        offset: 0,
      })
      set({
        briefings: result.items,
        totalCount: result.total,
        unreadCount: result.unreadCount,
        briefingSourceStats: result.sourceStats,
        isLoadingBriefings: false,
      })
    } catch (err) {
      console.error('Failed to load briefings:', err)
      set({ isLoadingBriefings: false })
    }
  },

  goToPage: async (page) => {
    const { selectedDate, selectedRating, selectedSourceId, publicationTimeScope, searchQuery, totalCount } = get()
    const totalPages = Math.ceil(totalCount / PAGE_SIZE)
    if (page < 1 || page > totalPages) return
    set({ isLoadingBriefings: true, currentPage: page, selectedBriefingId: null, briefingDeepLinkId: null })
    try {
      const result = await window.api.briefings.list({
        date: selectedDate ?? undefined,
        impactRating: selectedRating ?? undefined,
        sourceId: selectedSourceId ?? undefined,
        publicationTimeScope,
        search: searchQuery || undefined,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      })
      set({
        briefings: result.items,
        totalCount: result.total,
        unreadCount: result.unreadCount,
        briefingSourceStats: result.sourceStats,
        isLoadingBriefings: false,
      })
    } catch {
      set({ isLoadingBriefings: false })
    }
  },

  loadMoreBriefings: async () => {
    const { briefings, totalCount, selectedDate, selectedRating, selectedSourceId, publicationTimeScope, searchQuery } =
      get()
    if (briefings.length >= totalCount) return

    set({ isLoadingBriefings: true })
    try {
      const result = await window.api.briefings.list({
        date: selectedDate ?? undefined,
        impactRating: selectedRating ?? undefined,
        sourceId: selectedSourceId ?? undefined,
        publicationTimeScope,
        search: searchQuery || undefined,
        limit: PAGE_SIZE,
        offset: briefings.length,
      })
      set({
        briefings: [...briefings, ...result.items],
        briefingSourceStats: result.sourceStats,
        isLoadingBriefings: false,
      })
    } catch {
      set({ isLoadingBriefings: false })
    }
  },

  markRead: async (id) => {
    await window.api.briefings.markRead(id)
    set((state) => ({
      briefings: state.briefings.map((b) => (b.id === id ? { ...b, isRead: true, readAt: Date.now() } : b)),
      unreadCount: Math.max(0, state.unreadCount - (state.briefings.some((b) => b.id === id && !b.isRead) ? 1 : 0)),
    }))
    get().loadArchiveDates()
  },

  markAllRead: async () => {
    const { selectedDate, selectedRating, selectedSourceId, publicationTimeScope, searchQuery } = get()
    await window.api.briefings.markAllRead({
      date: selectedDate ?? undefined,
      impactRating: selectedRating ?? undefined,
      sourceId: selectedSourceId ?? undefined,
      publicationTimeScope,
      search: searchQuery || undefined,
    })
    set((state) => ({
      briefings: state.briefings.map((b) => ({ ...b, isRead: true })),
      unreadCount: 0,
    }))
    await Promise.all([get().loadBriefings(), get().loadArchiveDates()])
  },

  setFilter: (filter) => {
    set({ ...filter, selectedBriefingId: null, briefingDeepLinkId: null })
    get().loadBriefings()
  },

  loadScanStatus: async () => {
    const status = await window.api.scan.getStatus()
    set({ scanStatus: status, isScanning: status.isScanning })
  },

  triggerManualScan: async () => {
    get().openScanProgressModal(get().sources)
    set({ isScanning: true })
    window.api.scan
      .triggerManual()
      .catch((err) => console.error('Manual scan failed:', err))
      .finally(() => {
        set({ isScanning: false })
        get().loadScanStatus()
        get().loadBriefings()
        get().loadArchiveDates()
      })
  },

  loadArchiveDates: async () => {
    const dates = await window.api.archive.listDates(90)
    set({ archiveDates: dates })
  },

  loadSources: async () => {
    const sources = await window.api.sources.list()
    set({ sources })
  },

  loadSettings: async () => {
    const settings = await window.api.settings.get()
    set({ settings })
  },

  updateSettings: async (data) => {
    const updated = await window.api.settings.update(data)
    set({ settings: updated })
  },

  selectBriefing: (id) => {
    set({ selectedBriefingId: id, briefingDeepLinkId: null })
    if (id !== null) {
      void get().markRead(id)
    }
  },

  navigateToBriefing: (id) => {
    if (!Number.isSafeInteger(id) || id <= 0) return
    set({
      activeTab: 'feed',
      selectedBriefingId: id,
      briefingDeepLinkId: id,
      selectedDate: null,
      selectedRating: null,
      selectedSourceId: null,
      publicationTimeScope: 'all',
      searchQuery: '',
    })
    void get().loadBriefings()
    void get().markRead(id)
  },

  clearBriefingDeepLink: () => set({ briefingDeepLinkId: null }),

  setCatchUpMessage: (msg) => set({ catchUpMessage: msg }),

  handleNewBriefings: () => {
    get().loadBriefings()
    get().loadArchiveDates()
    get().loadScanStatus()
  },

  openScanProgressModal: (sources) => {
    const rows: ScanProgressRow[] = sources
      .filter((s) => s.isEnabled)
      .map((s) => ({
        sourceId: s.id,
        sourceName: s.nameCN,
        url: s.feedUrl ?? s.url,
        status: 'PENDING',
        newCount: 0,
      }))
    set({ scanProgressModal: { isOpen: true, rows } })
  },

  closeScanProgressModal: () => {
    set((state) => ({ scanProgressModal: { ...state.scanProgressModal, isOpen: false } }))
  },

  updateSourceProgress: (row) => {
    set((state) => ({
      scanProgressModal: {
        ...state.scanProgressModal,
        rows: state.scanProgressModal.rows.map((r) =>
          r.sourceId === row.sourceId
            ? { ...r, status: row.status, newCount: row.newCount, error: row.error }
            : r,
        ),
      },
    }))
  },
})
