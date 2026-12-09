import type { DatabaseMigration } from './types'
import {
  DEFAULT_ARTICLE_ANALYSIS_PROMPT,
  LEGACY_DEFAULT_ARTICLE_ANALYSIS_PROMPT,
} from '../../aiPromptDefaults'

export const MIGRATIONS_V091_115: readonly DatabaseMigration[] = [
  {
      // FR-225 P3: 策略实验室统一运行记录与命中结果
      version: 91,
      sql: `
        CREATE TABLE IF NOT EXISTS strategy_lab_runs (
          id                INTEGER PRIMARY KEY AUTOINCREMENT,
          strategy_id       INTEGER NOT NULL,
          strategy_key      TEXT NOT NULL,
          strategy_name     TEXT NOT NULL,
          source            TEXT NOT NULL CHECK (source IN ('screener','conditionBlocks','custom')),
          status            TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('queued','running','completed','failed','cancelled')),
          date_start        TEXT DEFAULT NULL,
          date_end          TEXT DEFAULT NULL,
          run_config_json   TEXT NOT NULL,
          summary_json      TEXT DEFAULT NULL,
          error_message     TEXT DEFAULT NULL,
          backtest_run_id   INTEGER DEFAULT NULL,
          created_at        INTEGER NOT NULL,
          started_at        INTEGER DEFAULT NULL,
          completed_at      INTEGER DEFAULT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_runs_strategy
          ON strategy_lab_runs(strategy_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_runs_status
          ON strategy_lab_runs(status, created_at DESC);
  
        CREATE TABLE IF NOT EXISTS strategy_lab_matches (
          id                INTEGER PRIMARY KEY AUTOINCREMENT,
          run_id            INTEGER NOT NULL,
          strategy_id       INTEGER NOT NULL,
          strategy_key      TEXT NOT NULL,
          source            TEXT NOT NULL CHECK (source IN ('screener','conditionBlocks','custom')),
          ts_code           TEXT NOT NULL,
          stock_name        TEXT DEFAULT NULL,
          trade_date        TEXT NOT NULL,
          score             REAL NOT NULL DEFAULT 0,
          signal_strength   REAL DEFAULT NULL,
          matched_from      TEXT NOT NULL,
          evidence_json     TEXT NOT NULL,
          action_json       TEXT DEFAULT NULL,
          created_at        INTEGER NOT NULL,
          UNIQUE(run_id, ts_code, trade_date, matched_from)
        );
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_matches_run
          ON strategy_lab_matches(run_id, score DESC);
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_matches_strategy
          ON strategy_lab_matches(strategy_id, trade_date DESC, score DESC);
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_matches_stock
          ON strategy_lab_matches(ts_code, trade_date DESC);
      `
    },
  {
      // FR-226 P2: AI 分析结构化研判结果
      version: 92,
      sql: `
        CREATE TABLE IF NOT EXISTS ai_analysis_structured_results (
          id                      INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id              INTEGER NOT NULL UNIQUE REFERENCES ai_analysis_sessions(id) ON DELETE CASCADE,
          schema_version          INTEGER NOT NULL DEFAULT 1,
          status                  TEXT NOT NULL CHECK (status IN ('completed','parse_failed')),
          summary                 TEXT DEFAULT NULL,
          confidence              REAL DEFAULT NULL,
          primary_theme           TEXT DEFAULT NULL,
          themes_json             TEXT NOT NULL DEFAULT '[]',
          candidate_stocks_json   TEXT NOT NULL DEFAULT '[]',
          risk_factors_json       TEXT NOT NULL DEFAULT '[]',
          verification_items_json TEXT NOT NULL DEFAULT '[]',
          source_refs_json        TEXT NOT NULL DEFAULT '[]',
          raw_json                TEXT DEFAULT NULL,
          error_message           TEXT DEFAULT NULL,
          generated_at            INTEGER DEFAULT NULL,
          updated_at              INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_ai_structured_results_session
          ON ai_analysis_structured_results(session_id);
        CREATE INDEX IF NOT EXISTS idx_ai_structured_results_status
          ON ai_analysis_structured_results(status, updated_at DESC);
      `
    },
  {
      // FR-227 P2: 早盘集合竞价结构化研判结果
      version: 93,
      sql: `
        CREATE TABLE IF NOT EXISTS morning_auction_insights (
          id                      INTEGER PRIMARY KEY AUTOINCREMENT,
          trade_date              TEXT NOT NULL,
          ts_code                 TEXT NOT NULL,
          stock_name              TEXT NOT NULL,
          pool_key                TEXT NOT NULL,
          schema_version          INTEGER NOT NULL DEFAULT 1,
          score                   REAL NOT NULL DEFAULT 0,
          score_breakdown_json    TEXT NOT NULL DEFAULT '[]',
          entry_reasons_json      TEXT NOT NULL DEFAULT '[]',
          verification_items_json TEXT NOT NULL DEFAULT '[]',
          risk_flags_json         TEXT NOT NULL DEFAULT '[]',
          intraday_preview_json   TEXT DEFAULT NULL,
          backtest_summary_json   TEXT DEFAULT NULL,
          chip_status             TEXT NOT NULL CHECK (chip_status IN ('available','missing','insufficient')),
          status                  TEXT NOT NULL CHECK (status IN ('completed','partial','failed')),
          error_message           TEXT DEFAULT NULL,
          generated_at            INTEGER NOT NULL,
          updated_at              INTEGER NOT NULL,
          UNIQUE(trade_date, ts_code, pool_key)
        );
        CREATE INDEX IF NOT EXISTS idx_morning_auction_insights_date_score
          ON morning_auction_insights(trade_date, score DESC);
        CREATE INDEX IF NOT EXISTS idx_morning_auction_insights_stock
          ON morning_auction_insights(ts_code, trade_date DESC);
        CREATE INDEX IF NOT EXISTS idx_morning_auction_insights_status
          ON morning_auction_insights(trade_date, status, updated_at DESC);
      `
    },
  {
      // FR-228 P1: 官方每日筹码成本与获利比例缓存
      version: 94,
      sql: `
        CREATE TABLE IF NOT EXISTS cyq_perf_cache (
          ts_code          TEXT NOT NULL,
          trade_date       TEXT NOT NULL,
          his_low          REAL DEFAULT NULL,
          his_high         REAL DEFAULT NULL,
          cost_5pct        REAL DEFAULT NULL,
          cost_15pct       REAL DEFAULT NULL,
          cost_50pct       REAL DEFAULT NULL,
          cost_85pct       REAL DEFAULT NULL,
          cost_95pct       REAL DEFAULT NULL,
          weight_avg       REAL DEFAULT NULL,
          winner_rate      REAL DEFAULT NULL,
          winner_rate_unit TEXT NOT NULL DEFAULT 'percent'
            CHECK (winner_rate_unit IN ('percent','ratio')),
          fetched_at       INTEGER NOT NULL,
          PRIMARY KEY(ts_code, trade_date)
        );
        CREATE INDEX IF NOT EXISTS idx_cyq_perf_cache_stock_date
          ON cyq_perf_cache(ts_code, trade_date DESC);
        CREATE INDEX IF NOT EXISTS idx_cyq_perf_cache_trade_date
          ON cyq_perf_cache(trade_date DESC);
      `
    },
  {
      // FR-228 P2: 龙虎榜机构席位明细与交易日同步覆盖
      version: 95,
      sql: `
        CREATE TABLE IF NOT EXISTS top_inst_daily (
          trade_date       TEXT NOT NULL,
          ts_code          TEXT NOT NULL,
          institution_name TEXT NOT NULL DEFAULT '',
          side             INTEGER NOT NULL CHECK (side IN (0, 1)),
          buy_amount       REAL DEFAULT NULL,
          buy_rate         REAL DEFAULT NULL,
          sell_amount      REAL DEFAULT NULL,
          sell_rate        REAL DEFAULT NULL,
          net_amount       REAL DEFAULT NULL,
          reason           TEXT NOT NULL DEFAULT '',
          fetched_at       INTEGER NOT NULL,
          PRIMARY KEY(trade_date, ts_code, institution_name, side, reason)
        );
        CREATE INDEX IF NOT EXISTS idx_top_inst_daily_stock_date
          ON top_inst_daily(ts_code, trade_date DESC);
        CREATE INDEX IF NOT EXISTS idx_top_inst_daily_trade_date
          ON top_inst_daily(trade_date DESC);
  
        CREATE TABLE IF NOT EXISTS top_inst_sync_coverage (
          trade_date   TEXT PRIMARY KEY,
          status       TEXT NOT NULL CHECK (status IN ('success', 'failed')),
          row_count    INTEGER NOT NULL DEFAULT 0,
          error_code   TEXT DEFAULT NULL,
          attempted_at INTEGER NOT NULL,
          completed_at INTEGER DEFAULT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_top_inst_sync_coverage_status
          ON top_inst_sync_coverage(status, trade_date DESC);
      `
    },
  {
      // FR-228 审查修复: 保留同席位、同方向、同原因的不同经济记录
      version: 96,
      sql: `
        CREATE TABLE top_inst_daily_v096 (
          trade_date       TEXT NOT NULL,
          ts_code          TEXT NOT NULL,
          institution_name TEXT NOT NULL DEFAULT '',
          side             INTEGER NOT NULL CHECK (side IN (0, 1)),
          buy_amount       REAL DEFAULT NULL,
          buy_rate         REAL DEFAULT NULL,
          sell_amount      REAL DEFAULT NULL,
          sell_rate        REAL DEFAULT NULL,
          net_amount       REAL DEFAULT NULL,
          reason           TEXT NOT NULL DEFAULT '',
          record_key       TEXT NOT NULL,
          fetched_at       INTEGER NOT NULL,
          PRIMARY KEY(trade_date, ts_code, side, record_key)
        );
        INSERT OR REPLACE INTO top_inst_daily_v096 (
          trade_date, ts_code, institution_name, side,
          buy_amount, buy_rate, sell_amount, sell_rate, net_amount,
          reason, record_key, fetched_at
        )
        SELECT
          trade_date, ts_code, institution_name, side,
          buy_amount, buy_rate, sell_amount, sell_rate, net_amount,
          reason,
          institution_name || char(31) || reason || char(31) ||
            CASE WHEN buy_amount IS NULL THEN 'null' ELSE printf('%.17g', buy_amount) END || char(31) ||
            CASE WHEN buy_rate IS NULL THEN 'null' ELSE printf('%.17g', buy_rate) END || char(31) ||
            CASE WHEN sell_amount IS NULL THEN 'null' ELSE printf('%.17g', sell_amount) END || char(31) ||
            CASE WHEN sell_rate IS NULL THEN 'null' ELSE printf('%.17g', sell_rate) END || char(31) ||
            CASE WHEN net_amount IS NULL THEN 'null' ELSE printf('%.17g', net_amount) END,
          fetched_at
        FROM top_inst_daily;
        DROP TABLE top_inst_daily;
        ALTER TABLE top_inst_daily_v096 RENAME TO top_inst_daily;
        CREATE INDEX idx_top_inst_daily_stock_date
          ON top_inst_daily(ts_code, trade_date DESC);
        CREATE INDEX idx_top_inst_daily_trade_date
          ON top_inst_daily(trade_date DESC);
      `
    },
  {
      // FR-228 运行时修复: 支撑日线按交易日查询，避免数据增长后扫描全表
      version: 97,
      sql: `
        CREATE INDEX IF NOT EXISTS idx_daily_close_trade_date
          ON daily_close_cache(trade_date DESC);
      `
    },
  {
      // FR-229: 跨重启保留最近一次历史日线清理结果
      version: 98,
      sql: `
        CREATE TABLE daily_close_maintenance_state (
          id                   INTEGER PRIMARY KEY CHECK (id = 1),
          status               TEXT NOT NULL CHECK (status IN ('running', 'success', 'failed')),
          started_at           INTEGER NOT NULL,
          completed_at         INTEGER DEFAULT NULL,
          retain_trade_days    INTEGER NOT NULL,
          removed_rows         INTEGER DEFAULT NULL,
          remaining_trade_days INTEGER DEFAULT NULL,
          message              TEXT DEFAULT NULL
        );
      `
    },
  {
      // FR-230: 产业研究项目、结构化图谱、证据与假设事实层
      version: 99,
      sql: `
        CREATE TABLE industry_research_projects (
          id                   TEXT PRIMARY KEY,
          schema_version       INTEGER NOT NULL DEFAULT 1,
          title                TEXT NOT NULL,
          industry_name        TEXT NOT NULL,
          product_scope        TEXT NOT NULL,
          region_scope         TEXT NOT NULL,
          time_scope           TEXT NOT NULL,
          purpose              TEXT NOT NULL CHECK (purpose IN ('learning', 'strategy', 'investment')),
          depth                TEXT NOT NULL CHECK (depth IN ('quick', 'standard', 'deep')),
          status               TEXT NOT NULL CHECK (status IN ('draft', 'active', 'review_due', 'archived')),
          data_as_of           TEXT DEFAULT NULL,
          valuation_date       TEXT DEFAULT NULL,
          source_type          TEXT NOT NULL CHECK (source_type IN ('manual', 'briefing', 'ai_analysis', 'decision_signal', 'supply_chain')),
          source_ref           TEXT DEFAULT NULL,
          source_text_summary  TEXT DEFAULT NULL,
          skill_id             TEXT NOT NULL,
          skill_content_hash   TEXT NOT NULL,
          skill_rule_version   TEXT DEFAULT NULL,
          generation_model     TEXT DEFAULT NULL,
          next_review_at       INTEGER DEFAULT NULL,
          stop_condition       TEXT DEFAULT NULL,
          graph_updated_at     INTEGER NOT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_projects_status_updated
          ON industry_research_projects(status, updated_at DESC);
        CREATE INDEX idx_industry_research_projects_industry
          ON industry_research_projects(industry_name, updated_at DESC);
  
        CREATE TABLE industry_research_nodes (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          type                 TEXT NOT NULL CHECK (type IN ('industry', 'product', 'material', 'process', 'equipment', 'company', 'country', 'demand', 'metric', 'stock', 'technology', 'policy', 'hypothesis', 'shock')),
          name                 TEXT NOT NULL,
          stage                TEXT DEFAULT NULL,
          statement_kind       TEXT NOT NULL CHECK (statement_kind IN ('fact', 'estimate', 'hypothesis')),
          status               TEXT DEFAULT NULL,
          metrics_json         TEXT NOT NULL DEFAULT '[]',
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          last_updated         TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL,
          UNIQUE(project_id, type, name)
        );
        CREATE INDEX idx_industry_research_nodes_project
          ON industry_research_nodes(project_id, type, name);
  
        CREATE TABLE industry_research_edges (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          source_node_id       TEXT NOT NULL REFERENCES industry_research_nodes(id) ON DELETE CASCADE,
          target_node_id       TEXT NOT NULL REFERENCES industry_research_nodes(id) ON DELETE CASCADE,
          relation             TEXT NOT NULL,
          statement_kind       TEXT NOT NULL CHECK (statement_kind IN ('fact', 'estimate', 'hypothesis')),
          strength             REAL DEFAULT NULL CHECK (strength IS NULL OR (strength >= 0 AND strength <= 1)),
          bottleneck           INTEGER NOT NULL DEFAULT 0 CHECK (bottleneck IN (0, 1)),
          exposure_pct         REAL DEFAULT NULL,
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          last_updated         TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL,
          UNIQUE(project_id, source_node_id, target_node_id, relation)
        );
        CREATE INDEX idx_industry_research_edges_project
          ON industry_research_edges(project_id, source_node_id, target_node_id);
  
        CREATE TABLE industry_research_evidence (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          title                TEXT NOT NULL,
          source_type          TEXT NOT NULL,
          source_name          TEXT NOT NULL,
          source_url           TEXT DEFAULT NULL,
          source_ref           TEXT DEFAULT NULL,
          published_date       TEXT DEFAULT NULL,
          fact_date            TEXT DEFAULT NULL,
          collected_at         INTEGER NOT NULL,
          metric_name          TEXT DEFAULT NULL,
          metric_value         REAL DEFAULT NULL,
          unit                 TEXT DEFAULT NULL,
          region               TEXT DEFAULT NULL,
          product_spec         TEXT DEFAULT NULL,
          methodology          TEXT DEFAULT NULL,
          statement_kind       TEXT NOT NULL CHECK (statement_kind IN ('fact', 'estimate', 'hypothesis')),
          direction            TEXT NOT NULL CHECK (direction IN ('support', 'weaken', 'refute', 'neutral')),
          reliability          TEXT NOT NULL CHECK (reliability IN ('primary', 'secondary', 'tertiary', 'unknown')),
          created_by           TEXT NOT NULL CHECK (created_by IN ('human', 'ai', 'import')),
          primary_source_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (primary_source_confirmed IN (0, 1)),
          conflict_note        TEXT DEFAULT NULL,
          excerpt              TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_evidence_project
          ON industry_research_evidence(project_id, statement_kind, direction, updated_at DESC);
  
        CREATE TABLE industry_research_hypotheses (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          statement            TEXT NOT NULL,
          importance           INTEGER NOT NULL CHECK (importance BETWEEN 1 AND 5),
          status               TEXT NOT NULL CHECK (status IN ('open', 'supported', 'weakened', 'refuted', 'reopened')),
          cheapest_disproof    TEXT NOT NULL,
          verification_metric  TEXT DEFAULT NULL,
          threshold            TEXT DEFAULT NULL,
          due_at               INTEGER DEFAULT NULL,
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_hypotheses_project
          ON industry_research_hypotheses(project_id, status, updated_at DESC);
  
        CREATE TABLE industry_research_hypothesis_events (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          hypothesis_id        TEXT NOT NULL REFERENCES industry_research_hypotheses(id) ON DELETE CASCADE,
          from_status          TEXT DEFAULT NULL,
          to_status            TEXT NOT NULL CHECK (to_status IN ('open', 'supported', 'weakened', 'refuted', 'reopened')),
          reason               TEXT NOT NULL,
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          created_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_hypothesis_events_hypothesis
          ON industry_research_hypothesis_events(hypothesis_id, created_at DESC);
      `
    },
  {
      // FR-230: 公司、证券、业务暴露与财务事实层
      version: 100,
      sql: `
        CREATE TABLE industry_research_companies (
          id                   TEXT PRIMARY KEY,
          legal_name           TEXT NOT NULL,
          short_name           TEXT DEFAULT NULL,
          unified_credit_code  TEXT DEFAULT NULL UNIQUE,
          registration_region  TEXT DEFAULT NULL,
          source_type          TEXT NOT NULL CHECK (source_type IN ('manual', 'tushare')),
          source_ref           TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_companies_name
          ON industry_research_companies(legal_name, short_name);
  
        CREATE TABLE industry_research_securities (
          id                   TEXT PRIMARY KEY,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          ts_code              TEXT NOT NULL UNIQUE,
          symbol               TEXT DEFAULT NULL,
          exchange             TEXT NOT NULL,
          security_type        TEXT NOT NULL,
          list_status          TEXT DEFAULT NULL,
          list_date            TEXT DEFAULT NULL,
          delist_date          TEXT DEFAULT NULL,
          mapping_source       TEXT NOT NULL CHECK (mapping_source IN ('manual', 'tushare')),
          source_ref           TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_securities_company
          ON industry_research_securities(company_id, ts_code);
  
        CREATE TABLE industry_research_disclosure_evidence (
          id                   TEXT PRIMARY KEY,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          project_id           TEXT DEFAULT NULL REFERENCES industry_research_projects(id) ON DELETE SET NULL,
          title                TEXT NOT NULL,
          source_url           TEXT NOT NULL,
          published_date       TEXT DEFAULT NULL,
          actual_published_date TEXT DEFAULT NULL,
          excerpt              TEXT DEFAULT NULL,
          created_by           TEXT NOT NULL CHECK (created_by IN ('human', 'import')),
          primary_source_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (primary_source_confirmed IN (0, 1)),
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_disclosure_company
          ON industry_research_disclosure_evidence(company_id, actual_published_date, published_date);
  
        CREATE TABLE industry_research_main_business_items (
          id                   TEXT PRIMARY KEY,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          source_api           TEXT NOT NULL,
          source_fact_key      TEXT NOT NULL,
          source_version       TEXT NOT NULL,
          report_period        TEXT NOT NULL,
          dimension            TEXT NOT NULL CHECK (dimension IN ('product', 'region', 'industry')),
          item_code            TEXT DEFAULT NULL,
          item_name            TEXT NOT NULL,
          revenue              REAL DEFAULT NULL,
          cost                 REAL DEFAULT NULL,
          profit               REAL DEFAULT NULL,
          currency             TEXT DEFAULT NULL,
          fetched_at           INTEGER NOT NULL,
          created_at           INTEGER NOT NULL,
          UNIQUE(source_api, source_fact_key, source_version)
        );
        CREATE INDEX idx_industry_research_main_business_company
          ON industry_research_main_business_items(company_id, report_period DESC, dimension);
  
        CREATE TABLE industry_research_business_exposures (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          research_node_id     TEXT DEFAULT NULL REFERENCES industry_research_nodes(id) ON DELETE SET NULL,
          main_business_item_id TEXT DEFAULT NULL REFERENCES industry_research_main_business_items(id) ON DELETE SET NULL,
          evidence_id          TEXT DEFAULT NULL REFERENCES industry_research_disclosure_evidence(id) ON DELETE SET NULL,
          source_key           TEXT NOT NULL,
          source_type          TEXT NOT NULL CHECK (source_type IN ('manual', 'fina_mainbz')),
          status               TEXT NOT NULL CHECK (status IN ('confirmed', 'candidate', 'not_separable', 'excluded')),
          exposure_pct         REAL DEFAULT NULL,
          basis                TEXT NOT NULL,
          created_by           TEXT NOT NULL CHECK (created_by IN ('human', 'import')),
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL,
          UNIQUE(project_id, source_type, source_key)
        );
        CREATE INDEX idx_industry_research_exposures_project
          ON industry_research_business_exposures(project_id, status, company_id);
  
        CREATE TABLE industry_research_financial_facts (
          id                   TEXT PRIMARY KEY,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          security_id          TEXT DEFAULT NULL REFERENCES industry_research_securities(id) ON DELETE SET NULL,
          source_api           TEXT NOT NULL,
          source_fact_key      TEXT NOT NULL,
          source_version       TEXT NOT NULL,
          metric_name          TEXT NOT NULL,
          metric_value         REAL DEFAULT NULL,
          text_value           TEXT DEFAULT NULL,
          unit                 TEXT DEFAULT NULL,
          currency             TEXT DEFAULT NULL,
          ann_date             TEXT DEFAULT NULL,
          f_ann_date           TEXT DEFAULT NULL,
          report_period        TEXT NOT NULL,
          statement_type       TEXT DEFAULT NULL,
          company_type         TEXT DEFAULT NULL,
          update_flag          TEXT DEFAULT NULL,
          fact_kind            TEXT NOT NULL CHECK (fact_kind IN ('reported', 'derived')),
          derivation_formula   TEXT DEFAULT NULL,
          input_versions_json  TEXT NOT NULL DEFAULT '[]',
          derivation_status    TEXT NOT NULL CHECK (derivation_status IN ('not_applicable', 'derived', 'not_separable', 'blocked')),
          fetched_at           INTEGER NOT NULL,
          created_at           INTEGER NOT NULL,
          UNIQUE(source_api, source_fact_key, source_version, metric_name)
        );
        CREATE INDEX idx_industry_research_financial_company_period
          ON industry_research_financial_facts(company_id, report_period DESC, source_api);
        CREATE INDEX idx_industry_research_financial_disclosure
          ON industry_research_financial_facts(company_id, f_ann_date, ann_date);
  
        CREATE TABLE industry_research_financial_sync_state (
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE CASCADE,
          dataset              TEXT NOT NULL CHECK (dataset IN ('income', 'balancesheet', 'cashflow', 'fina_indicator', 'fina_audit', 'forecast', 'express', 'disclosure_date', 'fina_mainbz')),
          status               TEXT NOT NULL CHECK (status IN ('idle', 'running', 'success', 'failed')),
          last_attempt_at      INTEGER DEFAULT NULL,
          last_success_at      INTEGER DEFAULT NULL,
          last_error_code      TEXT DEFAULT NULL,
          last_success_fact_date TEXT DEFAULT NULL,
          last_success_row_count INTEGER DEFAULT NULL,
          updated_at           INTEGER NOT NULL,
          PRIMARY KEY(company_id, dataset)
        );
      `
    },
  {
      // FR-230: 项目公司状态、暴露补充字段与版本化利润桥
      version: 101,
      sql: `
        CREATE TABLE industry_research_project_companies (
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          status               TEXT NOT NULL CHECK (status IN ('candidate', 'watching', 'core', 'excluded')),
          exclusion_reason     TEXT DEFAULT NULL,
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL,
          PRIMARY KEY(project_id, company_id)
        );
        CREATE INDEX idx_industry_research_project_companies_status
          ON industry_research_project_companies(project_id, status, updated_at DESC);
  
        ALTER TABLE industry_research_business_exposures ADD COLUMN fact_date TEXT DEFAULT NULL;
        ALTER TABLE industry_research_business_exposures ADD COLUMN evidence_ids_json TEXT NOT NULL DEFAULT '[]';
        ALTER TABLE industry_research_business_exposures ADD COLUMN methodology TEXT DEFAULT NULL;
  
        CREATE TABLE industry_research_profit_bridges (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          company_id           TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          bridge_key           TEXT NOT NULL,
          base_period          TEXT NOT NULL,
          target_period        TEXT NOT NULL,
          status               TEXT NOT NULL CHECK (status IN ('estimate', 'hypothesis')),
          formula              TEXT DEFAULT NULL,
          input_fact_ids_json  TEXT NOT NULL DEFAULT '[]',
          evidence_ids_json    TEXT NOT NULL DEFAULT '[]',
          created_by           TEXT NOT NULL CHECK (created_by IN ('human', 'import')),
          version              INTEGER NOT NULL CHECK (version > 0),
          previous_version_id  TEXT DEFAULT NULL REFERENCES industry_research_profit_bridges(id) ON DELETE RESTRICT,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL,
          UNIQUE(project_id, company_id, bridge_key, version)
        );
        CREATE INDEX idx_industry_research_profit_bridges_current
          ON industry_research_profit_bridges(project_id, company_id, bridge_key, version DESC);
  
        CREATE TABLE industry_research_profit_bridge_items (
          id                   TEXT PRIMARY KEY,
          profit_bridge_id     TEXT NOT NULL REFERENCES industry_research_profit_bridges(id) ON DELETE CASCADE,
          item_key             TEXT NOT NULL CHECK (item_key IN ('volume', 'price', 'product_mix', 'raw_material', 'depreciation_expense', 'other_business_drag', 'other')),
          label                TEXT NOT NULL,
          amount               REAL DEFAULT NULL,
          unit                 TEXT DEFAULT NULL,
          methodology          TEXT DEFAULT NULL,
          sort_order           INTEGER NOT NULL,
          UNIQUE(profit_bridge_id, item_key)
        );
        CREATE INDEX idx_industry_research_profit_bridge_items_bridge
          ON industry_research_profit_bridge_items(profit_bridge_id, sort_order, item_key);
      `
    },
  {
      // FR-230 第180D: 受控联网取证配置、候选证据与研究生成运行
      version: 102,
      sql: `
        CREATE TABLE IF NOT EXISTS research_web_search_config (
          id                   INTEGER PRIMARY KEY CHECK (id = 1),
          provider_id          TEXT NOT NULL CHECK (provider_id IN ('tavily', 'bing', 'custom_openai_compatible_search')),
          enabled              INTEGER NOT NULL DEFAULT 0,
          api_key_encrypted    BLOB DEFAULT NULL,
          base_url             TEXT DEFAULT NULL,
          last_validated_at    INTEGER DEFAULT NULL,
          last_error_code      TEXT DEFAULT NULL,
          updated_at           INTEGER NOT NULL
        );
  
        CREATE TABLE IF NOT EXISTS research_evidence_candidates (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT DEFAULT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          run_id               TEXT DEFAULT NULL,
          query                TEXT NOT NULL,
          source_url           TEXT NOT NULL,
          title                TEXT NOT NULL,
          summary              TEXT DEFAULT NULL,
          excerpt              TEXT DEFAULT NULL,
          provider_id          TEXT NOT NULL,
          published_at         TEXT DEFAULT NULL,
          fetched_at           INTEGER NOT NULL,
          status               TEXT NOT NULL CHECK (status IN ('fetched', 'partial', 'failed', 'confirmed', 'rejected')),
          failure_reason       TEXT DEFAULT NULL,
          confirmed_at         INTEGER DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_research_evidence_candidates_project
          ON research_evidence_candidates(project_id, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_research_evidence_candidates_run
          ON research_evidence_candidates(run_id, status, updated_at DESC);
  
        CREATE TABLE IF NOT EXISTS industry_research_generation_runs (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          research_question    TEXT NOT NULL,
          status               TEXT NOT NULL CHECK (status IN ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
          current_stage        TEXT NOT NULL CHECK (current_stage IN ('retrieve', 'scope', 'map', 'evidence', 'hypothesis', 'companies', 'report')),
          last_successful_stage TEXT DEFAULT NULL CHECK (last_successful_stage IS NULL OR last_successful_stage IN ('retrieve', 'scope', 'map', 'evidence', 'hypothesis', 'companies', 'report')),
          progress_current     INTEGER NOT NULL DEFAULT 0,
          progress_total       INTEGER NOT NULL DEFAULT 7,
          progress_message     TEXT NOT NULL DEFAULT '',
          cancel_requested     INTEGER NOT NULL DEFAULT 0,
          skill_id             TEXT NOT NULL,
          skill_content_hash   TEXT NOT NULL,
          skill_rule_version   TEXT DEFAULT NULL,
          provider             TEXT DEFAULT NULL,
          model                TEXT DEFAULT NULL,
          error_code           TEXT DEFAULT NULL,
          error_message        TEXT DEFAULT NULL,
          retryable            INTEGER NOT NULL DEFAULT 0,
          stage_artifacts_json TEXT NOT NULL DEFAULT '{}',
          scope_json           TEXT DEFAULT NULL,
          enable_web_retrieval INTEGER NOT NULL DEFAULT 1,
          created_at           INTEGER NOT NULL,
          started_at           INTEGER DEFAULT NULL,
          completed_at         INTEGER DEFAULT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_industry_research_generation_runs_project
          ON industry_research_generation_runs(project_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_industry_research_generation_runs_active
          ON industry_research_generation_runs(project_id, status, updated_at DESC);
  
        CREATE TABLE IF NOT EXISTS industry_research_company_candidates (
          id                   TEXT PRIMARY KEY,
          run_id               TEXT NOT NULL REFERENCES industry_research_generation_runs(id) ON DELETE CASCADE,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          legal_name_candidate TEXT NOT NULL,
          display_name         TEXT NOT NULL,
          research_node_ids_json TEXT NOT NULL DEFAULT '[]',
          rationale            TEXT NOT NULL DEFAULT '',
          statement_kind       TEXT NOT NULL DEFAULT 'estimate' CHECK (statement_kind = 'estimate'),
          matched_securities_json TEXT NOT NULL DEFAULT '[]',
          resolution_status    TEXT NOT NULL CHECK (resolution_status IN ('pending', 'accepted', 'excluded', 'unmatched')),
          exclusion_reason     TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_industry_research_company_candidates_project
          ON industry_research_company_candidates(project_id, resolution_status, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_industry_research_company_candidates_run
          ON industry_research_company_candidates(run_id, resolution_status, updated_at DESC);
      `
    },
  {
      // FR-230 第180E: 候选证据质量字段与来源类别
      version: 103,
      sql: `
        ALTER TABLE research_evidence_candidates ADD COLUMN source_kind TEXT DEFAULT 'web_search';
        ALTER TABLE research_evidence_candidates ADD COLUMN is_detail_page INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE research_evidence_candidates ADD COLUMN relevance_score REAL DEFAULT NULL;
        ALTER TABLE research_evidence_candidates ADD COLUMN authority_score REAL DEFAULT NULL;
        ALTER TABLE research_evidence_candidates ADD COLUMN freshness_score REAL DEFAULT NULL;
        ALTER TABLE research_evidence_candidates ADD COLUMN rank_score REAL DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_research_evidence_candidates_run_rank
          ON research_evidence_candidates(run_id, rank_score DESC, fetched_at DESC);
      `
    },
  {
      // FR-236: 复盘报告不可变快照与历史版本
      version: 104,
      sql: `
        CREATE TABLE IF NOT EXISTS decision_review_reports (
          id                  TEXT PRIMARY KEY,
          request_id          TEXT NOT NULL UNIQUE,
          kind                TEXT NOT NULL CHECK (kind IN ('daily', 'weekly')),
          period_start        TEXT NOT NULL,
          period_end          TEXT NOT NULL,
          range_days          INTEGER NOT NULL CHECK (range_days > 0),
          generated_at        INTEGER NOT NULL,
          saved_at            INTEGER NOT NULL,
          schema_version      INTEGER NOT NULL CHECK (schema_version > 0),
          title               TEXT NOT NULL,
          headline            TEXT NOT NULL,
          open_risk_count     INTEGER NOT NULL CHECK (open_risk_count >= 0),
          evidence_gap_count  INTEGER NOT NULL CHECK (evidence_gap_count >= 0),
          follow_up_count     INTEGER NOT NULL CHECK (follow_up_count >= 0),
          version_number      INTEGER NOT NULL CHECK (version_number > 0),
          snapshot_json       TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_decision_review_reports_period
          ON decision_review_reports(kind, period_start, period_end, generated_at DESC, saved_at DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_review_reports_recent
          ON decision_review_reports(generated_at DESC, saved_at DESC);
        CREATE UNIQUE INDEX IF NOT EXISTS idx_decision_review_reports_version
          ON decision_review_reports(kind, period_start, period_end, version_number);
      `
    },
  {
      // FR-237: 决策判断不可变账本
      version: 105,
      sql: `
        CREATE TABLE IF NOT EXISTS decision_judgments (
          id                  TEXT PRIMARY KEY,
          request_id          TEXT NOT NULL UNIQUE,
          judgment_group_id   TEXT NOT NULL,
          version_number      INTEGER NOT NULL CHECK (version_number > 0),
          ts_code             TEXT NOT NULL,
          stock_name          TEXT DEFAULT NULL,
          tag                 TEXT NOT NULL CHECK (tag IN ('watch', 'risk_off', 'noise', 'insufficient', 'done')),
          note                TEXT NOT NULL DEFAULT '',
          source_signal_id    INTEGER DEFAULT NULL,
          related_signal_ids_json TEXT NOT NULL,
          evidence_snapshot_json  TEXT NOT NULL,
          review_due_at       INTEGER DEFAULT NULL,
          created_at          INTEGER NOT NULL,
          schema_version      INTEGER NOT NULL CHECK (schema_version > 0),
          UNIQUE (judgment_group_id, version_number)
        );
        CREATE INDEX IF NOT EXISTS idx_decision_judgments_recent
          ON decision_judgments(created_at DESC, id DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_judgments_stock
          ON decision_judgments(ts_code, created_at DESC, id DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_judgments_tag
          ON decision_judgments(tag, created_at DESC, id DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_judgments_group
          ON decision_judgments(judgment_group_id, version_number DESC);
      `
    },
  {
      // FR-238: T+N 判断回访完成事实
      version: 106,
      sql: `
        CREATE TABLE IF NOT EXISTS decision_judgment_follow_ups (
          id                  TEXT PRIMARY KEY,
          request_id          TEXT NOT NULL UNIQUE,
          source_judgment_id  TEXT NOT NULL UNIQUE,
          result_judgment_id  TEXT NOT NULL UNIQUE,
          action              TEXT NOT NULL CHECK (action IN ('maintain', 'revise', 'close')),
          note                TEXT NOT NULL DEFAULT '',
          completed_at        INTEGER NOT NULL,
          schema_version      INTEGER NOT NULL CHECK (schema_version > 0),
          FOREIGN KEY(source_judgment_id) REFERENCES decision_judgments(id),
          FOREIGN KEY(result_judgment_id) REFERENCES decision_judgments(id)
        );
        CREATE INDEX IF NOT EXISTS idx_decision_judgment_follow_ups_completed
          ON decision_judgment_follow_ups(completed_at DESC, id DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_judgments_review_due
          ON decision_judgments(review_due_at, created_at DESC);
      `
    },
  {
      // FR-239: 上下文 AI 讨论、语义变更包与不可变产业研究版本
      version: 107,
      sql: `
        CREATE TABLE ai_research_discussion_contexts (
          session_id                       INTEGER PRIMARY KEY REFERENCES ai_analysis_sessions(id) ON DELETE CASCADE,
          start_request_id                 TEXT NOT NULL UNIQUE,
          context_update_request_id        TEXT DEFAULT NULL UNIQUE,
          status                           TEXT NOT NULL CHECK (status IN ('active', 'changes_ready', 'partially_applied', 'applied', 'archived')),
          origin_type                      TEXT NOT NULL CHECK (origin_type IN ('daily_review', 'weekly_review', 'decision_signal', 'judgment', 'industry_research', 'briefing', 'manual')),
          origin_id                        TEXT DEFAULT NULL,
          origin_title                     TEXT NOT NULL,
          origin_occurred_at               INTEGER DEFAULT NULL,
          origin_available                 INTEGER NOT NULL DEFAULT 1 CHECK (origin_available IN (0, 1)),
          origin_content_hash              TEXT NOT NULL,
          context_snapshot_json            TEXT NOT NULL,
          context_keys_json                TEXT NOT NULL,
          included_context_keys_json       TEXT NOT NULL,
          return_target_json               TEXT NOT NULL,
          project_id                       TEXT DEFAULT NULL REFERENCES industry_research_projects(id) ON DELETE SET NULL,
          base_snapshot_id                 TEXT DEFAULT NULL,
          base_selection_reason            TEXT NOT NULL CHECK (base_selection_reason IN ('latest_compatible', 'empty_project', 'unassigned')),
          summarized_through_message_index INTEGER DEFAULT NULL,
          latest_batch_id                  TEXT DEFAULT NULL,
          degraded_reason                  TEXT DEFAULT NULL,
          created_at                       INTEGER NOT NULL,
          updated_at                       INTEGER NOT NULL
        );
        CREATE INDEX idx_ai_research_discussions_origin
          ON ai_research_discussion_contexts(origin_type, origin_id, status, updated_at DESC);
        CREATE INDEX idx_ai_research_discussions_project
          ON ai_research_discussion_contexts(project_id, status, updated_at DESC);
  
        CREATE TABLE industry_research_candidate_batches (
          id                   TEXT PRIMARY KEY,
          request_id           TEXT NOT NULL UNIQUE,
          idempotency_key      TEXT NOT NULL UNIQUE,
          source_type          TEXT NOT NULL CHECK (source_type IN ('discussion', 'archive')),
          source_session_id    INTEGER DEFAULT NULL REFERENCES ai_analysis_sessions(id) ON DELETE SET NULL,
          project_id           TEXT DEFAULT NULL REFERENCES industry_research_projects(id) ON DELETE SET NULL,
          base_snapshot_id     TEXT DEFAULT NULL,
          message_start_index  INTEGER DEFAULT NULL CHECK (message_start_index IS NULL OR message_start_index >= 0),
          message_end_index    INTEGER DEFAULT NULL CHECK (message_end_index IS NULL OR message_end_index >= 0),
          context_hash         TEXT NOT NULL,
          provider             TEXT DEFAULT NULL,
          model                TEXT DEFAULT NULL,
          rule_version         TEXT NOT NULL,
          status               TEXT NOT NULL CHECK (status IN ('draft', 'ready', 'partially_resolved', 'resolved', 'failed', 'cancelled')),
          change_set_count     INTEGER NOT NULL DEFAULT 0 CHECK (change_set_count >= 0),
          candidate_count      INTEGER NOT NULL DEFAULT 0 CHECK (candidate_count >= 0),
          conflict_count       INTEGER NOT NULL DEFAULT 0 CHECK (conflict_count >= 0),
          degraded_reasons_json TEXT NOT NULL DEFAULT '[]',
          archive_meta_json    TEXT DEFAULT NULL,
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_batches_session
          ON industry_research_candidate_batches(source_session_id, created_at DESC);
        CREATE INDEX idx_industry_research_batches_project
          ON industry_research_candidate_batches(project_id, status, created_at DESC);
  
        CREATE TABLE industry_research_change_sets (
          id                       TEXT PRIMARY KEY,
          batch_id                 TEXT NOT NULL REFERENCES industry_research_candidate_batches(id) ON DELETE CASCADE,
          title                    TEXT NOT NULL,
          summary                  TEXT NOT NULL,
          impact                   TEXT NOT NULL,
          action                   TEXT NOT NULL CHECK (action IN ('add', 'revise', 'strengthen', 'weaken', 'refute', 'reopen', 'follow_up', 'no_change')),
          status                   TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'deferred', 'superseded', 'conflicted', 'invalid')),
          risk                     TEXT NOT NULL CHECK (risk IN ('low', 'medium', 'high')),
          affected_objects_json    TEXT NOT NULL DEFAULT '[]',
          evidence_summary_json    TEXT NOT NULL DEFAULT '[]',
          confidence_boundary      TEXT NOT NULL,
          requires_expanded_review INTEGER NOT NULL DEFAULT 0 CHECK (requires_expanded_review IN (0, 1)),
          candidate_count          INTEGER NOT NULL DEFAULT 0 CHECK (candidate_count >= 0),
          source_session_id        INTEGER DEFAULT NULL,
          message_start_index      INTEGER DEFAULT NULL,
          message_end_index        INTEGER DEFAULT NULL,
          user_edits_json          TEXT DEFAULT NULL,
          resolution_action        TEXT DEFAULT NULL CHECK (resolution_action IS NULL OR resolution_action IN ('accept', 'reject', 'defer')),
          resolution_reason        TEXT DEFAULT NULL,
          resolution_request_id    TEXT DEFAULT NULL,
          resolved_by              TEXT DEFAULT NULL,
          resolved_at              INTEGER DEFAULT NULL,
          created_at               INTEGER NOT NULL,
          updated_at               INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_change_sets_batch
          ON industry_research_change_sets(batch_id, status, created_at);
        CREATE INDEX idx_industry_research_change_sets_session
          ON industry_research_change_sets(source_session_id, status, created_at DESC);
        CREATE INDEX idx_industry_research_change_sets_resolution
          ON industry_research_change_sets(resolution_request_id);
  
        CREATE TABLE industry_research_change_candidates (
          id                   TEXT PRIMARY KEY,
          change_set_id        TEXT NOT NULL REFERENCES industry_research_change_sets(id) ON DELETE CASCADE,
          batch_id             TEXT NOT NULL REFERENCES industry_research_candidate_batches(id) ON DELETE CASCADE,
          project_id           TEXT DEFAULT NULL REFERENCES industry_research_projects(id) ON DELETE SET NULL,
          kind                 TEXT NOT NULL CHECK (kind IN ('project', 'node', 'edge', 'evidence', 'hypothesis', 'hypothesis_event', 'company', 'company_exposure', 'follow_up')),
          action               TEXT NOT NULL,
          status               TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'superseded', 'conflicted', 'invalid')),
          external_ref         TEXT DEFAULT NULL,
          source_locator       TEXT NOT NULL,
          message_start_index  INTEGER DEFAULT NULL,
          message_end_index    INTEGER DEFAULT NULL,
          target_entity_id     TEXT DEFAULT NULL,
          statement_type       TEXT NOT NULL CHECK (statement_type IN ('fact', 'estimate', 'hypothesis', 'candidate')),
          primary_source       INTEGER NOT NULL DEFAULT 0 CHECK (primary_source IN (0, 1)),
          payload_json         TEXT NOT NULL,
          conflicts_json       TEXT NOT NULL DEFAULT '[]',
          warnings_json        TEXT NOT NULL DEFAULT '[]',
          created_at           INTEGER NOT NULL,
          updated_at           INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_candidates_change_set
          ON industry_research_change_candidates(change_set_id, status, kind, created_at);
        CREATE INDEX idx_industry_research_candidates_batch
          ON industry_research_change_candidates(batch_id, status, created_at);
  
        CREATE TABLE industry_research_external_refs (
          id                   TEXT PRIMARY KEY,
          project_id           TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE CASCADE,
          source_scope         TEXT NOT NULL,
          external_id          TEXT NOT NULL,
          entity_kind          TEXT NOT NULL,
          entity_id            TEXT NOT NULL,
          source_batch_id      TEXT NOT NULL REFERENCES industry_research_candidate_batches(id) ON DELETE RESTRICT,
          created_at           INTEGER NOT NULL,
          UNIQUE(project_id, source_scope, external_id)
        );
        CREATE INDEX idx_industry_research_external_refs_entity
          ON industry_research_external_refs(project_id, entity_kind, entity_id);
  
        CREATE TABLE industry_research_snapshots (
          id                       TEXT PRIMARY KEY,
          project_id               TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          previous_snapshot_id     TEXT DEFAULT NULL REFERENCES industry_research_snapshots(id) ON DELETE RESTRICT,
          trigger_batch_id         TEXT NOT NULL REFERENCES industry_research_candidate_batches(id) ON DELETE RESTRICT,
          source_session_id        INTEGER DEFAULT NULL,
          source_origin_type       TEXT NOT NULL,
          source_origin_id         TEXT DEFAULT NULL,
          source_return_target_json TEXT DEFAULT NULL,
          schema_version           INTEGER NOT NULL CHECK (schema_version > 0),
          graph_updated_at         INTEGER NOT NULL,
          title                    TEXT NOT NULL,
          accepted_change_set_count INTEGER NOT NULL CHECK (accepted_change_set_count > 0),
          snapshot_json            TEXT NOT NULL,
          created_at               INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_snapshots_project
          ON industry_research_snapshots(project_id, created_at DESC, id DESC);
        CREATE TRIGGER industry_research_snapshots_no_update
          BEFORE UPDATE ON industry_research_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_snapshots_no_delete
          BEFORE DELETE ON industry_research_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SNAPSHOT_IMMUTABLE'); END;
      `
    },
  {
      // FR-230 第181B: Skill采用、研究决策、监控触发与共享研究版本
      version: 108,
      sql: `
        PRAGMA defer_foreign_keys = ON;
  
        CREATE TABLE industry_research_skill_snapshots (
          id               TEXT PRIMARY KEY,
          skill_id         TEXT NOT NULL,
          content_hash     TEXT NOT NULL,
          rule_version     TEXT NOT NULL,
          content          TEXT NOT NULL,
          source_type      TEXT NOT NULL CHECK (source_type IN ('builtin', 'custom')),
          source_locator   TEXT NOT NULL,
          content_bytes    INTEGER NOT NULL CHECK (content_bytes > 0 AND content_bytes <= 1048576),
          captured_at      INTEGER NOT NULL,
          UNIQUE(skill_id, content_hash)
        );
        CREATE INDEX idx_industry_research_skill_snapshots_hash
          ON industry_research_skill_snapshots(content_hash, captured_at DESC);
        CREATE TRIGGER industry_research_skill_snapshots_no_update
          BEFORE UPDATE ON industry_research_skill_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SKILL_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_skill_snapshots_no_delete
          BEFORE DELETE ON industry_research_skill_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SKILL_SNAPSHOT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_snapshots_no_update;
        DROP TRIGGER industry_research_snapshots_no_delete;
        ALTER TABLE industry_research_snapshots RENAME TO industry_research_snapshots_v107;
        CREATE TABLE industry_research_snapshots (
          id                        TEXT PRIMARY KEY,
          project_id                TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          previous_snapshot_id      TEXT DEFAULT NULL REFERENCES industry_research_snapshots(id) ON DELETE RESTRICT,
          snapshot_reason           TEXT NOT NULL CHECK (snapshot_reason IN ('discussion_merge', 'archive_import', 'project_baseline', 'skill_adoption', 'decision_basis')),
          request_id                TEXT DEFAULT NULL UNIQUE,
          trigger_batch_id          TEXT DEFAULT NULL REFERENCES industry_research_candidate_batches(id) ON DELETE RESTRICT,
          skill_snapshot_id         TEXT DEFAULT NULL REFERENCES industry_research_skill_snapshots(id) ON DELETE RESTRICT,
          source_session_id         INTEGER DEFAULT NULL,
          source_origin_type        TEXT NOT NULL,
          source_origin_id          TEXT DEFAULT NULL,
          source_return_target_json TEXT DEFAULT NULL,
          schema_version            INTEGER NOT NULL CHECK (schema_version > 0),
          graph_updated_at          INTEGER NOT NULL,
          title                     TEXT NOT NULL,
          accepted_change_set_count INTEGER NOT NULL DEFAULT 0 CHECK (accepted_change_set_count >= 0),
          snapshot_json             TEXT NOT NULL,
          created_at                INTEGER NOT NULL
        );
        INSERT INTO industry_research_snapshots (
          id, project_id, previous_snapshot_id, snapshot_reason, request_id,
          trigger_batch_id, skill_snapshot_id, source_session_id, source_origin_type,
          source_origin_id, source_return_target_json, schema_version, graph_updated_at,
          title, accepted_change_set_count, snapshot_json, created_at
        )
        SELECT
          id, project_id, previous_snapshot_id,
          CASE WHEN source_origin_type = 'archive' THEN 'archive_import' ELSE 'discussion_merge' END,
          NULL, trigger_batch_id, NULL, source_session_id, source_origin_type,
          source_origin_id, source_return_target_json, schema_version, graph_updated_at,
          title, accepted_change_set_count, snapshot_json, created_at
        FROM industry_research_snapshots_v107;
        DROP TABLE industry_research_snapshots_v107;
        CREATE INDEX idx_industry_research_snapshots_project
          ON industry_research_snapshots(project_id, created_at DESC, id DESC);
        CREATE INDEX idx_industry_research_snapshots_reason
          ON industry_research_snapshots(project_id, snapshot_reason, created_at DESC);
        CREATE INDEX idx_industry_research_snapshots_batch
          ON industry_research_snapshots(trigger_batch_id);
        CREATE TRIGGER industry_research_snapshots_no_update
          BEFORE UPDATE ON industry_research_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_snapshots_no_delete
          BEFORE DELETE ON industry_research_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SNAPSHOT_IMMUTABLE'); END;
  
        CREATE TABLE industry_research_skill_adoption_events (
          id                    TEXT PRIMARY KEY,
          request_id            TEXT NOT NULL UNIQUE,
          project_id            TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          event_type            TEXT NOT NULL CHECK (event_type IN ('initial', 'adopted', 'legacy_verified')),
          previous_snapshot_id  TEXT DEFAULT NULL REFERENCES industry_research_skill_snapshots(id) ON DELETE RESTRICT,
          target_snapshot_id    TEXT NOT NULL REFERENCES industry_research_skill_snapshots(id) ON DELETE RESTRICT,
          research_snapshot_id  TEXT DEFAULT NULL REFERENCES industry_research_snapshots(id) ON DELETE RESTRICT,
          migration_note        TEXT NOT NULL,
          diff_schema_version   INTEGER NOT NULL DEFAULT 1 CHECK (diff_schema_version = 1),
          diff_json             TEXT NOT NULL,
          review_summary_json   TEXT NOT NULL DEFAULT '[]',
          adopted_at            INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_skill_adoptions_project
          ON industry_research_skill_adoption_events(project_id, adopted_at DESC, id DESC);
  
        CREATE TABLE industry_research_work_item_versions (
          id                       TEXT PRIMARY KEY,
          work_item_id             TEXT NOT NULL,
          project_id               TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          version                  INTEGER NOT NULL CHECK (version > 0),
          previous_version_id      TEXT DEFAULT NULL REFERENCES industry_research_work_item_versions(id) ON DELETE RESTRICT,
          request_id               TEXT NOT NULL UNIQUE,
          question                 TEXT NOT NULL,
          effort                   TEXT NOT NULL CHECK (effort IN ('quick_pass', 'standard_validation', 'deep_research')),
          conclusion_sensitivity   TEXT NOT NULL CHECK (conclusion_sensitivity IN ('low', 'medium', 'high')),
          evidence_uncertainty     TEXT NOT NULL CHECK (evidence_uncertainty IN ('low', 'medium', 'high')),
          change_velocity          TEXT NOT NULL CHECK (change_velocity IN ('low', 'medium', 'high')),
          stop_reason              TEXT DEFAULT NULL,
          next_trigger_metric      TEXT DEFAULT NULL,
          affected_objects_json    TEXT NOT NULL DEFAULT '[]',
          status                   TEXT NOT NULL CHECK (status IN ('open', 'blocked', 'completed', 'stopped')),
          created_at               INTEGER NOT NULL,
          UNIQUE(work_item_id, version)
        );
        CREATE INDEX idx_industry_research_work_items_project
          ON industry_research_work_item_versions(project_id, work_item_id, version DESC);
  
        CREATE TABLE industry_research_scenario_set_versions (
          id                    TEXT PRIMARY KEY,
          scenario_set_id       TEXT NOT NULL,
          project_id            TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          company_id            TEXT DEFAULT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          version               INTEGER NOT NULL CHECK (version > 0),
          previous_version_id   TEXT DEFAULT NULL REFERENCES industry_research_scenario_set_versions(id) ON DELETE RESTRICT,
          request_id            TEXT NOT NULL UNIQUE,
          data_as_of            TEXT NOT NULL,
          valuation_date        TEXT DEFAULT NULL,
          created_at            INTEGER NOT NULL,
          UNIQUE(scenario_set_id, version)
        );
        CREATE INDEX idx_industry_research_scenario_sets_project
          ON industry_research_scenario_set_versions(project_id, company_id, scenario_set_id, version DESC);
        CREATE TABLE industry_research_scenarios (
          id                       TEXT PRIMARY KEY,
          scenario_set_version_id  TEXT NOT NULL REFERENCES industry_research_scenario_set_versions(id) ON DELETE RESTRICT,
          name                     TEXT NOT NULL CHECK (name IN ('bear', 'base', 'bull')),
          weight_pct               REAL DEFAULT NULL CHECK (weight_pct IS NULL OR (weight_pct >= 0 AND weight_pct <= 100)),
          assumptions_json         TEXT NOT NULL DEFAULT '{}',
          fact_ids_json            TEXT NOT NULL DEFAULT '[]',
          UNIQUE(scenario_set_version_id, name)
        );
  
        CREATE TABLE industry_research_decisions (
          id          TEXT PRIMARY KEY,
          project_id  TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          company_id  TEXT DEFAULT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          created_at  INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_decisions_project
          ON industry_research_decisions(project_id, company_id, created_at DESC);
  
        CREATE TABLE industry_research_monitoring_item_versions (
          id                    TEXT PRIMARY KEY,
          monitoring_item_id    TEXT NOT NULL,
          project_id            TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          version               INTEGER NOT NULL CHECK (version > 0),
          previous_version_id   TEXT DEFAULT NULL REFERENCES industry_research_monitoring_item_versions(id) ON DELETE RESTRICT,
          request_id            TEXT NOT NULL UNIQUE,
          name                  TEXT NOT NULL,
          value_kind            TEXT NOT NULL CHECK (value_kind IN ('number', 'text', 'event')),
          frequency             TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly', 'event_driven')),
          source_name           TEXT NOT NULL,
          source_ref            TEXT DEFAULT NULL,
          unit                  TEXT DEFAULT NULL,
          timing_type           TEXT NOT NULL CHECK (timing_type IN ('leading', 'coincident', 'lagging', 'unknown')),
          stale_after_ms        INTEGER NOT NULL CHECK (stale_after_ms > 0),
          next_review_at        INTEGER DEFAULT NULL,
          hypothesis_ids_json   TEXT NOT NULL DEFAULT '[]',
          scenario_set_ids_json TEXT NOT NULL DEFAULT '[]',
          decision_ids_json     TEXT NOT NULL DEFAULT '[]',
          status                TEXT NOT NULL CHECK (status IN ('active', 'paused', 'closed')),
          created_at            INTEGER NOT NULL,
          UNIQUE(monitoring_item_id, version)
        );
        CREATE INDEX idx_industry_research_monitoring_items_project
          ON industry_research_monitoring_item_versions(project_id, monitoring_item_id, version DESC);
  
        CREATE TABLE industry_research_monitoring_observations (
          id                         TEXT PRIMARY KEY,
          request_id                 TEXT NOT NULL UNIQUE,
          project_id                 TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          monitoring_item_id         TEXT NOT NULL,
          monitoring_item_version_id TEXT NOT NULL REFERENCES industry_research_monitoring_item_versions(id) ON DELETE RESTRICT,
          value_number               REAL DEFAULT NULL,
          value_text                 TEXT DEFAULT NULL,
          unit                       TEXT DEFAULT NULL,
          source_ref                 TEXT DEFAULT NULL,
          observed_at                INTEGER NOT NULL,
          available_at               INTEGER NOT NULL,
          data_as_of                 TEXT NOT NULL,
          methodology_version        TEXT NOT NULL,
          created_at                 INTEGER NOT NULL,
          CHECK ((value_number IS NOT NULL AND value_text IS NULL) OR (value_number IS NULL AND value_text IS NOT NULL))
        );
        CREATE INDEX idx_industry_research_monitoring_observations_item
          ON industry_research_monitoring_observations(project_id, monitoring_item_id, observed_at DESC, id DESC);
  
        CREATE TABLE industry_research_decision_trigger_versions (
          id                         TEXT PRIMARY KEY,
          trigger_id                 TEXT NOT NULL,
          project_id                 TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          decision_id                TEXT NOT NULL REFERENCES industry_research_decisions(id) ON DELETE RESTRICT,
          monitoring_item_id         TEXT NOT NULL,
          monitoring_item_version_id TEXT NOT NULL REFERENCES industry_research_monitoring_item_versions(id) ON DELETE RESTRICT,
          version                    INTEGER NOT NULL CHECK (version > 0),
          previous_version_id        TEXT DEFAULT NULL REFERENCES industry_research_decision_trigger_versions(id) ON DELETE RESTRICT,
          request_id                 TEXT NOT NULL UNIQUE,
          metric_name                TEXT NOT NULL,
          operator                   TEXT NOT NULL CHECK (operator IN ('gt', 'gte', 'lt', 'lte', 'eq', 'changed')),
          threshold_number           REAL DEFAULT NULL,
          threshold_text             TEXT DEFAULT NULL,
          validation_window_ms       INTEGER NOT NULL CHECK (validation_window_ms > 0),
          action_if_not_triggered    TEXT NOT NULL CHECK (action_if_not_triggered IN ('continue_research', 'wait_financial_validation', 'wait_price', 'monitor', 'exclude')),
          proposed_action_if_triggered TEXT NOT NULL CHECK (proposed_action_if_triggered IN ('continue_research', 'wait_financial_validation', 'wait_price', 'monitor', 'exclude')),
          expires_at                 INTEGER DEFAULT NULL,
          status                     TEXT NOT NULL CHECK (status IN ('active', 'disabled')),
          created_at                 INTEGER NOT NULL,
          CHECK ((operator = 'changed' AND threshold_number IS NULL AND threshold_text IS NULL) OR
                 (operator != 'changed' AND ((threshold_number IS NOT NULL AND threshold_text IS NULL) OR (threshold_number IS NULL AND threshold_text IS NOT NULL)))),
          UNIQUE(trigger_id, version)
        );
        CREATE INDEX idx_industry_research_trigger_versions_project
          ON industry_research_decision_trigger_versions(project_id, trigger_id, version DESC);
  
        CREATE TABLE industry_research_decision_trigger_evaluations (
          id                 TEXT PRIMARY KEY,
          request_id         TEXT NOT NULL UNIQUE,
          project_id         TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          trigger_id         TEXT NOT NULL,
          trigger_version_id TEXT NOT NULL REFERENCES industry_research_decision_trigger_versions(id) ON DELETE RESTRICT,
          observation_id     TEXT DEFAULT NULL REFERENCES industry_research_monitoring_observations(id) ON DELETE RESTRICT,
          result             TEXT NOT NULL CHECK (result IN ('not_triggered', 'pending_review', 'blocked', 'expired')),
          result_reason      TEXT NOT NULL,
          evaluated_at       INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_trigger_evaluations_project
          ON industry_research_decision_trigger_evaluations(project_id, trigger_id, evaluated_at DESC);
  
        CREATE TABLE industry_research_decision_events (
          id                           TEXT PRIMARY KEY,
          request_id                   TEXT NOT NULL UNIQUE,
          decision_id                  TEXT NOT NULL REFERENCES industry_research_decisions(id) ON DELETE RESTRICT,
          project_id                   TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          previous_event_id            TEXT DEFAULT NULL REFERENCES industry_research_decision_events(id) ON DELETE RESTRICT,
          event_type                   TEXT NOT NULL CHECK (event_type IN ('created', 'maintained', 'upgraded', 'downgraded', 'invalidated', 'closed')),
          action                       TEXT NOT NULL CHECK (action IN ('continue_research', 'wait_financial_validation', 'wait_price', 'monitor', 'exclude')),
          rationale                    TEXT NOT NULL,
          data_as_of                   TEXT NOT NULL,
          valuation_date               TEXT DEFAULT NULL,
          valid_until                  INTEGER NOT NULL,
          invalidation_condition       TEXT NOT NULL,
          skill_snapshot_id            TEXT NOT NULL REFERENCES industry_research_skill_snapshots(id) ON DELETE RESTRICT,
          research_snapshot_id         TEXT NOT NULL REFERENCES industry_research_snapshots(id) ON DELETE RESTRICT,
          scenario_set_version_id      TEXT DEFAULT NULL REFERENCES industry_research_scenario_set_versions(id) ON DELETE RESTRICT,
          work_item_ids_json           TEXT NOT NULL DEFAULT '[]',
          fact_ids_json                TEXT NOT NULL DEFAULT '[]',
          evidence_ids_json            TEXT NOT NULL DEFAULT '[]',
          hypothesis_ids_json          TEXT NOT NULL DEFAULT '[]',
          source_trigger_evaluation_id TEXT DEFAULT NULL REFERENCES industry_research_decision_trigger_evaluations(id) ON DELETE RESTRICT,
          created_at                   INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_decision_events_decision
          ON industry_research_decision_events(project_id, decision_id, created_at DESC, id DESC);
  
        CREATE TABLE industry_research_review_events (
          id                TEXT PRIMARY KEY,
          request_id        TEXT NOT NULL UNIQUE,
          review_group_id   TEXT NOT NULL,
          project_id        TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          previous_event_id TEXT DEFAULT NULL REFERENCES industry_research_review_events(id) ON DELETE RESTRICT,
          kind              TEXT NOT NULL CHECK (kind IN ('skill_adoption', 'trigger', 'project_boundary', 'hypothesis_due', 'financial_validation', 'monitoring_stale', 'decision_expiry', 'work_item')),
          subject_kind      TEXT NOT NULL,
          subject_id        TEXT NOT NULL,
          source_event_id   TEXT DEFAULT NULL,
          state             TEXT NOT NULL CHECK (state IN ('pending', 'confirmed', 'dismissed')),
          reason            TEXT NOT NULL,
          payload_json      TEXT NOT NULL DEFAULT '{}',
          created_at        INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_review_events_project
          ON industry_research_review_events(project_id, review_group_id, created_at DESC, id DESC);
  
        CREATE TRIGGER industry_research_skill_adoptions_no_update BEFORE UPDATE ON industry_research_skill_adoption_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_skill_adoptions_no_delete BEFORE DELETE ON industry_research_skill_adoption_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_work_items_no_update BEFORE UPDATE ON industry_research_work_item_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_work_items_no_delete BEFORE DELETE ON industry_research_work_item_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_scenario_sets_no_update BEFORE UPDATE ON industry_research_scenario_set_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_scenario_sets_no_delete BEFORE DELETE ON industry_research_scenario_set_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_scenarios_no_update BEFORE UPDATE ON industry_research_scenarios BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_scenarios_no_delete BEFORE DELETE ON industry_research_scenarios BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_decisions_no_update BEFORE UPDATE ON industry_research_decisions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_decisions_no_delete BEFORE DELETE ON industry_research_decisions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_monitoring_items_no_update BEFORE UPDATE ON industry_research_monitoring_item_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_monitoring_items_no_delete BEFORE DELETE ON industry_research_monitoring_item_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_monitoring_observations_no_update BEFORE UPDATE ON industry_research_monitoring_observations BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_monitoring_observations_no_delete BEFORE DELETE ON industry_research_monitoring_observations BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_trigger_versions_no_update BEFORE UPDATE ON industry_research_decision_trigger_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_trigger_versions_no_delete BEFORE DELETE ON industry_research_decision_trigger_versions BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_trigger_evaluations_no_update BEFORE UPDATE ON industry_research_decision_trigger_evaluations BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_trigger_evaluations_no_delete BEFORE DELETE ON industry_research_decision_trigger_evaluations BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_decision_events_no_update BEFORE UPDATE ON industry_research_decision_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_decision_events_no_delete BEFORE DELETE ON industry_research_decision_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_review_events_no_update BEFORE UPDATE ON industry_research_review_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_review_events_no_delete BEFORE DELETE ON industry_research_review_events BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
      `
    },
  {
      // FR-230 第181C: 市场基准、前复权、估值与不可变决策上下文
      version: 109,
      sql: `
        CREATE TABLE security_adjustment_factor_cache (
          ts_code     TEXT NOT NULL,
          trade_date  TEXT NOT NULL,
          adj_factor  REAL NOT NULL CHECK (adj_factor > 0),
          source      TEXT NOT NULL,
          fetched_at  INTEGER NOT NULL,
          PRIMARY KEY(ts_code, trade_date)
        );
        CREATE INDEX idx_security_adjustment_factor_date
          ON security_adjustment_factor_cache(trade_date DESC, ts_code);
  
        CREATE TABLE security_valuation_daily_cache (
          ts_code      TEXT NOT NULL,
          trade_date   TEXT NOT NULL,
          total_share  REAL DEFAULT NULL,
          float_share  REAL DEFAULT NULL,
          total_mv     REAL DEFAULT NULL,
          circ_mv      REAL DEFAULT NULL,
          pe_ttm       REAL DEFAULT NULL,
          pb           REAL DEFAULT NULL,
          ps_ttm       REAL DEFAULT NULL,
          dv_ttm       REAL DEFAULT NULL,
          source       TEXT NOT NULL,
          fetched_at   INTEGER NOT NULL,
          PRIMARY KEY(ts_code, trade_date)
        );
        CREATE INDEX idx_security_valuation_daily_date
          ON security_valuation_daily_cache(trade_date DESC, ts_code);
  
        CREATE TABLE industry_research_market_sync_runs (
          id               TEXT PRIMARY KEY,
          request_id       TEXT NOT NULL UNIQUE,
          project_id       TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          company_id       TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          security_id      TEXT NOT NULL REFERENCES industry_research_securities(id) ON DELETE RESTRICT,
          ts_code          TEXT NOT NULL,
          benchmark_code   TEXT DEFAULT NULL,
          status           TEXT NOT NULL CHECK (status IN ('running', 'success', 'partial', 'failed')),
          result_json      TEXT NOT NULL DEFAULT '{}',
          data_start       TEXT DEFAULT NULL,
          data_end         TEXT DEFAULT NULL,
          fact_fingerprint TEXT DEFAULT NULL,
          error_code       TEXT DEFAULT NULL,
          started_at       INTEGER NOT NULL,
          completed_at     INTEGER DEFAULT NULL
        );
        CREATE INDEX idx_industry_research_market_sync_runs_scope
          ON industry_research_market_sync_runs(project_id, security_id, started_at DESC, id DESC);
  
        CREATE TABLE industry_research_market_snapshots (
          id                       TEXT PRIMARY KEY,
          request_id               TEXT NOT NULL UNIQUE,
          project_id               TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          company_id               TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          security_id              TEXT NOT NULL REFERENCES industry_research_securities(id) ON DELETE RESTRICT,
          ts_code                  TEXT NOT NULL,
          requested_valuation_date TEXT NOT NULL,
          market_date              TEXT DEFAULT NULL,
          benchmark_code           TEXT DEFAULT NULL,
          benchmark_name           TEXT DEFAULT NULL,
          raw_close                REAL DEFAULT NULL,
          status                   TEXT NOT NULL CHECK (status IN ('ok', 'degraded', 'blocked')),
          reason_json              TEXT NOT NULL DEFAULT '[]',
          market_data_json         TEXT NOT NULL,
          fact_fingerprint         TEXT NOT NULL,
          methodology_version      TEXT NOT NULL,
          created_at               INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_market_snapshots_scope
          ON industry_research_market_snapshots(project_id, company_id, security_id, created_at DESC, id DESC);
  
        ALTER TABLE industry_research_scenario_set_versions
          ADD COLUMN valuation_method TEXT DEFAULT NULL CHECK (valuation_method IS NULL OR valuation_method IN ('pe', 'pb_roe', 'ev_ebitda', 'dcf', 'sotp', 'nav'));
        ALTER TABLE industry_research_scenario_set_versions
          ADD COLUMN methodology_version TEXT DEFAULT NULL;
        ALTER TABLE industry_research_scenarios
          ADD COLUMN valuation_inputs_json TEXT NOT NULL DEFAULT '{}';
  
        CREATE TABLE industry_research_valuation_snapshots (
          id                      TEXT PRIMARY KEY,
          request_id              TEXT NOT NULL UNIQUE,
          project_id              TEXT NOT NULL REFERENCES industry_research_projects(id) ON DELETE RESTRICT,
          company_id              TEXT NOT NULL REFERENCES industry_research_companies(id) ON DELETE RESTRICT,
          scenario_set_version_id TEXT NOT NULL REFERENCES industry_research_scenario_set_versions(id) ON DELETE RESTRICT,
          market_snapshot_id      TEXT NOT NULL REFERENCES industry_research_market_snapshots(id) ON DELETE RESTRICT,
          valuation_method        TEXT NOT NULL CHECK (valuation_method IN ('pe', 'pb_roe', 'ev_ebitda', 'dcf', 'sotp', 'nav')),
          status                  TEXT NOT NULL CHECK (status IN ('ok', 'degraded', 'blocked')),
          input_json              TEXT NOT NULL,
          output_json             TEXT NOT NULL,
          fact_ids_json           TEXT NOT NULL DEFAULT '[]',
          formula_version         TEXT NOT NULL,
          created_at              INTEGER NOT NULL
        );
        CREATE INDEX idx_industry_research_valuation_snapshots_scope
          ON industry_research_valuation_snapshots(project_id, company_id, created_at DESC, id DESC);
  
        ALTER TABLE industry_research_decision_events
          ADD COLUMN market_snapshot_id TEXT DEFAULT NULL REFERENCES industry_research_market_snapshots(id) ON DELETE RESTRICT;
        ALTER TABLE industry_research_decision_events
          ADD COLUMN valuation_snapshot_id TEXT DEFAULT NULL REFERENCES industry_research_valuation_snapshots(id) ON DELETE RESTRICT;
  
        CREATE TRIGGER industry_research_market_sync_runs_no_update
          BEFORE UPDATE ON industry_research_market_sync_runs
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_market_sync_runs_no_delete
          BEFORE DELETE ON industry_research_market_sync_runs
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_market_snapshots_no_update
          BEFORE UPDATE ON industry_research_market_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_market_snapshots_no_delete
          BEFORE DELETE ON industry_research_market_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_valuation_snapshots_no_update
          BEFORE UPDATE ON industry_research_valuation_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
        CREATE TRIGGER industry_research_valuation_snapshots_no_delete
          BEFORE DELETE ON industry_research_valuation_snapshots
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
      `
    },
  {
      // FR-240: 仅升级未修改的旧系统默认文章分析提示词
      version: 110,
      sql: `
        UPDATE ai_config
        SET presetPrompt = '${DEFAULT_ARTICLE_ANALYSIS_PROMPT.replace(/'/g, "''")}'
        WHERE presetPrompt = '${LEGACY_DEFAULT_ARTICLE_ANALYSIS_PROMPT.replace(/'/g, "''")}';
  
        UPDATE provider_configs
        SET presetPrompt = '${DEFAULT_ARTICLE_ANALYSIS_PROMPT.replace(/'/g, "''")}'
        WHERE presetPrompt = '${LEGACY_DEFAULT_ARTICLE_ANALYSIS_PROMPT.replace(/'/g, "''")}';
      `
    },
  {
      // FR-241: 今日看板筛选不再依赖按 renderer origin 隔离的 localStorage
      version: 111,
      sql: `
        ALTER TABLE app_settings ADD COLUMN decision_center_filters_json TEXT DEFAULT NULL;
      `
    },
  {
      // FR-243: 保存来源可核验的板块资金事实，旧成交方向估算不再冒充资金流
      version: 112,
      sql: `
        CREATE TABLE sector_flow_observations (
          trade_date                 TEXT NOT NULL,
          provider                   TEXT NOT NULL CHECK (provider IN ('eastmoney','local_estimate')),
          scope                      TEXT NOT NULL CHECK (scope IN ('concept','industry')),
          board_code                 TEXT NOT NULL,
          board_name                 TEXT NOT NULL,
          metric_kind                TEXT NOT NULL CHECK (metric_kind IN ('verified_flow','turnover_strength')),
          total_amount               REAL NOT NULL,
          turnover_direction_strength REAL,
          main_net_inflow            REAL,
          main_net_inflow_rate       REAL,
          super_large_net_inflow     REAL,
          super_large_net_inflow_rate REAL,
          large_net_inflow           REAL,
          large_net_inflow_rate      REAL,
          medium_net_inflow          REAL,
          medium_net_inflow_rate     REAL,
          small_net_inflow           REAL,
          small_net_inflow_rate      REAL,
          weighted_change            REAL NOT NULL,
          total_market_cap           REAL,
          member_count               INTEGER NOT NULL DEFAULT 0,
          up_count                   INTEGER NOT NULL DEFAULT 0,
          down_count                 INTEGER NOT NULL DEFAULT 0,
          flat_count                 INTEGER NOT NULL DEFAULT 0,
          leader_json                TEXT,
          core_stocks_json           TEXT NOT NULL DEFAULT '[]',
          related_themes_json        TEXT NOT NULL DEFAULT '[]',
          source_updated_at          INTEGER,
          captured_at                INTEGER NOT NULL,
          quality_json               TEXT NOT NULL DEFAULT '{}',
          PRIMARY KEY (trade_date, provider, scope, board_code, metric_kind)
        );
        CREATE INDEX idx_sector_flow_observations_date
          ON sector_flow_observations(metric_kind, provider, trade_date DESC);
        CREATE INDEX idx_sector_flow_observations_board
          ON sector_flow_observations(scope, board_code, trade_date DESC);
  
        UPDATE decision_signals
        SET status = 'EXPIRED',
            updated_at = CAST(strftime('%s', 'now') AS INTEGER) * 1000
        WHERE strategy_key = 'sectorFlow.netInflowTop'
          AND status IN ('NEW','READ','WATCHING');
      `
    },
  {
      // FR-246: 只保存用户显式执行的关键数据质量快照
      version: 113,
      sql: `
        CREATE TABLE data_quality_runs (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          checked_at    INTEGER NOT NULL,
          status        TEXT NOT NULL CHECK (status IN ('reliable','degraded','blocked')),
          fingerprint   TEXT NOT NULL,
          snapshot_json TEXT NOT NULL,
          created_at    INTEGER NOT NULL
        );
        CREATE INDEX idx_data_quality_runs_checked
          ON data_quality_runs(checked_at DESC, id DESC);
      `
    },
  {
      // FR-248: AI研判评测运行与逐样本规则结果
      version: 114,
      sql: `
        CREATE TABLE ai_evaluation_runs (
          id                          INTEGER PRIMARY KEY AUTOINCREMENT,
          suite_id                    TEXT NOT NULL,
          suite_version               TEXT NOT NULL,
          suite_fingerprint           TEXT NOT NULL,
          provider                    TEXT NOT NULL,
          model                       TEXT NOT NULL,
          business_prompt_fingerprint TEXT NOT NULL,
          evaluation_prompt_fingerprint TEXT NOT NULL,
          status                      TEXT NOT NULL CHECK (status IN ('running','completed','failed')),
          progress_current            INTEGER NOT NULL DEFAULT 0,
          progress_total              INTEGER NOT NULL,
          current_case_id             TEXT,
          total_score                 REAL,
          conclusion                  TEXT CHECK (conclusion IS NULL OR conclusion IN ('passed','warning','failed')),
          dimension_scores_json       TEXT,
          input_tokens                INTEGER,
          output_tokens               INTEGER,
          total_tokens                INTEGER,
          error_message               TEXT,
          started_at                  INTEGER NOT NULL,
          completed_at                INTEGER,
          created_at                  INTEGER NOT NULL
        );
        CREATE INDEX idx_ai_evaluation_runs_recent
          ON ai_evaluation_runs(created_at DESC, id DESC);
        CREATE INDEX idx_ai_evaluation_runs_identity
          ON ai_evaluation_runs(suite_id, suite_version, provider, model, business_prompt_fingerprint, created_at DESC);
  
        CREATE TABLE ai_evaluation_case_results (
          run_id        INTEGER NOT NULL,
          case_id       TEXT NOT NULL,
          title         TEXT NOT NULL,
          kind          TEXT NOT NULL CHECK (kind IN ('round1','round2')),
          status        TEXT NOT NULL CHECK (status IN ('passed','warning','failed')),
          score         REAL NOT NULL,
          rules_json    TEXT NOT NULL,
          response_text TEXT NOT NULL,
          input_tokens  INTEGER,
          output_tokens INTEGER,
          total_tokens  INTEGER,
          error_message TEXT,
          completed_at  INTEGER NOT NULL,
          PRIMARY KEY (run_id, case_id),
          FOREIGN KEY (run_id) REFERENCES ai_evaluation_runs(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_ai_evaluation_case_results_run
          ON ai_evaluation_case_results(run_id, completed_at ASC);
      `
    },
  {
      // FR-165/198/203: 决策信号生命周期与重复补种噪声纠偏
      version: 115,
      sql: `
        DELETE FROM decision_signal_events
        WHERE event_type = 'UPDATED';
  
        UPDATE decision_signals
        SET occurrence_count = 1
        WHERE occurrence_count != 1;
  
        UPDATE decision_signals
        SET expire_at = signal_time + 7 * 24 * 60 * 60 * 1000
        WHERE source_module = 'trend'
          AND expire_at = signal_time + 24 * 60 * 60 * 1000;
  
        UPDATE decision_signals
        SET expire_at = signal_time + 3 * 24 * 60 * 60 * 1000
        WHERE source_module IN ('news', 'ai')
          AND expire_at = signal_time + 24 * 60 * 60 * 1000;
  
        UPDATE decision_signals
        SET expire_at = CAST(strftime('%s', signal_time / 1000, 'unixepoch', '+8 hours', 'start of day', '-8 hours') AS INTEGER) * 1000
          + (15 * 60 + 30) * 60 * 1000
        WHERE source_module = 'short_term'
          AND expire_at = signal_time + 24 * 60 * 60 * 1000;
      `
    }
]
