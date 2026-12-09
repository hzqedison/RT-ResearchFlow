import type { DatabaseMigration } from './types'

export const MIGRATIONS_V116_137: readonly DatabaseMigration[] = [
  {
      // FR-249: 资讯发布时间可信状态、历史日期恢复与归档口径纠偏
      version: 116,
      sql: `
        ALTER TABLE briefings ADD COLUMN publicationTimeStatus TEXT NOT NULL DEFAULT 'exact'
          CHECK (publicationTimeStatus IN ('exact','date_only','collected_fallback'));
        ALTER TABLE daily_archive ADD COLUMN uncertainTimeCount INTEGER NOT NULL DEFAULT 0;
        CREATE INDEX idx_briefings_publication_time_status
          ON briefings(publicationTimeStatus, publishedDateBJ);
  
        UPDATE briefings
        SET publicationTimeStatus = 'collected_fallback'
        WHERE ABS(publishedAt - collectedAt) <= 5 * 60 * 1000
           OR publishedAt > collectedAt + 15 * 60 * 1000
           OR publishedDateBJ > date(collectedAt / 1000, 'unixepoch', '+8 hours');
  
        UPDATE briefings
        SET publishedDateBJ =
              substr(originalUrl, instr(originalUrl, '/article/') + 9, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/article/') + 13, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/article/') + 15, 2),
            publishedAt = CAST(strftime('%s',
              substr(originalUrl, instr(originalUrl, '/article/') + 9, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/article/') + 13, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/article/') + 15, 2) || ' 00:00:00',
              '-8 hours') AS INTEGER) * 1000,
            publicationTimeStatus = 'date_only'
        WHERE publicationTimeStatus = 'collected_fallback'
          AND originalUrl LIKE '%21jingji.com%/article/%'
          AND substr(originalUrl, instr(originalUrl, '/article/') + 9, 8) GLOB '20[0-9][0-9][0-1][0-9][0-3][0-9]'
          AND strftime('%s',
            substr(originalUrl, instr(originalUrl, '/article/') + 9, 4) || '-' ||
            substr(originalUrl, instr(originalUrl, '/article/') + 13, 2) || '-' ||
            substr(originalUrl, instr(originalUrl, '/article/') + 15, 2) || ' 00:00:00',
            '-8 hours') IS NOT NULL;
  
        UPDATE briefings
        SET publishedDateBJ =
              substr(originalUrl, instr(originalUrl, '/n1/') + 4, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/n1/') + 9, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/n1/') + 11, 2),
            publishedAt = CAST(strftime('%s',
              substr(originalUrl, instr(originalUrl, '/n1/') + 4, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/n1/') + 9, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/n1/') + 11, 2) || ' 00:00:00',
              '-8 hours') AS INTEGER) * 1000,
            publicationTimeStatus = 'date_only'
        WHERE publicationTimeStatus = 'collected_fallback'
          AND originalUrl LIKE '%people.com.cn%/n1/%'
          AND substr(originalUrl, instr(originalUrl, '/n1/') + 4, 4) GLOB '20[0-9][0-9]'
          AND strftime('%s',
            substr(originalUrl, instr(originalUrl, '/n1/') + 4, 4) || '-' ||
            substr(originalUrl, instr(originalUrl, '/n1/') + 9, 2) || '-' ||
            substr(originalUrl, instr(originalUrl, '/n1/') + 11, 2) || ' 00:00:00',
            '-8 hours') IS NOT NULL;
  
        UPDATE briefings
        SET publishedDateBJ = substr(originalUrl, instr(originalUrl, '/20') + 1, 10),
            publishedAt = CAST(strftime('%s',
              substr(originalUrl, instr(originalUrl, '/20') + 1, 10) || ' 00:00:00',
              '-8 hours') AS INTEGER) * 1000,
            publicationTimeStatus = 'date_only'
        WHERE publicationTimeStatus = 'collected_fallback'
          AND (originalUrl LIKE '%caixin.com%' OR originalUrl LIKE '%xinhuanet.com%')
          AND substr(originalUrl, instr(originalUrl, '/20') + 1, 10)
            GLOB '20[0-9][0-9]-[0-1][0-9]-[0-3][0-9]'
          AND strftime('%s',
            substr(originalUrl, instr(originalUrl, '/20') + 1, 10) || ' 00:00:00',
            '-8 hours') IS NOT NULL;
  
        UPDATE briefings
        SET publishedDateBJ =
              substr(originalUrl, instr(originalUrl, '/20') + 1, 7) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 9, 2),
            publishedAt = CAST(strftime('%s',
              substr(originalUrl, instr(originalUrl, '/20') + 1, 7) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 9, 2) || ' 00:00:00',
              '-8 hours') AS INTEGER) * 1000,
            publicationTimeStatus = 'date_only'
        WHERE publicationTimeStatus = 'collected_fallback'
          AND originalUrl LIKE '%financialnews.com.cn%'
          AND substr(originalUrl, instr(originalUrl, '/20') + 1, 7)
            GLOB '20[0-9][0-9]-[0-1][0-9]'
          AND substr(originalUrl, instr(originalUrl, '/20') + 9, 2)
            GLOB '[0-3][0-9]'
          AND strftime('%s',
            substr(originalUrl, instr(originalUrl, '/20') + 1, 7) || '-' ||
            substr(originalUrl, instr(originalUrl, '/20') + 9, 2) || ' 00:00:00',
            '-8 hours') IS NOT NULL;
  
        UPDATE briefings
        SET publishedDateBJ =
              substr(originalUrl, instr(originalUrl, '/20') + 1, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 5, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 7, 2),
            publishedAt = CAST(strftime('%s',
              substr(originalUrl, instr(originalUrl, '/20') + 1, 4) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 5, 2) || '-' ||
              substr(originalUrl, instr(originalUrl, '/20') + 7, 2) || ' 00:00:00',
              '-8 hours') AS INTEGER) * 1000,
            publicationTimeStatus = 'date_only'
        WHERE publicationTimeStatus = 'collected_fallback'
          AND originalUrl LIKE '%xinhuanet.com%'
          AND substr(originalUrl, instr(originalUrl, '/20') + 1, 8)
            GLOB '20[0-9][0-9][0-1][0-9][0-3][0-9]'
          AND strftime('%s',
            substr(originalUrl, instr(originalUrl, '/20') + 1, 4) || '-' ||
            substr(originalUrl, instr(originalUrl, '/20') + 5, 2) || '-' ||
            substr(originalUrl, instr(originalUrl, '/20') + 7, 2) || ' 00:00:00',
            '-8 hours') IS NOT NULL;
  
        UPDATE ai_analysis_sessions
        SET briefingId = NULL
        WHERE briefingId IN (
          SELECT id FROM briefings
          WHERE trim(title) GLOB '评论(*)'
             OR trim(title) GLOB '评论（*）'
        );
        DELETE FROM briefings
        WHERE trim(title) GLOB '评论(*)'
           OR trim(title) GLOB '评论（*）';
  
        UPDATE ai_analysis_sessions
        SET briefingId = (
          SELECT MIN(keeper.id)
          FROM briefings keeper
          JOIN briefings duplicate
            ON keeper.sourceId = duplicate.sourceId
           AND trim(keeper.title) = trim(duplicate.title)
           AND keeper.publishedDateBJ = duplicate.publishedDateBJ
          WHERE duplicate.id = ai_analysis_sessions.briefingId
        )
        WHERE briefingId IN (
          SELECT duplicate.id
          FROM briefings duplicate
          WHERE duplicate.id != (
            SELECT MIN(keeper.id)
            FROM briefings keeper
            WHERE keeper.sourceId = duplicate.sourceId
              AND trim(keeper.title) = trim(duplicate.title)
              AND keeper.publishedDateBJ = duplicate.publishedDateBJ
          )
        );
        DELETE FROM briefings
        WHERE id != (
          SELECT MIN(keeper.id)
          FROM briefings keeper
          WHERE keeper.sourceId = briefings.sourceId
            AND trim(keeper.title) = trim(briefings.title)
            AND keeper.publishedDateBJ = briefings.publishedDateBJ
        );
  
        DELETE FROM daily_archive;
        INSERT INTO daily_archive (
          date, totalCount, unreadCount, criticalCount, uncertainTimeCount, updatedAt
        )
        SELECT
          publishedDateBJ,
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' AND isRead = 0 THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' AND impactRating = 'CRITICAL' THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus = 'collected_fallback' THEN 1 ELSE 0 END),
          CAST(strftime('%s', 'now') AS INTEGER) * 1000
        FROM briefings
        GROUP BY publishedDateBJ;
      `
    },
  {
      version: 117,
      sql: `
        UPDATE briefings
        SET publishedAt = collectedAt,
            publishedDateBJ = date(collectedAt / 1000, 'unixepoch', '+8 hours'),
            publicationTimeStatus = 'collected_fallback'
        WHERE publishedAt > collectedAt + 900000
           OR publishedDateBJ > date(collectedAt / 1000, 'unixepoch', '+8 hours');
  
        UPDATE ai_analysis_sessions
        SET briefingId = (
          SELECT MIN(keeper.id)
          FROM briefings keeper
          JOIN briefings duplicate
            ON keeper.sourceId = duplicate.sourceId
           AND trim(keeper.title) = trim(duplicate.title)
           AND keeper.publishedDateBJ = duplicate.publishedDateBJ
          WHERE duplicate.id = ai_analysis_sessions.briefingId
        )
        WHERE briefingId IN (
          SELECT duplicate.id
          FROM briefings duplicate
          WHERE duplicate.id != (
            SELECT MIN(keeper.id)
            FROM briefings keeper
            WHERE keeper.sourceId = duplicate.sourceId
              AND trim(keeper.title) = trim(duplicate.title)
              AND keeper.publishedDateBJ = duplicate.publishedDateBJ
          )
        );
        DELETE FROM briefings
        WHERE id != (
          SELECT MIN(keeper.id)
          FROM briefings keeper
          WHERE keeper.sourceId = briefings.sourceId
            AND trim(keeper.title) = trim(briefings.title)
            AND keeper.publishedDateBJ = briefings.publishedDateBJ
        );
  
        DELETE FROM daily_archive;
        INSERT INTO daily_archive (
          date, totalCount, unreadCount, criticalCount, uncertainTimeCount, updatedAt
        )
        SELECT
          publishedDateBJ,
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' AND isRead = 0 THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus != 'collected_fallback' AND impactRating = 'CRITICAL' THEN 1 ELSE 0 END),
          SUM(CASE WHEN publicationTimeStatus = 'collected_fallback' THEN 1 ELSE 0 END),
          CAST(strftime('%s', 'now') AS INTEGER) * 1000
        FROM briefings
        WHERE publishedDateBJ <= date('now', '+8 hours')
        GROUP BY publishedDateBJ;
      `
    },
  {
      version: 118,
      sql: `
        CREATE TABLE stock_fundamental_profiles (
          ts_code                  TEXT PRIMARY KEY,
          stock_code               TEXT NOT NULL,
          short_name               TEXT DEFAULT NULL,
          legal_name               TEXT DEFAULT NULL,
          security_type            TEXT DEFAULT NULL,
          trade_market             TEXT DEFAULT NULL,
          industry                 TEXT DEFAULT NULL,
          chairman                 TEXT DEFAULT NULL,
          legal_representative     TEXT DEFAULT NULL,
          website                  TEXT DEFAULT NULL,
          office_address           TEXT DEFAULT NULL,
          registered_capital_wan   REAL DEFAULT NULL,
          employee_count           INTEGER DEFAULT NULL,
          business_scope           TEXT DEFAULT NULL,
          company_profile          TEXT DEFAULT NULL,
          source                    TEXT NOT NULL,
          source_fact_date          TEXT DEFAULT NULL,
          fetched_at               INTEGER NOT NULL
        );
  
        CREATE TABLE stock_fundamental_financials (
          ts_code                    TEXT NOT NULL,
          stock_code                 TEXT NOT NULL,
          short_name                 TEXT DEFAULT NULL,
          report_date                TEXT NOT NULL,
          report_type                TEXT DEFAULT NULL,
          notice_date                TEXT DEFAULT NULL,
          update_date                TEXT DEFAULT NULL,
          currency                   TEXT DEFAULT NULL,
          total_revenue              REAL DEFAULT NULL,
          parent_net_profit          REAL DEFAULT NULL,
          deducted_net_profit        REAL DEFAULT NULL,
          revenue_yoy                REAL DEFAULT NULL,
          parent_net_profit_yoy      REAL DEFAULT NULL,
          deducted_net_profit_yoy    REAL DEFAULT NULL,
          weighted_roe               REAL DEFAULT NULL,
          gross_margin               REAL DEFAULT NULL,
          net_margin                 REAL DEFAULT NULL,
          debt_ratio                 REAL DEFAULT NULL,
          operating_cash_flow        REAL DEFAULT NULL,
          basic_eps                  REAL DEFAULT NULL,
          book_value_per_share       REAL DEFAULT NULL,
          source                     TEXT NOT NULL,
          source_version             TEXT NOT NULL,
          fetched_at                 INTEGER NOT NULL,
          PRIMARY KEY (ts_code, report_date, source_version)
        );
        CREATE INDEX idx_stock_fundamental_financials_latest
          ON stock_fundamental_financials(ts_code, report_date DESC, notice_date DESC, fetched_at DESC);
  
        CREATE TABLE stock_fundamental_sync_state (
          ts_code             TEXT NOT NULL,
          dataset             TEXT NOT NULL CHECK (dataset IN ('profile', 'financial')),
          status              TEXT NOT NULL CHECK (status IN ('available', 'failed')),
          last_attempt_at     INTEGER NOT NULL,
          last_success_at     INTEGER DEFAULT NULL,
          fact_date           TEXT DEFAULT NULL,
          last_error_code     TEXT DEFAULT NULL,
          rows_written        INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (ts_code, dataset)
        );
      `
    },
  {
      version: 119,
      sql: `
        CREATE TABLE stock_fundamental_announcements (
          ts_code                 TEXT NOT NULL,
          stock_code              TEXT NOT NULL,
          short_name              TEXT DEFAULT NULL,
          article_code            TEXT NOT NULL,
          title                   TEXT NOT NULL,
          notice_date             TEXT NOT NULL,
          display_at              INTEGER DEFAULT NULL,
          category_codes_json     TEXT NOT NULL DEFAULT '[]',
          category_names_json     TEXT NOT NULL DEFAULT '[]',
          source                  TEXT NOT NULL,
          source_url              TEXT NOT NULL,
          fetched_at              INTEGER NOT NULL,
          PRIMARY KEY (ts_code, article_code)
        );
        CREATE INDEX idx_stock_fundamental_announcements_latest
          ON stock_fundamental_announcements(
            ts_code, notice_date DESC, display_at DESC, article_code DESC
          );
  
        CREATE TABLE stock_fundamental_sync_state_v119 (
          ts_code             TEXT NOT NULL,
          dataset             TEXT NOT NULL CHECK (dataset IN ('profile', 'financial', 'announcement')),
          status              TEXT NOT NULL CHECK (status IN ('available', 'failed')),
          last_attempt_at     INTEGER NOT NULL,
          last_success_at     INTEGER DEFAULT NULL,
          fact_date           TEXT DEFAULT NULL,
          last_error_code     TEXT DEFAULT NULL,
          rows_written        INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (ts_code, dataset)
        );
        INSERT INTO stock_fundamental_sync_state_v119 (
          ts_code, dataset, status, last_attempt_at, last_success_at,
          fact_date, last_error_code, rows_written
        )
        SELECT
          ts_code, dataset, status, last_attempt_at, last_success_at,
          fact_date, last_error_code, rows_written
        FROM stock_fundamental_sync_state;
        DROP TABLE stock_fundamental_sync_state;
        ALTER TABLE stock_fundamental_sync_state_v119
          RENAME TO stock_fundamental_sync_state;
      `
    },
  {
      version: 120,
      sql: `
        CREATE TABLE research_access_profiles (
          id                       TEXT PRIMARY KEY,
          name                     TEXT NOT NULL,
          credential_hash          TEXT NOT NULL UNIQUE,
          credential_version       INTEGER NOT NULL DEFAULT 1 CHECK (credential_version >= 1),
          scopes_json              TEXT NOT NULL,
          scope_version            INTEGER NOT NULL DEFAULT 1 CHECK (scope_version >= 1),
          enabled                  INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
          created_at               INTEGER NOT NULL,
          updated_at               INTEGER NOT NULL,
          last_used_at             INTEGER DEFAULT NULL,
          revoked_at               INTEGER DEFAULT NULL,
          CHECK (length(trim(name)) BETWEEN 1 AND 60),
          CHECK (length(credential_hash) = 64)
        );
        CREATE INDEX idx_research_access_profiles_state
          ON research_access_profiles(revoked_at, enabled, updated_at DESC);
  
        CREATE TABLE research_access_operation_receipts (
          request_id               TEXT PRIMARY KEY,
          operation                TEXT NOT NULL CHECK (operation IN ('create', 'update', 'rotate', 'revoke')),
          profile_id               TEXT NOT NULL,
          created_at               INTEGER NOT NULL,
          FOREIGN KEY (profile_id) REFERENCES research_access_profiles(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_research_access_operation_profile
          ON research_access_operation_receipts(profile_id, created_at DESC);
  
        CREATE TABLE research_access_audit (
          id                       INTEGER PRIMARY KEY AUTOINCREMENT,
          request_id               TEXT NOT NULL UNIQUE,
          session_id               TEXT DEFAULT NULL,
          profile_id               TEXT DEFAULT NULL,
          profile_name_snapshot    TEXT DEFAULT NULL,
          surface                  TEXT NOT NULL CHECK (surface IN ('mcp', 'cli')),
          external_tool_name       TEXT DEFAULT NULL,
          tool_id                  TEXT DEFAULT NULL,
          input_sha256             TEXT DEFAULT NULL,
          input_summary_json       TEXT DEFAULT NULL,
          as_of                    TEXT DEFAULT NULL,
          decision                 TEXT NOT NULL CHECK (decision IN ('allowed', 'blocked')),
          scope_version            INTEGER DEFAULT NULL,
          tool_status              TEXT DEFAULT NULL,
          error_code               TEXT DEFAULT NULL,
          duration_ms              INTEGER NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
          result_bytes             INTEGER NOT NULL DEFAULT 0 CHECK (result_bytes >= 0),
          result_sha256            TEXT DEFAULT NULL,
          created_at               INTEGER NOT NULL,
          FOREIGN KEY (profile_id) REFERENCES research_access_profiles(id) ON DELETE SET NULL
        );
        CREATE INDEX idx_research_access_audit_profile_time
          ON research_access_audit(profile_id, created_at DESC, id DESC);
        CREATE INDEX idx_research_access_audit_time
          ON research_access_audit(created_at DESC, id DESC);
      `
    },
  {
      version: 121,
      sql: `
        CREATE TABLE research_agent_runs (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          request_id                 TEXT NOT NULL UNIQUE CHECK (length(request_id) = 36),
          request_fingerprint        TEXT NOT NULL CHECK (length(request_fingerprint) = 64),
          parent_run_id              TEXT DEFAULT NULL,
          discussion_session_id      INTEGER DEFAULT NULL,
          question                   TEXT NOT NULL CHECK (length(trim(question)) BETWEEN 10 AND 8000),
          context_snapshot_json      TEXT NOT NULL CHECK (json_valid(context_snapshot_json) AND length(context_snapshot_json) <= 524288),
          context_snapshot_sha256    TEXT NOT NULL CHECK (length(context_snapshot_sha256) = 64),
          subjects_json              TEXT NOT NULL CHECK (json_valid(subjects_json) AND length(subjects_json) <= 32768),
          include_portfolio          INTEGER NOT NULL DEFAULT 0 CHECK (include_portfolio IN (0, 1)),
          as_of                      TEXT NOT NULL CHECK (length(as_of) = 8 AND as_of NOT GLOB '*[^0-9]*'),
          status                     TEXT NOT NULL CHECK (status IN ('queued', 'running', 'paused', 'needs_attention', 'succeeded', 'failed', 'cancelled')),
          phase                      TEXT NOT NULL CHECK (phase IN ('planning', 'tooling', 'synthesis', 'audit', 'persist')),
          outcome                    TEXT DEFAULT NULL CHECK (outcome IS NULL OR outcome IN ('complete', 'partial', 'blocked')),
          provider                   TEXT NOT NULL CHECK (length(trim(provider)) BETWEEN 1 AND 80),
          model                      TEXT NOT NULL CHECK (length(trim(model)) BETWEEN 1 AND 160),
          model_config_fingerprint   TEXT NOT NULL CHECK (length(model_config_fingerprint) = 64),
          prompt_rule_version        TEXT NOT NULL CHECK (length(trim(prompt_rule_version)) BETWEEN 1 AND 80),
          tool_registry_version      TEXT NOT NULL CHECK (length(trim(tool_registry_version)) BETWEEN 1 AND 80),
          budget_json                TEXT NOT NULL CHECK (json_valid(budget_json) AND length(budget_json) <= 32768),
          plan_json                  TEXT DEFAULT NULL CHECK (plan_json IS NULL OR (json_valid(plan_json) AND length(plan_json) <= 131072)),
          plan_sha256                TEXT DEFAULT NULL CHECK (plan_sha256 IS NULL OR length(plan_sha256) = 64),
          evidence_snapshot_sha256   TEXT DEFAULT NULL CHECK (evidence_snapshot_sha256 IS NULL OR length(evidence_snapshot_sha256) = 64),
          report_markdown            TEXT DEFAULT NULL CHECK (report_markdown IS NULL OR length(report_markdown) <= 30000),
          report_sha256              TEXT DEFAULT NULL CHECK (report_sha256 IS NULL OR length(report_sha256) = 64),
          audit_json                 TEXT DEFAULT NULL CHECK (audit_json IS NULL OR (json_valid(audit_json) AND length(audit_json) <= 262144)),
          model_call_count           INTEGER NOT NULL DEFAULT 0 CHECK (model_call_count BETWEEN 0 AND 6),
          tool_call_count            INTEGER NOT NULL DEFAULT 0 CHECK (tool_call_count BETWEEN 0 AND 8),
          tool_result_bytes          INTEGER NOT NULL DEFAULT 0 CHECK (tool_result_bytes BETWEEN 0 AND 2097152),
          input_tokens               INTEGER NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
          output_tokens              INTEGER NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
          total_tokens               INTEGER NOT NULL DEFAULT 0 CHECK (total_tokens >= 0),
          usage_status               TEXT NOT NULL DEFAULT 'not_started' CHECK (usage_status IN ('not_started', 'complete', 'partial', 'unknown')),
          estimated_cost             REAL NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
          cost_currency              TEXT DEFAULT NULL,
          cost_status                TEXT NOT NULL DEFAULT 'not_started' CHECK (cost_status IN ('not_started', 'complete', 'partial', 'unknown')),
          cancel_requested           INTEGER NOT NULL DEFAULT 0 CHECK (cancel_requested IN (0, 1)),
          lease_owner                TEXT DEFAULT NULL,
          lease_expires_at           INTEGER DEFAULT NULL,
          revision                   INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          retryable                  INTEGER NOT NULL DEFAULT 0 CHECK (retryable IN (0, 1)),
          created_at                 INTEGER NOT NULL,
          started_at                 INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          CHECK ((plan_json IS NULL) = (plan_sha256 IS NULL)),
          CHECK ((report_markdown IS NULL) = (report_sha256 IS NULL)),
          CHECK ((status = 'succeeded' AND outcome IS NOT NULL) OR (status <> 'succeeded' AND outcome IS NULL)),
          CHECK (status <> 'running' OR (lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL)),
          FOREIGN KEY (parent_run_id) REFERENCES research_agent_runs(id) ON DELETE SET NULL
        );
        CREATE INDEX idx_research_agent_runs_status_time
          ON research_agent_runs(status, updated_at DESC, id);
        CREATE INDEX idx_research_agent_runs_discussion
          ON research_agent_runs(discussion_session_id, created_at DESC);
        CREATE UNIQUE INDEX idx_research_agent_runs_single_running
          ON research_agent_runs(status) WHERE status = 'running';
  
        CREATE TABLE research_agent_steps (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          run_id                     TEXT NOT NULL,
          ordinal                    INTEGER NOT NULL CHECK (ordinal >= 1),
          kind                       TEXT NOT NULL CHECK (kind IN ('planning', 'tooling', 'synthesis', 'audit', 'persist')),
          status                     TEXT NOT NULL CHECK (status IN ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
          predecessor_step_id        TEXT DEFAULT NULL,
          input_json                 TEXT NOT NULL CHECK (json_valid(input_json) AND length(input_json) <= 131072),
          input_sha256               TEXT NOT NULL CHECK (length(input_sha256) = 64),
          output_sha256              TEXT DEFAULT NULL CHECK (output_sha256 IS NULL OR length(output_sha256) = 64),
          artifact_json              TEXT DEFAULT NULL CHECK (artifact_json IS NULL OR (json_valid(artifact_json) AND length(artifact_json) <= 262144)),
          attempt_count              INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
          revision                   INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          created_at                 INTEGER NOT NULL,
          started_at                 INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          CHECK ((artifact_json IS NULL AND output_sha256 IS NULL) OR (artifact_json IS NOT NULL AND output_sha256 IS NOT NULL)),
          UNIQUE (run_id, ordinal),
          UNIQUE (id, run_id),
          FOREIGN KEY (run_id) REFERENCES research_agent_runs(id) ON DELETE CASCADE,
          FOREIGN KEY (predecessor_step_id) REFERENCES research_agent_steps(id) ON DELETE SET NULL
        );
        CREATE INDEX idx_research_agent_steps_run_status
          ON research_agent_steps(run_id, status, ordinal);
  
        CREATE TABLE research_agent_tool_calls (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          run_id                     TEXT NOT NULL,
          step_id                    TEXT NOT NULL,
          tool_id                    TEXT NOT NULL CHECK (length(trim(tool_id)) BETWEEN 1 AND 120),
          attempt                    INTEGER NOT NULL CHECK (attempt >= 1),
          input_json                 TEXT NOT NULL CHECK (json_valid(input_json) AND length(input_json) <= 65536),
          input_sha256               TEXT NOT NULL CHECK (length(input_sha256) = 64),
          as_of                      TEXT NOT NULL CHECK (length(as_of) = 8 AND as_of NOT GLOB '*[^0-9]*'),
          status                     TEXT NOT NULL CHECK (status IN ('prepared', 'running', 'succeeded', 'failed', 'blocked', 'cancelled')),
          envelope_json              TEXT DEFAULT NULL CHECK (envelope_json IS NULL OR (json_valid(envelope_json) AND length(envelope_json) <= 262144)),
          envelope_sha256            TEXT DEFAULT NULL CHECK (envelope_sha256 IS NULL OR length(envelope_sha256) = 64),
          model_projection_json      TEXT DEFAULT NULL CHECK (model_projection_json IS NULL OR (json_valid(model_projection_json) AND length(model_projection_json) <= 65536)),
          model_projection_sha256    TEXT DEFAULT NULL CHECK (model_projection_sha256 IS NULL OR length(model_projection_sha256) = 64),
          stable_references_json     TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(stable_references_json) AND length(stable_references_json) <= 65536),
          fact_date                  TEXT DEFAULT NULL,
          sources_json               TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(sources_json) AND length(sources_json) <= 65536),
          coverage_json              TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(coverage_json) AND length(coverage_json) <= 65536),
          warnings_json              TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(warnings_json) AND length(warnings_json) <= 65536),
          duration_ms                INTEGER DEFAULT NULL CHECK (duration_ms IS NULL OR duration_ms >= 0),
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          prepared_at                INTEGER NOT NULL,
          started_at                 INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          CHECK ((envelope_json IS NULL) = (envelope_sha256 IS NULL)),
          CHECK ((model_projection_json IS NULL) = (model_projection_sha256 IS NULL)),
          UNIQUE (run_id, step_id, tool_id, input_sha256, as_of, attempt),
          FOREIGN KEY (run_id) REFERENCES research_agent_runs(id) ON DELETE CASCADE,
          FOREIGN KEY (step_id, run_id) REFERENCES research_agent_steps(id, run_id) ON DELETE CASCADE
        );
        CREATE INDEX idx_research_agent_tool_calls_run_status
          ON research_agent_tool_calls(run_id, status, prepared_at);
        CREATE UNIQUE INDEX idx_research_agent_tool_calls_success_reuse
          ON research_agent_tool_calls(run_id, tool_id, input_sha256, as_of)
          WHERE status = 'succeeded';
  
        CREATE TABLE research_agent_model_calls (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          run_id                     TEXT NOT NULL,
          step_id                    TEXT NOT NULL,
          purpose                    TEXT NOT NULL CHECK (length(trim(purpose)) BETWEEN 1 AND 80),
          attempt                    INTEGER NOT NULL CHECK (attempt >= 1),
          status                     TEXT NOT NULL CHECK (status IN ('prepared', 'submitted', 'succeeded', 'safe_failed', 'outcome_unknown', 'cancelled')),
          provider                   TEXT NOT NULL CHECK (length(trim(provider)) BETWEEN 1 AND 80),
          model                      TEXT NOT NULL CHECK (length(trim(model)) BETWEEN 1 AND 160),
          prompt_rule_version        TEXT NOT NULL CHECK (length(trim(prompt_rule_version)) BETWEEN 1 AND 80),
          input_messages_json        TEXT NOT NULL CHECK (json_valid(input_messages_json) AND length(input_messages_json) <= 98304),
          input_sha256               TEXT NOT NULL CHECK (length(input_sha256) = 64),
          response_id                TEXT DEFAULT NULL,
          response_text              TEXT DEFAULT NULL CHECK (response_text IS NULL OR length(response_text) <= 131072),
          response_sha256            TEXT DEFAULT NULL CHECK (response_sha256 IS NULL OR length(response_sha256) = 64),
          finish_reason              TEXT DEFAULT NULL,
          input_tokens               INTEGER DEFAULT NULL CHECK (input_tokens IS NULL OR input_tokens >= 0),
          output_tokens              INTEGER DEFAULT NULL CHECK (output_tokens IS NULL OR output_tokens >= 0),
          total_tokens               INTEGER DEFAULT NULL CHECK (total_tokens IS NULL OR total_tokens >= 0),
          usage_status               TEXT DEFAULT NULL CHECK (usage_status IS NULL OR usage_status IN ('complete', 'partial', 'unknown')),
          price_snapshot_json        TEXT DEFAULT NULL CHECK (price_snapshot_json IS NULL OR (json_valid(price_snapshot_json) AND length(price_snapshot_json) <= 32768)),
          estimated_cost             REAL DEFAULT NULL CHECK (estimated_cost IS NULL OR estimated_cost >= 0),
          cost_currency              TEXT DEFAULT NULL,
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          prepared_at                INTEGER NOT NULL,
          submitted_at               INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          CHECK ((response_text IS NULL) = (response_sha256 IS NULL)),
          UNIQUE (run_id, purpose, attempt),
          FOREIGN KEY (run_id) REFERENCES research_agent_runs(id) ON DELETE CASCADE,
          FOREIGN KEY (step_id, run_id) REFERENCES research_agent_steps(id, run_id) ON DELETE CASCADE
        );
        CREATE INDEX idx_research_agent_model_calls_run_status
          ON research_agent_model_calls(run_id, status, prepared_at);
      `
    },
  {
      version: 122,
      sql: `
        ALTER TABLE research_agent_runs RENAME COLUMN report_markdown TO report_markdown_v121;
        ALTER TABLE research_agent_runs RENAME COLUMN report_sha256 TO report_sha256_v121;
        ALTER TABLE research_agent_runs ADD COLUMN report_sha256 TEXT DEFAULT NULL
          CHECK (report_sha256 IS NULL OR length(report_sha256) = 64);
        ALTER TABLE research_agent_runs ADD COLUMN report_markdown TEXT DEFAULT NULL
          CHECK (
            (report_markdown IS NULL OR length(report_markdown) <= 60000)
            AND ((report_markdown IS NULL) = (report_sha256 IS NULL))
          );
        UPDATE research_agent_runs
        SET report_markdown = report_markdown_v121, report_sha256 = report_sha256_v121;
        UPDATE research_agent_runs
        SET report_markdown_v121 = NULL, report_sha256_v121 = NULL;
  
        DROP INDEX idx_research_agent_tool_calls_run_status;
        DROP INDEX idx_research_agent_tool_calls_success_reuse;
        ALTER TABLE research_agent_tool_calls RENAME TO research_agent_tool_calls_v121;
  
        CREATE TABLE research_agent_tool_calls (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          run_id                     TEXT NOT NULL,
          step_id                    TEXT NOT NULL,
          tool_id                    TEXT NOT NULL CHECK (length(trim(tool_id)) BETWEEN 1 AND 120),
          attempt                    INTEGER NOT NULL CHECK (attempt >= 1),
          input_json                 TEXT NOT NULL CHECK (json_valid(input_json) AND length(input_json) <= 65536),
          input_sha256               TEXT NOT NULL CHECK (length(input_sha256) = 64),
          as_of                      TEXT NOT NULL CHECK (length(as_of) = 8 AND as_of NOT GLOB '*[^0-9]*'),
          status                     TEXT NOT NULL CHECK (status IN ('prepared', 'running', 'submitted', 'succeeded', 'failed', 'blocked', 'outcome_unknown', 'cancelled')),
          envelope_json              TEXT DEFAULT NULL CHECK (envelope_json IS NULL OR (json_valid(envelope_json) AND length(envelope_json) <= 262144)),
          envelope_sha256            TEXT DEFAULT NULL CHECK (envelope_sha256 IS NULL OR length(envelope_sha256) = 64),
          model_projection_json      TEXT DEFAULT NULL CHECK (model_projection_json IS NULL OR (json_valid(model_projection_json) AND length(model_projection_json) <= 24576)),
          model_projection_sha256    TEXT DEFAULT NULL CHECK (model_projection_sha256 IS NULL OR length(model_projection_sha256) = 64),
          stable_references_json     TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(stable_references_json) AND length(stable_references_json) <= 65536),
          fact_date                  TEXT DEFAULT NULL,
          sources_json               TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(sources_json) AND length(sources_json) <= 65536),
          coverage_json              TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(coverage_json) AND length(coverage_json) <= 65536),
          warnings_json              TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(warnings_json) AND length(warnings_json) <= 65536),
          duration_ms                INTEGER DEFAULT NULL CHECK (duration_ms IS NULL OR duration_ms >= 0),
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          prepared_at                INTEGER NOT NULL,
          started_at                 INTEGER DEFAULT NULL,
          submitted_at               INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          CHECK ((envelope_json IS NULL) = (envelope_sha256 IS NULL)),
          CHECK ((model_projection_json IS NULL) = (model_projection_sha256 IS NULL)),
          UNIQUE (run_id, step_id, tool_id, input_sha256, as_of, attempt),
          FOREIGN KEY (run_id) REFERENCES research_agent_runs(id) ON DELETE CASCADE,
          FOREIGN KEY (step_id, run_id) REFERENCES research_agent_steps(id, run_id) ON DELETE CASCADE
        );
  
        INSERT INTO research_agent_tool_calls (
          id, run_id, step_id, tool_id, attempt, input_json, input_sha256, as_of, status,
          envelope_json, envelope_sha256, model_projection_json, model_projection_sha256,
          stable_references_json, fact_date, sources_json, coverage_json, warnings_json,
          duration_ms, error_code, error_message, prepared_at, started_at, submitted_at,
          completed_at, updated_at
        )
        SELECT
          id, run_id, step_id, tool_id, attempt, input_json, input_sha256, as_of, status,
          envelope_json, envelope_sha256, model_projection_json, model_projection_sha256,
          stable_references_json, fact_date, sources_json, coverage_json, warnings_json,
          duration_ms, error_code, error_message, prepared_at, started_at, NULL,
          completed_at, updated_at
        FROM research_agent_tool_calls_v121;
  
        DROP TABLE research_agent_tool_calls_v121;
        CREATE INDEX idx_research_agent_tool_calls_run_status
          ON research_agent_tool_calls(run_id, status, prepared_at);
        CREATE UNIQUE INDEX idx_research_agent_tool_calls_success_reuse
          ON research_agent_tool_calls(run_id, tool_id, input_sha256, as_of)
          WHERE status = 'succeeded';
      `
    },
  {
      version: 123,
      sql: `
        ALTER TABLE research_agent_runs ADD COLUMN run_kind TEXT NOT NULL DEFAULT 'single_agent'
          CHECK (run_kind IN ('single_agent', 'multi_perspective'));
        CREATE INDEX idx_research_agent_runs_kind_parent
          ON research_agent_runs(run_kind, parent_run_id, created_at DESC);
      `
    },
  {
      version: 124,
      sql: `
        CREATE TABLE after_close_sync_runs (
          id             INTEGER PRIMARY KEY AUTOINCREMENT,
          trade_date     TEXT NOT NULL UNIQUE
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          trigger        TEXT NOT NULL
            CHECK (trigger IN ('scheduled', 'startup_catch_up')),
          status         TEXT NOT NULL
            CHECK (status IN ('running', 'completed', 'partial', 'failed', 'blocked')),
          started_at     INTEGER NOT NULL,
          completed_at   INTEGER DEFAULT NULL,
          updated_at     INTEGER NOT NULL,
          attempt_count  INTEGER NOT NULL DEFAULT 1 CHECK (attempt_count >= 1),
          tasks_json     TEXT NOT NULL DEFAULT '{}'
            CHECK (json_valid(tasks_json) AND length(tasks_json) <= 16384),
          error_summary  TEXT DEFAULT NULL CHECK (error_summary IS NULL OR length(error_summary) <= 1000)
        );
        CREATE INDEX idx_after_close_sync_runs_status_date
          ON after_close_sync_runs(status, trade_date DESC);
      `
    },
  {
      version: 125,
      sql: `
        CREATE TABLE premarket_fact_snapshots (
          id              TEXT PRIMARY KEY CHECK (length(id) = 36),
          trade_date      TEXT NOT NULL
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          stage           TEXT NOT NULL
            CHECK (stage IN ('overnight', 'asia_open', 'auction_confirmed', 'after_close')),
          status          TEXT NOT NULL
            CHECK (status IN ('ready', 'partial', 'blocked', 'failed')),
          schema_version  INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version    TEXT NOT NULL CHECK (length(trim(rule_version)) BETWEEN 1 AND 80),
          cutoff_at       INTEGER NOT NULL CHECK (cutoff_at > 0),
          captured_at     INTEGER NOT NULL CHECK (captured_at > 0),
          provider_id     TEXT NOT NULL CHECK (length(trim(provider_id)) BETWEEN 1 AND 80),
          facts_json      TEXT NOT NULL
            CHECK (json_valid(facts_json) AND json_type(facts_json) = 'object' AND length(facts_json) <= 131072),
          facts_sha256    TEXT NOT NULL CHECK (length(facts_sha256) = 64),
          sources_json    TEXT NOT NULL
            CHECK (json_valid(sources_json) AND json_type(sources_json) = 'array' AND length(sources_json) <= 32768),
          warnings_json   TEXT NOT NULL
            CHECK (json_valid(warnings_json) AND json_type(warnings_json) = 'array' AND length(warnings_json) <= 32768),
          created_at      INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (trade_date, stage, rule_version)
        );
        CREATE INDEX idx_premarket_fact_snapshots_date_stage
          ON premarket_fact_snapshots(trade_date DESC, stage, created_at DESC);
        CREATE TRIGGER premarket_fact_snapshots_no_update
          BEFORE UPDATE ON premarket_fact_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_FACT_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER premarket_fact_snapshots_no_delete
          BEFORE DELETE ON premarket_fact_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_FACT_SNAPSHOT_IMMUTABLE'); END;
      `
    },
  {
      version: 126,
      sql: `
        ALTER TABLE app_settings ADD COLUMN premarket_network_enabled INTEGER NOT NULL DEFAULT 0
          CHECK (premarket_network_enabled IN (0, 1));
      `
    },
  {
      version: 127,
      sql: `
        CREATE TABLE premarket_scenario_versions (
          id                     TEXT PRIMARY KEY CHECK (length(id) = 36),
          trade_date             TEXT NOT NULL
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          stage                  TEXT NOT NULL
            CHECK (stage IN ('asia_open', 'auction_confirmed')),
          status                 TEXT NOT NULL
            CHECK (status IN ('ready', 'partial', 'blocked')),
          schema_version         INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version           TEXT NOT NULL CHECK (length(trim(rule_version)) BETWEEN 1 AND 80),
          base_fact_snapshot_id  TEXT DEFAULT NULL REFERENCES premarket_fact_snapshots(id),
          parent_version_id      TEXT DEFAULT NULL REFERENCES premarket_scenario_versions(id),
          cutoff_at              INTEGER NOT NULL CHECK (cutoff_at > 0),
          generated_at           INTEGER NOT NULL CHECK (generated_at > 0),
          evidence_json          TEXT NOT NULL
            CHECK (json_valid(evidence_json) AND json_type(evidence_json) = 'object' AND length(evidence_json) <= 524288),
          evidence_sha256        TEXT NOT NULL CHECK (length(evidence_sha256) = 64),
          scenario_json          TEXT NOT NULL
            CHECK (json_valid(scenario_json) AND json_type(scenario_json) = 'object' AND length(scenario_json) <= 524288),
          scenario_sha256        TEXT NOT NULL CHECK (length(scenario_sha256) = 64),
          warnings_json          TEXT NOT NULL
            CHECK (json_valid(warnings_json) AND json_type(warnings_json) = 'array' AND length(warnings_json) <= 65536),
          created_at             INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (trade_date, stage, rule_version),
          CHECK (
            (stage = 'asia_open' AND parent_version_id IS NULL)
            OR stage = 'auction_confirmed'
          )
        );
        CREATE INDEX idx_premarket_scenario_versions_date_stage
          ON premarket_scenario_versions(trade_date DESC, stage, created_at DESC);
        CREATE TRIGGER premarket_scenario_versions_no_update
          BEFORE UPDATE ON premarket_scenario_versions
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_SCENARIO_VERSION_IMMUTABLE'); END;
        CREATE TRIGGER premarket_scenario_versions_no_delete
          BEFORE DELETE ON premarket_scenario_versions
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_SCENARIO_VERSION_IMMUTABLE'); END;
      `
    },
  {
      version: 128,
      sql: `
        CREATE TABLE premarket_outcome_validations (
          id                     TEXT PRIMARY KEY CHECK (length(id) = 36),
          trade_date             TEXT NOT NULL
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          scenario_version_id    TEXT NOT NULL REFERENCES premarket_scenario_versions(id),
          status                 TEXT NOT NULL CHECK (status IN ('matured', 'partial', 'missing')),
          schema_version         INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version           TEXT NOT NULL CHECK (rule_version = 'premarket-validation-v1'),
          source_fingerprint     TEXT NOT NULL CHECK (length(source_fingerprint) = 64),
          validation_json        TEXT NOT NULL
            CHECK (json_valid(validation_json) AND json_type(validation_json) = 'object' AND length(validation_json) <= 524288),
          validation_sha256      TEXT NOT NULL CHECK (length(validation_sha256) = 64),
          created_at             INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (scenario_version_id, rule_version, source_fingerprint)
        );
        CREATE INDEX idx_premarket_outcome_validations_date
          ON premarket_outcome_validations(trade_date DESC, created_at DESC);
        CREATE INDEX idx_premarket_outcome_validations_scenario
          ON premarket_outcome_validations(scenario_version_id, created_at DESC);
        CREATE TRIGGER premarket_outcome_validations_no_update
          BEFORE UPDATE ON premarket_outcome_validations
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_OUTCOME_VALIDATION_IMMUTABLE'); END;
        CREATE TRIGGER premarket_outcome_validations_no_delete
          BEFORE DELETE ON premarket_outcome_validations
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_OUTCOME_VALIDATION_IMMUTABLE'); END;
  
        CREATE TABLE premarket_notification_deliveries (
          trade_date             TEXT PRIMARY KEY
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          scenario_version_id    TEXT NOT NULL REFERENCES premarket_scenario_versions(id),
          status                 TEXT NOT NULL CHECK (status IN ('prepared', 'shown', 'unsupported', 'failed')),
          title                  TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
          body                   TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 500),
          attempted_at           INTEGER NOT NULL CHECK (attempted_at > 0),
          completed_at           INTEGER DEFAULT NULL,
          error_code             TEXT DEFAULT NULL CHECK (error_code IS NULL OR length(error_code) <= 120)
        );
  
        CREATE TABLE premarket_ai_explanations (
          id                     TEXT PRIMARY KEY CHECK (length(id) = 36),
          scenario_version_id    TEXT NOT NULL REFERENCES premarket_scenario_versions(id),
          outcome_validation_id  TEXT DEFAULT NULL REFERENCES premarket_outcome_validations(id),
          provider               TEXT NOT NULL CHECK (length(trim(provider)) BETWEEN 1 AND 40),
          model                  TEXT NOT NULL CHECK (length(trim(model)) BETWEEN 1 AND 120),
          model_config_fingerprint TEXT NOT NULL CHECK (length(model_config_fingerprint) = 64),
          source_fingerprint     TEXT NOT NULL CHECK (length(source_fingerprint) = 64),
          prompt_sha256          TEXT NOT NULL CHECK (length(prompt_sha256) = 64),
          explanation_json       TEXT NOT NULL
            CHECK (json_valid(explanation_json) AND json_type(explanation_json) = 'object' AND length(explanation_json) <= 32768),
          explanation_sha256     TEXT NOT NULL CHECK (length(explanation_sha256) = 64),
          usage_json             TEXT NOT NULL DEFAULT '{}'
            CHECK (json_valid(usage_json) AND json_type(usage_json) = 'object' AND length(usage_json) <= 4096),
          created_at             INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (scenario_version_id, outcome_validation_id, provider, model, model_config_fingerprint, source_fingerprint)
        );
        CREATE UNIQUE INDEX idx_premarket_ai_explanations_identity
          ON premarket_ai_explanations(
            scenario_version_id,
            COALESCE(outcome_validation_id, ''),
            provider,
            model,
            model_config_fingerprint,
            source_fingerprint
          );
        CREATE INDEX idx_premarket_ai_explanations_scenario
          ON premarket_ai_explanations(scenario_version_id, created_at DESC);
        CREATE TRIGGER premarket_ai_explanations_no_update
          BEFORE UPDATE ON premarket_ai_explanations
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_AI_EXPLANATION_IMMUTABLE'); END;
        CREATE TRIGGER premarket_ai_explanations_no_delete
          BEFORE DELETE ON premarket_ai_explanations
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_AI_EXPLANATION_IMMUTABLE'); END;
      `
    },
  {
      version: 129,
      sql: `
        CREATE TABLE premarket_preparation_snapshots (
          id                     TEXT PRIMARY KEY CHECK (length(id) = 36),
          target_trade_date      TEXT NOT NULL
            CHECK (length(target_trade_date) = 8 AND target_trade_date NOT GLOB '*[^0-9]*'),
          status                 TEXT NOT NULL CHECK (status IN ('ready', 'partial', 'failed')),
          schema_version         INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version           TEXT NOT NULL CHECK (rule_version = 'premarket-preparation-v1'),
          captured_at            INTEGER NOT NULL CHECK (captured_at > 0),
          external_json          TEXT NOT NULL
            CHECK (json_valid(external_json) AND json_type(external_json) = 'object' AND length(external_json) <= 131072),
          external_sha256        TEXT NOT NULL CHECK (length(external_sha256) = 64),
          briefings_json         TEXT NOT NULL
            CHECK (json_valid(briefings_json) AND json_type(briefings_json) = 'object' AND length(briefings_json) <= 32768),
          briefings_sha256       TEXT NOT NULL CHECK (length(briefings_sha256) = 64),
          warnings_json          TEXT NOT NULL
            CHECK (json_valid(warnings_json) AND json_type(warnings_json) = 'array' AND length(warnings_json) <= 32768),
          created_at             INTEGER NOT NULL CHECK (created_at > 0)
        );
        CREATE INDEX idx_premarket_preparation_target
          ON premarket_preparation_snapshots(target_trade_date DESC, created_at DESC);
        CREATE TRIGGER premarket_preparation_snapshots_no_update
          BEFORE UPDATE ON premarket_preparation_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_PREPARATION_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER premarket_preparation_snapshots_no_delete
          BEFORE DELETE ON premarket_preparation_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_PREPARATION_SNAPSHOT_IMMUTABLE'); END;
      `
    },
  {
      version: 130,
      isolateForeignKeys: true,
      sql: `
        DROP INDEX idx_research_agent_runs_status_time;
        DROP INDEX idx_research_agent_runs_discussion;
        DROP INDEX idx_research_agent_runs_single_running;
        DROP INDEX idx_research_agent_runs_kind_parent;
        PRAGMA legacy_alter_table = ON;
        ALTER TABLE research_agent_runs RENAME TO research_agent_runs_v129;
        PRAGMA legacy_alter_table = OFF;
  
        CREATE TABLE research_agent_runs (
          id                         TEXT PRIMARY KEY CHECK (length(id) = 36),
          request_id                 TEXT NOT NULL UNIQUE CHECK (length(request_id) = 36),
          request_fingerprint        TEXT NOT NULL CHECK (length(request_fingerprint) = 64),
          parent_run_id              TEXT DEFAULT NULL,
          discussion_session_id      INTEGER DEFAULT NULL,
          question                   TEXT NOT NULL CHECK (length(trim(question)) BETWEEN 10 AND 8000),
          context_snapshot_json      TEXT NOT NULL CHECK (json_valid(context_snapshot_json) AND length(context_snapshot_json) <= 524288),
          context_snapshot_sha256    TEXT NOT NULL CHECK (length(context_snapshot_sha256) = 64),
          subjects_json              TEXT NOT NULL CHECK (json_valid(subjects_json) AND length(subjects_json) <= 32768),
          include_portfolio          INTEGER NOT NULL DEFAULT 0 CHECK (include_portfolio IN (0, 1)),
          as_of                      TEXT NOT NULL CHECK (length(as_of) = 8 AND as_of NOT GLOB '*[^0-9]*'),
          status                     TEXT NOT NULL CHECK (status IN ('queued', 'running', 'paused', 'needs_attention', 'succeeded', 'failed', 'cancelled')),
          phase                      TEXT NOT NULL CHECK (phase IN ('planning', 'tooling', 'synthesis', 'audit', 'persist')),
          outcome                    TEXT DEFAULT NULL CHECK (outcome IS NULL OR outcome IN ('complete', 'partial', 'blocked')),
          provider                   TEXT NOT NULL CHECK (length(trim(provider)) BETWEEN 1 AND 80),
          model                      TEXT NOT NULL CHECK (length(trim(model)) BETWEEN 1 AND 160),
          model_config_fingerprint   TEXT NOT NULL CHECK (length(model_config_fingerprint) = 64),
          prompt_rule_version        TEXT NOT NULL CHECK (length(trim(prompt_rule_version)) BETWEEN 1 AND 80),
          tool_registry_version      TEXT NOT NULL CHECK (length(trim(tool_registry_version)) BETWEEN 1 AND 80),
          budget_json                TEXT NOT NULL CHECK (json_valid(budget_json) AND length(budget_json) <= 32768),
          plan_json                  TEXT DEFAULT NULL CHECK (plan_json IS NULL OR (json_valid(plan_json) AND length(plan_json) <= 131072)),
          plan_sha256                TEXT DEFAULT NULL CHECK (plan_sha256 IS NULL OR length(plan_sha256) = 64),
          evidence_snapshot_sha256   TEXT DEFAULT NULL CHECK (evidence_snapshot_sha256 IS NULL OR length(evidence_snapshot_sha256) = 64),
          report_sha256              TEXT DEFAULT NULL CHECK (report_sha256 IS NULL OR length(report_sha256) = 64),
          report_markdown            TEXT DEFAULT NULL CHECK (
            (report_markdown IS NULL OR length(report_markdown) <= 60000)
            AND ((report_markdown IS NULL) = (report_sha256 IS NULL))
          ),
          audit_json                 TEXT DEFAULT NULL CHECK (audit_json IS NULL OR (json_valid(audit_json) AND length(audit_json) <= 262144)),
          model_call_count           INTEGER NOT NULL DEFAULT 0 CHECK (model_call_count >= 0),
          tool_call_count            INTEGER NOT NULL DEFAULT 0 CHECK (tool_call_count >= 0),
          tool_result_bytes          INTEGER NOT NULL DEFAULT 0 CHECK (tool_result_bytes >= 0),
          input_tokens               INTEGER NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
          output_tokens              INTEGER NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
          total_tokens               INTEGER NOT NULL DEFAULT 0 CHECK (total_tokens >= 0),
          usage_status               TEXT NOT NULL DEFAULT 'not_started' CHECK (usage_status IN ('not_started', 'complete', 'partial', 'unknown')),
          estimated_cost             REAL NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
          cost_currency              TEXT DEFAULT NULL,
          cost_status                TEXT NOT NULL DEFAULT 'not_started' CHECK (cost_status IN ('not_started', 'complete', 'partial', 'unknown')),
          cancel_requested           INTEGER NOT NULL DEFAULT 0 CHECK (cancel_requested IN (0, 1)),
          lease_owner                TEXT DEFAULT NULL,
          lease_expires_at           INTEGER DEFAULT NULL,
          revision                   INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
          error_code                 TEXT DEFAULT NULL,
          error_message              TEXT DEFAULT NULL,
          retryable                  INTEGER NOT NULL DEFAULT 0 CHECK (retryable IN (0, 1)),
          created_at                 INTEGER NOT NULL,
          started_at                 INTEGER DEFAULT NULL,
          completed_at               INTEGER DEFAULT NULL,
          updated_at                 INTEGER NOT NULL,
          run_kind                   TEXT NOT NULL DEFAULT 'single_agent' CHECK (run_kind IN ('single_agent', 'multi_perspective')),
          CHECK ((plan_json IS NULL) = (plan_sha256 IS NULL)),
          CHECK ((status = 'succeeded' AND outcome IS NOT NULL) OR (status <> 'succeeded' AND outcome IS NULL)),
          CHECK (status <> 'running' OR (lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL)),
          FOREIGN KEY (parent_run_id) REFERENCES research_agent_runs(id) ON DELETE SET NULL
        );
  
        INSERT INTO research_agent_runs (
          id, request_id, request_fingerprint, parent_run_id, discussion_session_id,
          question, context_snapshot_json, context_snapshot_sha256, subjects_json,
          include_portfolio, as_of, status, phase, outcome, provider, model,
          model_config_fingerprint, prompt_rule_version, tool_registry_version,
          budget_json, plan_json, plan_sha256, evidence_snapshot_sha256,
          report_sha256, report_markdown, audit_json, model_call_count, tool_call_count,
          tool_result_bytes, input_tokens, output_tokens, total_tokens, usage_status,
          estimated_cost, cost_currency, cost_status, cancel_requested, lease_owner,
          lease_expires_at, revision, error_code, error_message, retryable, created_at,
          started_at, completed_at, updated_at, run_kind
        )
        SELECT
          id, request_id, request_fingerprint, parent_run_id, discussion_session_id,
          question, context_snapshot_json, context_snapshot_sha256, subjects_json,
          include_portfolio, as_of, status, phase, outcome, provider, model,
          model_config_fingerprint, prompt_rule_version, tool_registry_version,
          budget_json, plan_json, plan_sha256, evidence_snapshot_sha256,
          report_sha256, report_markdown, audit_json, model_call_count, tool_call_count,
          tool_result_bytes, input_tokens, output_tokens, total_tokens, usage_status,
          estimated_cost, cost_currency, cost_status, cancel_requested, lease_owner,
          lease_expires_at, revision, error_code, error_message, retryable, created_at,
          started_at, completed_at, updated_at, run_kind
        FROM research_agent_runs_v129;
  
        DROP TABLE research_agent_runs_v129;
        CREATE INDEX idx_research_agent_runs_status_time
          ON research_agent_runs(status, updated_at DESC, id);
        CREATE INDEX idx_research_agent_runs_discussion
          ON research_agent_runs(discussion_session_id, created_at DESC);
        CREATE UNIQUE INDEX idx_research_agent_runs_single_running
          ON research_agent_runs(status) WHERE status = 'running';
        CREATE INDEX idx_research_agent_runs_kind_parent
          ON research_agent_runs(run_kind, parent_run_id, created_at DESC);
      `
    },
  {
      version: 131,
      isolateForeignKeys: true,
      sql: `
        DROP INDEX idx_premarket_scenario_versions_date_stage;
        DROP TRIGGER premarket_scenario_versions_no_update;
        DROP TRIGGER premarket_scenario_versions_no_delete;
        PRAGMA legacy_alter_table = ON;
        ALTER TABLE premarket_scenario_versions RENAME TO premarket_scenario_versions_v130;
        PRAGMA legacy_alter_table = OFF;
  
        CREATE TABLE premarket_scenario_versions (
          id                     TEXT PRIMARY KEY CHECK (length(id) = 36),
          trade_date             TEXT NOT NULL
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          stage                  TEXT NOT NULL
            CHECK (stage IN ('asia_open', 'auction_confirmed')),
          status                 TEXT NOT NULL
            CHECK (status IN ('ready', 'partial', 'blocked')),
          schema_version         INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version           TEXT NOT NULL CHECK (length(trim(rule_version)) BETWEEN 1 AND 80),
          base_fact_snapshot_id  TEXT DEFAULT NULL REFERENCES premarket_fact_snapshots(id),
          parent_version_id      TEXT DEFAULT NULL REFERENCES premarket_scenario_versions(id),
          previous_revision_id   TEXT DEFAULT NULL REFERENCES premarket_scenario_versions(id),
          revision               INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
          revision_kind          TEXT NOT NULL DEFAULT 'scheduled'
            CHECK (revision_kind IN ('scheduled', 'startup_catch_up', 'manual_backfill')),
          requested_at           INTEGER NOT NULL DEFAULT 1 CHECK (requested_at > 0),
          cutoff_at              INTEGER NOT NULL CHECK (cutoff_at > 0),
          fact_cutoff_at         INTEGER NOT NULL CHECK (fact_cutoff_at > 0),
          generated_at           INTEGER NOT NULL CHECK (generated_at > 0),
          evidence_json          TEXT NOT NULL
            CHECK (json_valid(evidence_json) AND json_type(evidence_json) = 'object' AND length(evidence_json) <= 524288),
          evidence_sha256        TEXT NOT NULL CHECK (length(evidence_sha256) = 64),
          scenario_json          TEXT NOT NULL
            CHECK (json_valid(scenario_json) AND json_type(scenario_json) = 'object' AND length(scenario_json) <= 524288),
          scenario_sha256        TEXT NOT NULL CHECK (length(scenario_sha256) = 64),
          warnings_json          TEXT NOT NULL
            CHECK (json_valid(warnings_json) AND json_type(warnings_json) = 'array' AND length(warnings_json) <= 65536),
          created_at             INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (trade_date, stage, rule_version, revision),
          CHECK (
            (stage = 'asia_open' AND parent_version_id IS NULL)
            OR stage = 'auction_confirmed'
          ),
          CHECK (revision > 1 OR previous_revision_id IS NULL)
        );
        INSERT INTO premarket_scenario_versions (
          id, trade_date, stage, status, schema_version, rule_version,
          base_fact_snapshot_id, parent_version_id, previous_revision_id,
          revision, revision_kind, requested_at, cutoff_at, fact_cutoff_at,
          generated_at, evidence_json, evidence_sha256, scenario_json,
          scenario_sha256, warnings_json, created_at
        )
        SELECT
          id, trade_date, stage, status, schema_version, rule_version,
          base_fact_snapshot_id, parent_version_id, NULL,
          1, 'scheduled', created_at, cutoff_at, cutoff_at,
          generated_at, evidence_json, evidence_sha256, scenario_json,
          scenario_sha256, warnings_json, created_at
        FROM premarket_scenario_versions_v130;
        DROP TABLE premarket_scenario_versions_v130;
  
        CREATE INDEX idx_premarket_scenario_versions_date_stage
          ON premarket_scenario_versions(trade_date DESC, stage, revision DESC, created_at DESC);
        CREATE TRIGGER premarket_scenario_versions_no_update
          BEFORE UPDATE ON premarket_scenario_versions
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_SCENARIO_VERSION_IMMUTABLE'); END;
        CREATE TRIGGER premarket_scenario_versions_no_delete
          BEFORE DELETE ON premarket_scenario_versions
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_SCENARIO_VERSION_IMMUTABLE'); END;
      `
    },
  {
      version: 132,
      isolateForeignKeys: true,
      sql: `
        DROP INDEX idx_premarket_fact_snapshots_date_stage;
        DROP TRIGGER premarket_fact_snapshots_no_update;
        DROP TRIGGER premarket_fact_snapshots_no_delete;
        PRAGMA legacy_alter_table = ON;
        ALTER TABLE premarket_fact_snapshots RENAME TO premarket_fact_snapshots_v131;
        PRAGMA legacy_alter_table = OFF;
  
        CREATE TABLE premarket_fact_snapshots (
          id                    TEXT PRIMARY KEY CHECK (length(id) = 36),
          trade_date            TEXT NOT NULL
            CHECK (length(trade_date) = 8 AND trade_date NOT GLOB '*[^0-9]*'),
          stage                 TEXT NOT NULL
            CHECK (stage IN ('overnight', 'asia_open', 'auction_confirmed', 'after_close')),
          status                TEXT NOT NULL
            CHECK (status IN ('ready', 'partial', 'blocked', 'failed')),
          schema_version        INTEGER NOT NULL CHECK (schema_version = 1),
          rule_version          TEXT NOT NULL CHECK (length(trim(rule_version)) BETWEEN 1 AND 80),
          previous_revision_id  TEXT DEFAULT NULL REFERENCES premarket_fact_snapshots(id),
          revision              INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
          revision_kind         TEXT NOT NULL DEFAULT 'scheduled'
            CHECK (revision_kind IN ('scheduled', 'startup_catch_up', 'manual_backfill')),
          requested_at          INTEGER NOT NULL DEFAULT 1 CHECK (requested_at > 0),
          cutoff_at             INTEGER NOT NULL CHECK (cutoff_at > 0),
          captured_at           INTEGER NOT NULL CHECK (captured_at > 0),
          provider_id           TEXT NOT NULL CHECK (length(trim(provider_id)) BETWEEN 1 AND 80),
          facts_json            TEXT NOT NULL
            CHECK (json_valid(facts_json) AND json_type(facts_json) = 'object' AND length(facts_json) <= 131072),
          facts_sha256          TEXT NOT NULL CHECK (length(facts_sha256) = 64),
          sources_json          TEXT NOT NULL
            CHECK (json_valid(sources_json) AND json_type(sources_json) = 'array' AND length(sources_json) <= 32768),
          warnings_json         TEXT NOT NULL
            CHECK (json_valid(warnings_json) AND json_type(warnings_json) = 'array' AND length(warnings_json) <= 32768),
          created_at            INTEGER NOT NULL CHECK (created_at > 0),
          UNIQUE (trade_date, stage, rule_version, revision),
          CHECK (revision > 1 OR previous_revision_id IS NULL)
        );
        INSERT INTO premarket_fact_snapshots (
          id, trade_date, stage, status, schema_version, rule_version,
          previous_revision_id, revision, revision_kind, requested_at,
          cutoff_at, captured_at, provider_id, facts_json, facts_sha256,
          sources_json, warnings_json, created_at
        )
        SELECT
          id, trade_date, stage, status, schema_version, rule_version,
          NULL, 1, 'scheduled', created_at,
          cutoff_at, captured_at, provider_id, facts_json, facts_sha256,
          sources_json, warnings_json, created_at
        FROM premarket_fact_snapshots_v131;
        DROP TABLE premarket_fact_snapshots_v131;
  
        CREATE INDEX idx_premarket_fact_snapshots_date_stage
          ON premarket_fact_snapshots(trade_date DESC, stage, revision DESC, created_at DESC);
        CREATE TRIGGER premarket_fact_snapshots_no_update
          BEFORE UPDATE ON premarket_fact_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_FACT_SNAPSHOT_IMMUTABLE'); END;
        CREATE TRIGGER premarket_fact_snapshots_no_delete
          BEFORE DELETE ON premarket_fact_snapshots
          BEGIN SELECT RAISE(ABORT, 'PREMARKET_FACT_SNAPSHOT_IMMUTABLE'); END;
      `
    },
  {
      // FR-260: 应用内决策信号提醒与 Windows 原生通知独立开关
      version: 133,
      sql: `
        ALTER TABLE app_settings
          ADD COLUMN decision_notify_in_app_enabled INTEGER NOT NULL DEFAULT 1
          CHECK (decision_notify_in_app_enabled IN (0, 1));
      `
    },
  {
      // Built-in source defaults remain upgradeable until the user saves local overrides.
      version: 134,
      sql: `
        CREATE TABLE built_in_source_state (
          source_id            INTEGER PRIMARY KEY REFERENCES sources(id) ON DELETE CASCADE,
          seed_key             TEXT NOT NULL UNIQUE CHECK (length(trim(seed_key)) BETWEEN 1 AND 80),
          has_local_overrides  INTEGER NOT NULL DEFAULT 0
            CHECK (has_local_overrides IN (0, 1))
        );
  
        INSERT OR IGNORE INTO built_in_source_state (source_id, seed_key, has_local_overrides)
        SELECT
          id,
          CASE
            WHEN nameEN = 'CSRC' OR url LIKE '%csrc.gov.cn%' THEN 'csrc'
            WHEN nameEN = 'PBOC' OR url LIKE '%pbc.gov.cn%' THEN 'pboc'
            WHEN nameEN = 'NDRC' OR url LIKE '%ndrc.gov.cn%' THEN 'ndrc'
            WHEN nameEN = 'MOFCOM' OR url LIKE '%mofcom.gov.cn%' THEN 'mofcom'
            WHEN nameEN = 'NBS' OR url LIKE '%stats.gov.cn%' THEN 'nbs'
            WHEN nameEN = 'MOF' OR url LIKE '%mof.gov.cn%' THEN 'mof'
            WHEN nameEN = 'State Council' OR url LIKE '%gov.cn%' THEN 'state-council'
            WHEN nameEN = 'Xinhua Finance' OR url LIKE '%xinhuanet.com%' THEN 'xinhua-finance'
            WHEN nameEN = 'People''s Daily Finance' OR url LIKE '%people.com.cn%' THEN 'people-finance'
            WHEN nameEN = 'Financial News' OR url LIKE '%financialnews.com.cn%' THEN 'financial-news'
            WHEN nameEN = 'China Securities Journal' OR url LIKE '%cs.com.cn%' THEN 'csj'
            WHEN nameEN = 'Shanghai Securities News' OR url LIKE '%shobserver.com%' THEN 'ssn'
            WHEN nameEN = 'Securities Times' OR url LIKE '%stcn.com%' THEN 'stcn'
            WHEN nameEN = 'Caixin' OR url LIKE '%caixin.com%' THEN 'caixin'
            WHEN nameEN = '21st Century Business Herald' OR url LIKE '%21jingji.com%' THEN '21jingji'
          END,
          1
        FROM sources
        WHERE isBuiltIn = 1
          AND CASE
            WHEN nameEN = 'CSRC' OR url LIKE '%csrc.gov.cn%' THEN 'csrc'
            WHEN nameEN = 'PBOC' OR url LIKE '%pbc.gov.cn%' THEN 'pboc'
            WHEN nameEN = 'NDRC' OR url LIKE '%ndrc.gov.cn%' THEN 'ndrc'
            WHEN nameEN = 'MOFCOM' OR url LIKE '%mofcom.gov.cn%' THEN 'mofcom'
            WHEN nameEN = 'NBS' OR url LIKE '%stats.gov.cn%' THEN 'nbs'
            WHEN nameEN = 'MOF' OR url LIKE '%mof.gov.cn%' THEN 'mof'
            WHEN nameEN = 'State Council' OR url LIKE '%gov.cn%' THEN 'state-council'
            WHEN nameEN = 'Xinhua Finance' OR url LIKE '%xinhuanet.com%' THEN 'xinhua-finance'
            WHEN nameEN = 'People''s Daily Finance' OR url LIKE '%people.com.cn%' THEN 'people-finance'
            WHEN nameEN = 'Financial News' OR url LIKE '%financialnews.com.cn%' THEN 'financial-news'
            WHEN nameEN = 'China Securities Journal' OR url LIKE '%cs.com.cn%' THEN 'csj'
            WHEN nameEN = 'Shanghai Securities News' OR url LIKE '%shobserver.com%' THEN 'ssn'
            WHEN nameEN = 'Securities Times' OR url LIKE '%stcn.com%' THEN 'stcn'
            WHEN nameEN = 'Caixin' OR url LIKE '%caixin.com%' THEN 'caixin'
            WHEN nameEN = '21st Century Business Herald' OR url LIKE '%21jingji.com%' THEN '21jingji'
          END IS NOT NULL;
  
        UPDATE sources
        SET detailSelector = '.detail-content|.detail-content-wrapper|.video-content-left'
        WHERE id IN (
          SELECT source_id FROM built_in_source_state WHERE seed_key = 'stcn'
        )
          AND COALESCE(trim(detailSelector), '') IN (
            '',
            '.detail-content',
            '.detail-content|.video-content-left'
          );
      `
    },
  {
      // FR-230: immutable research facts remain protected except inside an explicit project purge transaction.
      version: 135,
      sql: `
        CREATE TABLE industry_research_project_delete_context (
          project_id TEXT PRIMARY KEY,
          started_at INTEGER NOT NULL CHECK (started_at > 0)
        );
  
        DROP TRIGGER industry_research_snapshots_no_delete;
        CREATE TRIGGER industry_research_snapshots_no_delete
          BEFORE DELETE ON industry_research_snapshots
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_SNAPSHOT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_skill_adoptions_no_delete;
        CREATE TRIGGER industry_research_skill_adoptions_no_delete
          BEFORE DELETE ON industry_research_skill_adoption_events
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_work_items_no_delete;
        CREATE TRIGGER industry_research_work_items_no_delete
          BEFORE DELETE ON industry_research_work_item_versions
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_scenario_sets_no_delete;
        CREATE TRIGGER industry_research_scenario_sets_no_delete
          BEFORE DELETE ON industry_research_scenario_set_versions
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_scenarios_no_delete;
        CREATE TRIGGER industry_research_scenarios_no_delete
          BEFORE DELETE ON industry_research_scenarios
          WHEN NOT EXISTS (
            SELECT 1
            FROM industry_research_project_delete_context AS delete_context
            INNER JOIN industry_research_scenario_set_versions AS scenario_set
              ON scenario_set.project_id = delete_context.project_id
            WHERE scenario_set.id = OLD.scenario_set_version_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_decisions_no_delete;
        CREATE TRIGGER industry_research_decisions_no_delete
          BEFORE DELETE ON industry_research_decisions
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_monitoring_items_no_delete;
        CREATE TRIGGER industry_research_monitoring_items_no_delete
          BEFORE DELETE ON industry_research_monitoring_item_versions
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_monitoring_observations_no_delete;
        CREATE TRIGGER industry_research_monitoring_observations_no_delete
          BEFORE DELETE ON industry_research_monitoring_observations
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_trigger_versions_no_delete;
        CREATE TRIGGER industry_research_trigger_versions_no_delete
          BEFORE DELETE ON industry_research_decision_trigger_versions
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_trigger_evaluations_no_delete;
        CREATE TRIGGER industry_research_trigger_evaluations_no_delete
          BEFORE DELETE ON industry_research_decision_trigger_evaluations
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_decision_events_no_delete;
        CREATE TRIGGER industry_research_decision_events_no_delete
          BEFORE DELETE ON industry_research_decision_events
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_review_events_no_delete;
        CREATE TRIGGER industry_research_review_events_no_delete
          BEFORE DELETE ON industry_research_review_events
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_market_sync_runs_no_delete;
        CREATE TRIGGER industry_research_market_sync_runs_no_delete
          BEFORE DELETE ON industry_research_market_sync_runs
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_market_snapshots_no_delete;
        CREATE TRIGGER industry_research_market_snapshots_no_delete
          BEFORE DELETE ON industry_research_market_snapshots
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
  
        DROP TRIGGER industry_research_valuation_snapshots_no_delete;
        CREATE TRIGGER industry_research_valuation_snapshots_no_delete
          BEFORE DELETE ON industry_research_valuation_snapshots
          WHEN NOT EXISTS (
            SELECT 1 FROM industry_research_project_delete_context
            WHERE project_id = OLD.project_id
          )
          BEGIN SELECT RAISE(ABORT, 'INDUSTRY_RESEARCH_FACT_IMMUTABLE'); END;
      `
    },
  {
      // FR-261: local-first daily archives for historical market resonance playback.
      version: 136,
      sql: `
        CREATE TABLE market_resonance_daily_snapshots (
          trade_date          TEXT PRIMARY KEY CHECK (length(trade_date) = 8),
          data_mode           TEXT NOT NULL CHECK (data_mode IN ('archive', 'partial')),
          source_label        TEXT NOT NULL,
          coverage_available INTEGER NOT NULL CHECK (coverage_available >= 0),
          coverage_total     INTEGER NOT NULL CHECK (coverage_total > 0),
          snapshot_json      TEXT NOT NULL,
          snapshot_sha256    TEXT NOT NULL CHECK (length(snapshot_sha256) = 64),
          captured_at        INTEGER NOT NULL CHECK (captured_at > 0)
        );
        CREATE INDEX idx_market_resonance_snapshots_captured
          ON market_resonance_daily_snapshots(captured_at DESC);
      `
    },
  {
      // FR-273: persistent public-market throttling, provenance and resumable daily backfill.
      version: 137,
      sql: `
        ALTER TABLE daily_close_cache ADD COLUMN amount REAL;
        ALTER TABLE daily_close_cache ADD COLUMN data_source TEXT NOT NULL DEFAULT 'legacy';
        ALTER TABLE daily_close_cache ADD COLUMN amount_source TEXT;
        ALTER TABLE daily_close_cache ADD COLUMN turnover_source TEXT;
        ALTER TABLE daily_close_cache ADD COLUMN fetched_at INTEGER;
  
        CREATE TABLE public_market_request_global_state (
          id                    INTEGER PRIMARY KEY CHECK (id = 1),
          total_requests        INTEGER NOT NULL DEFAULT 0 CHECK (total_requests >= 0),
          requests_in_batch     INTEGER NOT NULL DEFAULT 0 CHECK (requests_in_batch >= 0),
          next_allowed_at       INTEGER NOT NULL DEFAULT 0 CHECK (next_allowed_at >= 0),
          batch_blocked_until   INTEGER NOT NULL DEFAULT 0 CHECK (batch_blocked_until >= 0),
          updated_at            INTEGER NOT NULL CHECK (updated_at > 0)
        );
        INSERT INTO public_market_request_global_state (id, updated_at) VALUES (1, unixepoch('subsec') * 1000);
  
        CREATE TABLE public_market_provider_states (
          provider              TEXT PRIMARY KEY,
          request_count         INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
          success_count         INTEGER NOT NULL DEFAULT 0 CHECK (success_count >= 0),
          failure_count         INTEGER NOT NULL DEFAULT 0 CHECK (failure_count >= 0),
          rate_limit_count      INTEGER NOT NULL DEFAULT 0 CHECK (rate_limit_count >= 0),
          consecutive_failures  INTEGER NOT NULL DEFAULT 0 CHECK (consecutive_failures >= 0),
          blocked_until         INTEGER NOT NULL DEFAULT 0 CHECK (blocked_until >= 0),
          block_reason          TEXT,
          last_status           INTEGER,
          last_request_at       INTEGER,
          updated_at            INTEGER NOT NULL CHECK (updated_at > 0)
        );
  
        CREATE TABLE public_market_sync_jobs (
          job_key          TEXT PRIMARY KEY,
          status           TEXT NOT NULL CHECK (status IN ('idle', 'running', 'success', 'partial', 'failed', 'cooldown')),
          total_items      INTEGER NOT NULL DEFAULT 0 CHECK (total_items >= 0),
          processed_items  INTEGER NOT NULL DEFAULT 0 CHECK (processed_items >= 0),
          written_rows     INTEGER NOT NULL DEFAULT 0 CHECK (written_rows >= 0),
          current_item     TEXT,
          message          TEXT,
          started_at       INTEGER,
          completed_at     INTEGER,
          updated_at       INTEGER NOT NULL CHECK (updated_at > 0)
        );
  
        CREATE TABLE stock_basic_identity_provenance (
          ts_code      TEXT PRIMARY KEY,
          data_source  TEXT NOT NULL CHECK (data_source IN ('legacy', 'tushare', 'sina')),
          observed_at  INTEGER NOT NULL CHECK (observed_at > 0)
        );
  
        CREATE TABLE public_daily_sync_checkpoints (
          ts_code           TEXT PRIMARY KEY,
          primary_provider  TEXT NOT NULL CHECK (primary_provider IN ('sina', 'tencent')),
          status            TEXT NOT NULL CHECK (status IN ('pending', 'running', 'success', 'partial', 'failed', 'cooldown')),
          target_end_date   TEXT NOT NULL CHECK (length(target_end_date) = 8),
          last_success_date TEXT CHECK (last_success_date IS NULL OR length(last_success_date) = 8),
          written_rows      INTEGER NOT NULL DEFAULT 0 CHECK (written_rows >= 0),
          last_error        TEXT,
          attempts          INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
          updated_at        INTEGER NOT NULL CHECK (updated_at > 0)
        );
        CREATE INDEX idx_public_daily_checkpoint_status
          ON public_daily_sync_checkpoints(status, updated_at);
      `
    }
]
