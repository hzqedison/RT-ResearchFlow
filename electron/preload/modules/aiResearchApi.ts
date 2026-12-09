import { ipcRenderer } from 'electron'
import type {
  AiEvaluationCaseResultRecord,
  AiEvaluationConfiguredTarget,
  AiEvaluationRunDetail,
  AiEvaluationRunRecord,
  IpcRendererEvent,
  ResearchAccessApiResult,
  ResearchAccessAuditRequest,
  ResearchAccessAuditView,
  ResearchAccessCreateRequest,
  ResearchAccessCredentialDelivery,
  ResearchAccessProfileOperationRequest,
  ResearchAccessUpdateRequest,
  ResearchAccessWorkbench,
  ResearchAgentDeleteResponse,
  ResearchAgentDetailResponse,
  ResearchAgentDirectPreflightRequest,
  ResearchAgentListResponse,
  ResearchAgentMutationRequest,
  ResearchAgentMutationResponse,
  ResearchAgentPreflightResponse,
  ResearchAgentRetryRequest,
  ResearchAgentRetryResponse,
  ResearchAgentRunnerProgress,
  ResearchAgentStartDirectRequest,
  ResearchAgentStartDirectResponse,
  ResearchAgentStartRequest,
  ResearchAgentStartResponse,
  ResearchAgentStartReviewRequest,
  ResearchAgentStartReviewResponse,
  ResearchEvidenceCompareRequest,
  ResearchEvidenceCompareResponse,
  ResearchEvidenceStartDiscussionRequest,
  ResearchEvidenceStartDiscussionResponse,
} from '../types'

export const aiResearchApi = {
  // ── AI Config & Analysis ────────────────────────────────
    ai: {
      getConfig: () => ipcRenderer.invoke('ai:getConfig'),
      saveConfig: (data: {
        provider?: string
        model?: string
        apiKey?: string
        baseUrl?: string
        presetPrompt?: string
        triggerRating?: string
        maxArticlesPerBatch?: number
        maxContentCharsPerArticle?: number
        maxArticleAgeDays?: number | null
        autoCleanupDays?: number | null
        trendForecastPrompt?: string | null
        trendForecastMorrowPrompt?: string | null
        maxForecastsPerStock?: number
        providerPriority?: string[]
        multiModelProviders?: string[]
        maxForecastComparison?: number
        selectedSkills?: string[]
        customSkillPaths?: string[]
        skillsForTrend?: boolean
        maxSkillChars?: number
        providerConfig?: {
          provider: string
          model?: string
          apiKey?: string
          clearApiKey?: boolean
          baseUrl?: string
          maxTokens?: number
          presetPrompt?: string
          trendForecastPrompt?: string
          trendForecastMorrowPrompt?: string
        }
      }) => ipcRenderer.invoke('ai:saveConfig', data),
      analyze: (data: {
        briefingIds?: number[]
        articleUrls?: string[]
        scanRunId: number | null
        briefingId?: number
      }) => ipcRenderer.invoke('ai:analyze', data),
      listSessions: () => ipcRenderer.invoke('ai:listSessions'),
      getSession: (id: number) => ipcRenderer.invoke('ai:getSession', { id }),
      generateStructuredResult: (sessionId: number, force?: boolean) =>
        ipcRenderer.invoke('ai:generateStructuredResult', { sessionId, force }),
      recoverCandidates: (sessionId: number) =>
        ipcRenderer.invoke('ai:recoverCandidates', { sessionId }) as Promise<{
          ok: boolean
          recovered?: boolean
          stockCodes?: string[]
          response?: string
          code?: string
          message?: string
        }>,
      deleteAllSessions: (includeResearchDiscussions = false) =>
        ipcRenderer.invoke('ai:deleteAllSessions', { includeResearchDiscussions }),
      deleteSession: (id: number, confirmResearchDiscussion = false) =>
        ipcRenderer.invoke('ai:deleteSession', { id, confirmResearchDiscussion }),
      cleanupOldSessions: (olderThanDays: number, dryRun: boolean) =>
        ipcRenderer.invoke('ai:cleanupOldSessions', { olderThanDays, dryRun }),
      triggerRound2: (sessionId: number) => ipcRenderer.invoke('ai:triggerRound2', { sessionId }),
      followUp: (sessionId: number, message: string) =>
        ipcRenderer.invoke('ai:followUp', { sessionId, message }),
      startResearchDiscussion: (payload: {
        requestId: string
        origin: { type: 'daily_review' | 'weekly_review' | 'decision_signal' | 'judgment' | 'industry_research' | 'briefing' | 'manual'; id: string | null }
        projectId?: string | null
        initialQuestion?: string
        mode?: 'continue_or_create' | 'new'
        returnTarget: { tab: string; subTab?: string; entityId?: string; stateKey?: string; scrollTop?: number }
      }) => ipcRenderer.invoke('ai:startResearchDiscussion', payload),
      updateResearchDiscussionContext: (payload: {
        requestId: string
        sessionId: number
        includedContextKeys: string[]
      }) => ipcRenderer.invoke('ai:updateResearchDiscussionContext', payload),
      listResearchDiscussions: (payload: {
        origin?: { type: 'daily_review' | 'weekly_review' | 'decision_signal' | 'judgment' | 'industry_research' | 'briefing' | 'manual'; id: string | null }
        projectId?: string
        status?: 'active' | 'changes_ready' | 'partially_applied' | 'applied' | 'archived'
        offset?: number
        limit?: number
      }) => ipcRenderer.invoke('ai:listResearchDiscussions', payload),
      onAnalyzeProgress: (
        listener: (data: {
          step: 'fetching' | 'callingRound1' | 'parsingStocks' | 'recoveringCandidates' | 'fetchingPrices' | 'callingRound2' | 'saving' | 'done' | 'error'
          current?: number
          total?: number
          usages?: {
            round1?: { provider: string; model: string; maxTokens?: number | null; finishReason?: string | null; inputTokens?: number | null; outputTokens?: number | null; totalTokens?: number | null }
            candidateRecovery?: { provider: string; model: string; maxTokens?: number | null; finishReason?: string | null; inputTokens?: number | null; outputTokens?: number | null; totalTokens?: number | null }
            round2?: { provider: string; model: string; maxTokens?: number | null; finishReason?: string | null; inputTokens?: number | null; outputTokens?: number | null; totalTokens?: number | null }
          }
        }) => void
      ) => {
        ipcRenderer.on('ai:analyzeProgress', (_event, data) => listener(data))
        return () => { ipcRenderer.removeAllListeners('ai:analyzeProgress') }
      },
      onTushareNotConfigured: (listener: (data: { stockCodes: string[] }) => void) => {
        ipcRenderer.on('ai:tushareNotConfigured', (_event, data) => listener(data))
        return () => { ipcRenderer.removeAllListeners('ai:tushareNotConfigured') }
      },
      predictTrendToday: (stockCode: string, provider?: string, providers?: string[]) =>
        ipcRenderer.invoke('ai:predictTrendToday', { stockCode, provider, providers }),
      predictTrendMorrow: (stockCode: string, providers?: string[]) =>
        ipcRenderer.invoke('ai:predictTrendMorrow', { stockCode, providers }),
      reviseTrendForecast: (payload: { forecastId: number; stockCode: string; userFeedback: string; providers?: string[] }) =>
        ipcRenderer.invoke('ai:reviseTrendForecast', payload),
      clearForecast: (stockCode: string) =>
        ipcRenderer.invoke('ai:clearForecast', { stockCode }),
      getPredictionCache: (stockCode: string) =>
        ipcRenderer.invoke('ai:getPredictionCache', { stockCode }),
      listForecasts: (stockCode: string) =>
        ipcRenderer.invoke('ai:listForecasts', { stockCode }),
      getForecast: (id: number) =>
        ipcRenderer.invoke('ai:getForecast', { id }),
      deleteForecast: (id: number) =>
        ipcRenderer.invoke('ai:deleteForecast', { id }),
      deleteAllForecasts: (stockCode: string) =>
        ipcRenderer.invoke('ai:deleteAllForecasts', { stockCode })
    },
  // FR-248: AI 研判评测集
    aiEvaluation: {
      getWorkbench: () => ipcRenderer.invoke('aiEvaluation:getWorkbench') as Promise<
        | {
            ok: true
            data: {
              suite: {
                id: string
                version: string
                fingerprint: string
                callCount: number
                cases: Array<{
                  id: string
                  title: string
                  kind: 'round1' | 'round2'
                  purpose: string
                }>
                dimensionWeights: Record<'candidateMapping' | 'directionAccuracy' | 'evidenceDiscipline' | 'marketGrounding' | 'compliance', number>
              }
              targets: AiEvaluationConfiguredTarget[]
              activeRun: AiEvaluationRunRecord | null
              runs: AiEvaluationRunRecord[]
            }
          }
        | { ok: false; error: string; message: string }
      >,
      startRun: (provider: string) => ipcRenderer.invoke('aiEvaluation:startRun', { provider }) as Promise<
        | { ok: true; data: { runId: number; status: 'running'; totalCases: number } }
        | { ok: false; error: string; message: string }
      >,
      getRun: (runId: number) => ipcRenderer.invoke('aiEvaluation:getRun', { runId }) as Promise<
        | { ok: true; data: AiEvaluationRunDetail & { cases: AiEvaluationCaseResultRecord[] } }
        | { ok: false; error: string; message: string }
      >,
    },
  // ── Skills (Analysis Frameworks) ─────────────────────────
    skill: {
      list: () => ipcRenderer.invoke('skill:list') as Promise<Array<{
        skillId: string
        name: string
        description: string
        version: string
        source: 'builtin' | 'custom'
        dirPath: string
        contentLength: number
        contentHash: string
        ruleVersion: string
        integrity: 'complete' | 'invalid' | 'conflict'
        conflictPaths?: string[]
      }>>,
      getContent: (skillId: string) => ipcRenderer.invoke('skill:getContent', { skillId }),
      addCustomPath: (dirPath: string) => ipcRenderer.invoke('skill:addCustomPath', { dirPath }) as Promise<{
        skills?: Array<{
          skillId: string
          name: string
          description: string
          version: string
          source: 'builtin' | 'custom'
          dirPath: string
          contentLength: number
          contentHash: string
          ruleVersion: string
          integrity: 'complete' | 'invalid' | 'conflict'
          conflictPaths?: string[]
        }>
        error?: { code: string; message: string }
      }>,
      removeCustomPath: (dirPath: string) => ipcRenderer.invoke('skill:removeCustomPath', { dirPath }),
      reload: () => ipcRenderer.invoke('skill:reload')
    },
  researchEvidence: {
      compareSnapshot: (payload: ResearchEvidenceCompareRequest) => (
        ipcRenderer.invoke('researchEvidence:compareSnapshot', payload) as Promise<ResearchEvidenceCompareResponse>
      ),
      startDiscussion: (payload: ResearchEvidenceStartDiscussionRequest) => (
        ipcRenderer.invoke('researchEvidence:startDiscussion', payload) as Promise<ResearchEvidenceStartDiscussionResponse>
      ),
    },
  researchAgent: {
      preflight: (sessionId: number) => (
        ipcRenderer.invoke('researchAgent:preflight', { sessionId }) as Promise<ResearchAgentPreflightResponse>
      ),
      preflightDirect: (payload: ResearchAgentDirectPreflightRequest = {}) => (
        ipcRenderer.invoke('researchAgent:preflightDirect', payload) as Promise<ResearchAgentPreflightResponse>
      ),
      startRun: (payload: ResearchAgentStartRequest) => (
        ipcRenderer.invoke('researchAgent:startRun', payload) as Promise<ResearchAgentStartResponse>
      ),
      startDirect: (payload: ResearchAgentStartDirectRequest) => (
        ipcRenderer.invoke('researchAgent:startDirect', payload) as Promise<ResearchAgentStartDirectResponse>
      ),
      startReview: (payload: ResearchAgentStartReviewRequest) => (
        ipcRenderer.invoke('researchAgent:startReview', payload) as Promise<ResearchAgentStartReviewResponse>
      ),
      listRuns: (sessionId?: number | null) => (
        ipcRenderer.invoke('researchAgent:listRuns', { sessionId: sessionId ?? null }) as Promise<ResearchAgentListResponse>
      ),
      getRun: (runId: string) => (
        ipcRenderer.invoke('researchAgent:getRun', { runId }) as Promise<ResearchAgentDetailResponse>
      ),
      cancelRun: (payload: ResearchAgentMutationRequest) => (
        ipcRenderer.invoke('researchAgent:cancelRun', payload) as Promise<ResearchAgentMutationResponse>
      ),
      resumeRun: (payload: ResearchAgentMutationRequest) => (
        ipcRenderer.invoke('researchAgent:resumeRun', payload) as Promise<ResearchAgentMutationResponse>
      ),
      retryRun: (payload: ResearchAgentRetryRequest) => (
        ipcRenderer.invoke('researchAgent:retryRun', payload) as Promise<ResearchAgentRetryResponse>
      ),
      deleteRun: (payload: ResearchAgentMutationRequest) => (
        ipcRenderer.invoke('researchAgent:deleteRun', payload) as Promise<ResearchAgentDeleteResponse>
      ),
      onProgress: (listener: (event: ResearchAgentRunnerProgress) => void) => {
        const wrapped = (_event: IpcRendererEvent, data: ResearchAgentRunnerProgress) => listener(data)
        ipcRenderer.on('researchAgent:progress', wrapped)
        return () => { ipcRenderer.removeListener('researchAgent:progress', wrapped) }
      },
    },
  researchAccess: {
      getWorkbench: () => ipcRenderer.invoke('researchAccess:getWorkbench') as Promise<ResearchAccessApiResult<ResearchAccessWorkbench>>,
      createProfile: (payload: ResearchAccessCreateRequest) =>
        ipcRenderer.invoke('researchAccess:createProfile', payload) as Promise<ResearchAccessApiResult<ResearchAccessCredentialDelivery>>,
      updateProfile: (payload: ResearchAccessUpdateRequest) =>
        ipcRenderer.invoke('researchAccess:updateProfile', payload) as Promise<ResearchAccessApiResult<ResearchAccessWorkbench['profiles'][number]>>,
      rotateCredential: (payload: ResearchAccessProfileOperationRequest) =>
        ipcRenderer.invoke('researchAccess:rotateCredential', payload) as Promise<ResearchAccessApiResult<ResearchAccessCredentialDelivery>>,
      revokeProfile: (payload: ResearchAccessProfileOperationRequest) =>
        ipcRenderer.invoke('researchAccess:revokeProfile', payload) as Promise<ResearchAccessApiResult<ResearchAccessWorkbench['profiles'][number]>>,
      listAudit: (payload: ResearchAccessAuditRequest = {}) =>
        ipcRenderer.invoke('researchAccess:listAudit', payload) as Promise<ResearchAccessApiResult<{ items: ResearchAccessAuditView[]; nextCursor: number | null }>>,
    },
  // ── FR-171: 产业链传导分析 ─────────────────────────────
    supplyChain: {
      /** 分析文本，返回传导图谱 */
      analyze: (text: string) =>
        ipcRenderer.invoke('supplyChain:analyze', { text }) as Promise<{
          ok: boolean
          data?: {
            hitConcepts: string[]
            chainGroup: string
            matchedBy: 'local' | 'alias' | 'llm' | 'mixed' | 'none'
            attribution?: {
              chainGroups: Array<{
                chainGroup: string
                confidence: number
                direction: 'positive' | 'negative' | 'neutral' | 'mixed'
                reason: string
              }>
              affectedNodes: Array<{
                concept: string
                chainGroup: string
                role: 'direct' | 'upstream' | 'downstream' | 'related'
                confidence: number
                reason: string
              }>
              eventType: 'policy' | 'price' | 'supply_demand' | 'order' | 'tech' | 'export_control' | 'earnings' | 'market' | 'other'
              matchedBy: 'local' | 'alias' | 'llm' | 'mixed' | 'none'
            }
            recommendedStocks?: Array<{
              tsCode: string
              stockName: string
              chainGroup: string
              concepts: string[]
              rankScore: number
              leaderScore: number | null
              relevanceScore: number
              signalBoost: number
              todayChange: number | null
              amount: number | null
              reasons: string[]
              source: Array<'default' | 'kpl' | 'ths' | 'dc' | 'watchlist' | 'trend' | 'portfolio' | 'decision'>
            }>
            nodes: Array<{
              concept: string
              chainGroup: string
              distance: number
              isHit: boolean
              stocks: Array<{ stockCode: string; stockName: string; hotNum: number | null; todayChange: number | null }>
            }>
            edges: Array<{
              id: number
              upstreamConcept: string
              downstreamConcept: string
              relationLabel: string
              chainGroup: string
              sortOrder: number
              isEnabled: number
            }>
            stocks: Record<string, Array<{ stockCode: string; stockName: string; hotNum: number | null; todayChange: number | null }>>
          }
          code?: string
          message?: string
        }>,
      /** 获取所有边（含禁用，用于管理界面） */
      getEdges: () =>
        ipcRenderer.invoke('supplyChain:getEdges') as Promise<{
          ok: boolean
          data?: Array<{
            id: number
            upstreamConcept: string
            downstreamConcept: string
            relationLabel: string
            chainGroup: string
            sortOrder: number
            isEnabled: number
          }>
          code?: string
        }>,
      /** 写入或更新一条边 */
      saveEdge: (edge: {
        id?: number
        upstreamConcept: string
        downstreamConcept: string
        relationLabel?: string
        chainGroup?: string
        sortOrder?: number
        isEnabled?: number | boolean
      }) =>
        ipcRenderer.invoke('supplyChain:saveEdge', { edge }) as Promise<{
          ok: boolean
          data?: { id: number }
          code?: string
          message?: string
        }>,
      /** 删除一条边 */
      deleteEdge: (id: number) =>
        ipcRenderer.invoke('supplyChain:deleteEdge', { id }) as Promise<{
          ok: boolean
          code?: string
          message?: string
        }>,
      /** 获取所有产业链组名（去重） */
      getChainGroups: () =>
        ipcRenderer.invoke('supplyChain:getChainGroups') as Promise<{
          ok: boolean
          data?: string[]
          code?: string
        }>,
    },
  // ── FR-230: 产业研究事实层 ─────────────────────────────
    industryResearch: {
      listProjects: (options: {
        status?: 'draft' | 'active' | 'review_due' | 'archived'
        query?: string
        limit?: number
        offset?: number
        includeArchived?: boolean
      } = {}) => ipcRenderer.invoke('industryResearch:listProjects', options),
      getProject: (projectId: string) => ipcRenderer.invoke('industryResearch:getProject', { projectId }),
      createProject: (payload: object) => ipcRenderer.invoke('industryResearch:createProject', payload),
      updateProject: (projectId: string, patch: object) =>
        ipcRenderer.invoke('industryResearch:updateProject', { projectId, patch }),
      archiveProject: (projectId: string) => ipcRenderer.invoke('industryResearch:archiveProject', { projectId }),
      deleteProject: (projectId: string) => ipcRenderer.invoke('industryResearch:deleteProject', { projectId }),
      purgeProjects: (payload: { projectIds?: string[]; all?: boolean }) =>
        ipcRenderer.invoke('industryResearch:purgeProjects', payload),
      getGraph: (projectId: string) => ipcRenderer.invoke('industryResearch:getGraph', { projectId }),
      saveGraph: (payload: { projectId: string; nodes: unknown[]; edges: unknown[]; expectedUpdatedAt: number }) =>
        ipcRenderer.invoke('industryResearch:saveGraph', payload),
      listEvidence: (projectId: string) => ipcRenderer.invoke('industryResearch:listEvidence', { projectId }),
      saveEvidence: (projectId: string, evidence: Record<string, unknown>) =>
        ipcRenderer.invoke('industryResearch:saveEvidence', { projectId, evidence }),
      listHypotheses: (projectId: string) => ipcRenderer.invoke('industryResearch:listHypotheses', { projectId }),
      saveHypothesis: (projectId: string, hypothesis: Record<string, unknown>) =>
        ipcRenderer.invoke('industryResearch:saveHypothesis', { projectId, hypothesis }),
      updateHypothesisStatus: (payload: { projectId: string; hypothesisId: string; status: string; reason: string; evidenceIds?: string[] }) =>
        ipcRenderer.invoke('industryResearch:updateHypothesisStatus', payload),
      getReport: (projectId: string) => ipcRenderer.invoke('industryResearch:getReport', { projectId }),
      listCompanies: (projectId: string) => ipcRenderer.invoke('industryResearch:listCompanies', { projectId }),
      saveCompany: (projectId: string, company: Record<string, unknown>) =>
        ipcRenderer.invoke('industryResearch:saveCompany', { projectId, company }),
      listBusinessExposure: (projectId: string, companyId?: string) =>
        ipcRenderer.invoke('industryResearch:listBusinessExposure', { projectId, companyId }),
      saveBusinessExposure: (projectId: string, exposure: Record<string, unknown>) =>
        ipcRenderer.invoke('industryResearch:saveBusinessExposure', { projectId, exposure }),
      listDisclosureEvidence: (projectId: string, companyId: string) =>
        ipcRenderer.invoke('industryResearch:listDisclosureEvidence', { projectId, companyId }),
      saveDisclosureEvidence: (projectId: string, companyId: string, evidence: {
        id: string
        title: string
        sourceUrl: string
        publishedDate?: string | null
        actualPublishedDate?: string | null
        excerpt?: string | null
        primarySourceConfirmed: boolean
      }) => ipcRenderer.invoke('industryResearch:saveDisclosureEvidence', { projectId, companyId, evidence }),
      syncCompanyFinancials: (payload: {
        projectId: string
        companyId: string
        securityId: string
        tsCode: string
        datasets: Array<'income' | 'balancesheet' | 'cashflow' | 'fina_indicator' | 'fina_audit' | 'forecast' | 'express' | 'disclosure_date' | 'fina_mainbz'>
      }) => ipcRenderer.invoke('industryResearch:syncCompanyFinancials', payload),
      getFinancialTimeline: (payload: {
        companyId: string
        securityId?: string
        datasets?: Array<'income' | 'balancesheet' | 'cashflow' | 'fina_indicator' | 'fina_audit' | 'forecast' | 'express' | 'disclosure_date' | 'fina_mainbz'>
        fromAnnouncementDate?: string
        toAnnouncementDate?: string
      }) => ipcRenderer.invoke('industryResearch:getFinancialTimeline', payload),
      getFinancialValidation: (projectId: string, companyId: string) =>
        ipcRenderer.invoke('industryResearch:getFinancialValidation', { projectId, companyId }),
      saveProfitBridge: (payload: {
        projectId: string
        companyId: string
        bridge: Record<string, unknown>
        expectedUpdatedAt: number | null
      }) => ipcRenderer.invoke('industryResearch:saveProfitBridge', payload),
      getProfitBridge: (projectId: string, companyId: string, bridgeKey: string) =>
        ipcRenderer.invoke('industryResearch:getProfitBridge', { projectId, companyId, bridgeKey }),
      getFinancialSyncStatus: (companyId: string) =>
        ipcRenderer.invoke('industryResearch:getFinancialSyncStatus', { companyId }),
      getWebSearchConfig: () => ipcRenderer.invoke('industryResearch:getWebSearchConfig'),
      saveWebSearchConfig: (payload: {
        providerId: 'tavily' | 'bing' | 'custom_openai_compatible_search'
        enabled: boolean
        apiKey?: string | null
        baseUrl?: string | null
      }) => ipcRenderer.invoke('industryResearch:saveWebSearchConfig', payload),
      validateWebSearchConfig: () => ipcRenderer.invoke('industryResearch:validateWebSearchConfig'),
      listEvidenceCandidates: (projectId: string, runId?: string) =>
        ipcRenderer.invoke('industryResearch:listEvidenceCandidates', { projectId, runId }),
      confirmEvidenceCandidate: (projectId: string, candidateId: string, action: 'confirm' | 'reject') =>
        ipcRenderer.invoke('industryResearch:confirmEvidenceCandidate', { projectId, candidateId, action }),
      startGeneration: (payload: Record<string, unknown>) =>
        ipcRenderer.invoke('industryResearch:startGeneration', payload),
      getGenerationRun: (projectId: string, runId?: string) =>
        ipcRenderer.invoke('industryResearch:getGenerationRun', { projectId, runId }),
      cancelGeneration: (projectId: string, runId: string) =>
        ipcRenderer.invoke('industryResearch:cancelGeneration', { projectId, runId }),
      continueFinancialCollection: (projectId: string, runId: string) =>
        ipcRenderer.invoke('industryResearch:continueFinancialCollection', { projectId, runId }),
      expandCompanyCandidates: (projectId: string, runId: string) =>
        ipcRenderer.invoke('industryResearch:expandCompanyCandidates', { projectId, runId }),
      retryGenerationStage: (projectId: string, runId: string, stage?: string) =>
        ipcRenderer.invoke('industryResearch:retryGenerationStage', { projectId, runId, stage }),
      resolveCompanyCandidate: (payload: {
        projectId: string
        runId: string
        candidateId: string
        action: 'accept' | 'exclude'
        securityTsCode?: string | null
        exclusionReason?: string | null
      }) => ipcRenderer.invoke('industryResearch:resolveCompanyCandidate', payload),
      prepareDiscussionChanges: (payload: {
        requestId: string
        sessionId: number
        throughMessageIndex: number
        projectId?: string | null
        baseSnapshotId?: string | null
      }) => ipcRenderer.invoke('industryResearch:prepareDiscussionChanges', payload),
      listChangeSets: (payload: {
        sessionId?: number
        projectId?: string
        batchId?: string
        status?: 'pending' | 'accepted' | 'rejected' | 'deferred' | 'superseded' | 'conflicted' | 'invalid'
        offset?: number
        limit?: number
      }) => ipcRenderer.invoke('industryResearch:listChangeSets', payload),
      listChangeCandidates: (payload: {
        changeSetId: string
        status?: 'pending' | 'accepted' | 'rejected' | 'superseded' | 'conflicted' | 'invalid'
        kind?: 'project' | 'node' | 'edge' | 'evidence' | 'hypothesis' | 'hypothesis_event' | 'company' | 'company_exposure' | 'follow_up'
        offset?: number
        limit?: number
      }) => ipcRenderer.invoke('industryResearch:listChangeCandidates', payload),
      resolveChangeSets: (payload: {
        requestId: string
        batchId: string
        changeSetIds: string[]
        action: 'accept' | 'reject' | 'defer'
        reason?: string
        userEdits?: Array<{ changeSetId: string; title?: string; summary?: string; payloadPatch?: unknown }>
        target?:
          | { mode: 'existing'; projectId: string }
          | { mode: 'create'; project: { title: string; industry: string; product: string; region: string; timeHorizon: string; purpose: 'learning' | 'strategy' | 'investment'; depth: 'quick' | 'standard' | 'deep' } }
        expectedGraphUpdatedAt?: number
        expectedSnapshotId?: string | null
        factConfirmations?: Array<{ candidateId: string; primarySourceConfirmed: true; confirmedBy: 'human'; originalSourceUrl: string }>
      }) => ipcRenderer.invoke('industryResearch:resolveChangeSets', payload),
      importCandidateArchive: (payload: {
        requestId: string
        projectId?: string
        archiveType: string
        dryRun?: boolean
      }) => ipcRenderer.invoke('industryResearch:importCandidateArchive', payload),
      listSnapshots: (payload: { projectId: string; offset?: number; limit?: number }) =>
        ipcRenderer.invoke('industryResearch:listSnapshots', payload),
      getSnapshot: (payload: { projectId: string; snapshotId: string }) =>
        ipcRenderer.invoke('industryResearch:getSnapshot', payload),
      getDecisionWorkbench: (payload: {
        projectId: string
        companyId?: string | null
        securityId?: string | null
        valuationDate?: string | null
      }) => ipcRenderer.invoke('industryResearch:getDecisionWorkbench', payload),
      syncMarketData: (payload: {
        projectId: string
        companyId: string
        securityId: string
        requestId: string
        valuationDate?: string | null
      }) => ipcRenderer.invoke('industryResearch:syncMarketData', payload),
      previewValuation: (payload: {
        projectId: string
        companyId: string
        securityId: string
        valuationDate: string
        valuationMethod: 'pe' | 'pb_roe' | 'ev_ebitda' | 'dcf' | 'sotp' | 'nav'
        scenarios: Array<{
          name: 'bear' | 'base' | 'bull'
          weightPct: number | null
          inputs: Record<string, {
            value: number | null
            unit: string
            sourceKind: 'fact' | 'assumption'
            factId?: string | null
            note?: string | null
          }>
          factIds?: string[]
        }>
        marketFingerprint: string
      }) => ipcRenderer.invoke('industryResearch:previewValuation', payload),
      captureValuationSnapshot: (payload: {
        projectId: string
        companyId: string
        securityId: string
        requestId: string
        scenarioSetVersionId: string
        valuationDate: string
        marketFingerprint: string
      }) => ipcRenderer.invoke('industryResearch:captureValuationSnapshot', payload),
      getSkillAdoption: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:getSkillAdoption', { projectId }),
      adoptSkillVersion: (payload: {
        projectId: string
        requestId: string
        targetContentHash: string
        migrationNote: string
        expectedUpdatedAt: number
      }) => ipcRenderer.invoke('industryResearch:adoptSkillVersion', payload),
      listWorkItems: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:listWorkItems', { projectId }),
      saveWorkItem: (payload: {
        projectId: string
        requestId: string
        workItemId: string
        expectedVersion: number
        question: string
        effort: 'quick_pass' | 'standard_validation' | 'deep_research'
        conclusionSensitivity: 'low' | 'medium' | 'high'
        evidenceUncertainty: 'low' | 'medium' | 'high'
        changeVelocity: 'low' | 'medium' | 'high'
        stopReason?: string | null
        nextTriggerMetric?: string | null
        affectedObjectIds: string[]
        status: 'open' | 'blocked' | 'completed' | 'stopped'
      }) => ipcRenderer.invoke('industryResearch:saveWorkItem', payload),
      listScenarios: (projectId: string, companyId?: string | null) =>
        ipcRenderer.invoke('industryResearch:listScenarios', { projectId, companyId }),
      saveScenarioSet: (payload: {
        projectId: string
        companyId?: string | null
        requestId: string
        scenarioSetId: string
        expectedVersion: number
        dataAsOf: string
        valuationDate?: string | null
        valuationMethod?: 'pe' | 'pb_roe' | 'ev_ebitda' | 'dcf' | 'sotp' | 'nav' | null
        methodologyVersion?: string | null
        scenarios: Array<{
          name: 'bear' | 'base' | 'bull'
          weightPct: number | null
          assumptions: Record<string, number | string | null>
          valuationInputs?: Record<string, {
            value: number | null
            unit: string
            sourceKind: 'fact' | 'assumption'
            factId?: string | null
            note?: string | null
          }>
          factIds: string[]
        }>
      }) => ipcRenderer.invoke('industryResearch:saveScenarioSet', payload),
      listDecisions: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:listDecisions', { projectId }),
      appendDecisionEvent: (payload: {
        projectId: string
        companyId?: string | null
        requestId: string
        decisionId: string
        expectedLastEventId: string | null
        eventType: 'created' | 'maintained' | 'upgraded' | 'downgraded' | 'invalidated' | 'closed'
        action: 'continue_research' | 'wait_financial_validation' | 'wait_price' | 'monitor' | 'exclude'
        rationale: string
        dataAsOf: string
        valuationDate?: string | null
        validUntil: number
        invalidationCondition: string
        scenarioSetVersionId?: string | null
        workItemVersionIds: string[]
        factIds: string[]
        evidenceIds: string[]
        hypothesisIds: string[]
        sourceTriggerEvaluationId?: string | null
        marketSnapshotId?: string | null
        valuationSnapshotId?: string | null
      }) => ipcRenderer.invoke('industryResearch:appendDecisionEvent', payload),
      listMonitoringItems: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:listMonitoringItems', { projectId }),
      saveMonitoringItem: (payload: {
        projectId: string
        requestId: string
        monitoringItemId: string
        expectedVersion: number
        name: string
        valueKind: 'number' | 'text' | 'event'
        frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'event_driven'
        sourceName: string
        sourceRef?: string | null
        unit?: string | null
        timingType: 'leading' | 'coincident' | 'lagging' | 'unknown'
        staleAfterMs: number
        nextReviewAt?: number | null
        hypothesisIds: string[]
        scenarioSetVersionIds: string[]
        decisionIds: string[]
        status: 'active' | 'paused' | 'closed'
      }) => ipcRenderer.invoke('industryResearch:saveMonitoringItem', payload),
      appendMonitoringObservation: (payload: {
        projectId: string
        requestId: string
        monitoringItemId: string
        expectedVersion: number
        value: number | string
        unit?: string | null
        sourceRef?: string | null
        observedAt: number
        availableAt: number
        dataAsOf: string
        methodologyVersion: string
      }) => ipcRenderer.invoke('industryResearch:appendMonitoringObservation', payload),
      listDecisionTriggers: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:listDecisionTriggers', { projectId }),
      saveDecisionTrigger: (payload: {
        projectId: string
        requestId: string
        triggerId: string
        expectedVersion: number
        decisionId: string
        monitoringItemId: string
        metricName: string
        operator: 'gt' | 'gte' | 'lt' | 'lte' | 'eq' | 'changed'
        threshold: number | string | null
        validationWindowMs: number
        actionIfNotTriggered: 'continue_research' | 'wait_financial_validation' | 'wait_price' | 'monitor' | 'exclude'
        proposedActionIfTriggered: 'continue_research' | 'wait_financial_validation' | 'wait_price' | 'monitor' | 'exclude'
        expiresAt?: number | null
        status: 'active' | 'disabled'
      }) => ipcRenderer.invoke('industryResearch:saveDecisionTrigger', payload),
      evaluateDecisionTriggers: (payload: {
        projectId: string
        requestId: string
        triggerIds: string[]
        evaluatedAt?: number
      }) => ipcRenderer.invoke('industryResearch:evaluateDecisionTriggers', payload),
      resolveTriggerReview: (payload: {
        projectId: string
        evaluationId: string
        requestId: string
        resolution: 'confirm' | 'dismiss'
        reason: string
        decisionEvent?: Record<string, unknown>
      }) => ipcRenderer.invoke('industryResearch:resolveTriggerReview', payload),
      getReviewQueue: (projectId: string) =>
        ipcRenderer.invoke('industryResearch:getReviewQueue', { projectId }),
      resolveReviewItem: (payload: {
        projectId: string
        reviewGroupId: string
        requestId: string
        resolution: 'confirm' | 'dismiss'
        reason: string
      }) => ipcRenderer.invoke('industryResearch:resolveReviewItem', payload),
      getDecisionReplay: (projectId: string, decisionId: string) =>
        ipcRenderer.invoke('industryResearch:getDecisionReplay', { projectId, decisionId }),
      onGenerationProgress: (callback: (payload: {
        projectId: string
        runId: string
        status: string
        stage: string
        progressCurrent: number
        progressTotal: number
        message: string
        updatedAt: number
        financialCollection?: Record<string, unknown> | null
      }) => void) => {
        const listener = (_event: unknown, payload: {
          projectId: string
          runId: string
          status: string
          stage: string
          progressCurrent: number
          progressTotal: number
          message: string
          updatedAt: number
          financialCollection?: Record<string, unknown> | null
        }) => callback(payload)
        ipcRenderer.on('industryResearch:generationProgress', listener)
        return () => { ipcRenderer.removeListener('industryResearch:generationProgress', listener) }
      },
    },
}
