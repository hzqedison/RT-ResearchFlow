import type { DatabaseMigration } from './types'
import { LEGACY_DEFAULT_ARTICLE_ANALYSIS_PROMPT } from '../../aiPromptDefaults'

// ── Inline migrations (avoids file path issues in both dev and packaged builds) ──

const MIGRATION_001 = `
CREATE TABLE IF NOT EXISTS sources (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  nameCN               TEXT    NOT NULL,
  nameEN               TEXT    NOT NULL,
  url                  TEXT    NOT NULL,
  feedUrl              TEXT,
  category             TEXT    NOT NULL CHECK (category IN ('REGULATOR','CENTRAL_BANK','GOVERNMENT','STATE_MEDIA','FINANCIAL_PRESS','CUSTOM')),
  authorityWeight      INTEGER NOT NULL DEFAULT 5 CHECK (authorityWeight BETWEEN 1 AND 10),
  isBuiltIn            INTEGER NOT NULL DEFAULT 1 CHECK (isBuiltIn IN (0,1)),
  isEnabled            INTEGER NOT NULL DEFAULT 1 CHECK (isEnabled IN (0,1)),
  status               TEXT    NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','UNREACHABLE','DEGRADED','PARSE_FAILED','DISABLED')),
  lastScannedAt        INTEGER,
  successRate          REAL    NOT NULL DEFAULT 1.0,
  parseStrategy        TEXT    NOT NULL CHECK (parseStrategy IN ('RSS','ATOM','HTML_SCRAPE','API')),
  contentSelector      TEXT,
  financeSectionFilter TEXT
);

CREATE TABLE IF NOT EXISTS scan_runs (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  type              TEXT    NOT NULL CHECK (type IN ('SCHEDULED','MANUAL','CATCH_UP')),
  startedAt         INTEGER NOT NULL,
  completedAt       INTEGER,
  sourcesScanned    INTEGER NOT NULL DEFAULT 0,
  newBriefingsFound INTEGER NOT NULL DEFAULT 0,
  errors            TEXT,
  catchUpRangeStart INTEGER,
  catchUpRangeEnd   INTEGER
);

CREATE TABLE IF NOT EXISTS briefings (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  sourceId          INTEGER NOT NULL REFERENCES sources(id),
  sourceName        TEXT    NOT NULL,
  originalUrl       TEXT    NOT NULL,
  title             TEXT    NOT NULL,
  summary           TEXT    NOT NULL,
  fullContent       TEXT,
  publishedAt       INTEGER NOT NULL,
  publishedDateBJ   TEXT    NOT NULL,
  collectedAt       INTEGER NOT NULL,
  impactRating      TEXT    NOT NULL CHECK (impactRating IN ('CRITICAL','IMPORTANT','GENERAL')),
  impactRatingScore INTEGER NOT NULL DEFAULT 0,
  deduplicationHash TEXT    NOT NULL UNIQUE,
  titleSimhash      TEXT    NOT NULL,
  isRead            INTEGER NOT NULL DEFAULT 0 CHECK (isRead IN (0,1)),
  readAt            INTEGER,
  scanRunId         INTEGER REFERENCES scan_runs(id),
  isCatchUp         INTEGER NOT NULL DEFAULT 0 CHECK (isCatchUp IN (0,1))
);

CREATE INDEX IF NOT EXISTS idx_briefings_date      ON briefings(publishedDateBJ);
CREATE INDEX IF NOT EXISTS idx_briefings_source    ON briefings(sourceId);
CREATE INDEX IF NOT EXISTS idx_briefings_rating    ON briefings(impactRating);
CREATE INDEX IF NOT EXISTS idx_briefings_read      ON briefings(isRead);
CREATE INDEX IF NOT EXISTS idx_briefings_collected ON briefings(collectedAt);
CREATE INDEX IF NOT EXISTS idx_briefings_simhash   ON briefings(titleSimhash);

CREATE VIRTUAL TABLE IF NOT EXISTS briefings_fts USING fts5(
  title,
  summary,
  content='briefings',
  content_rowid='id'
);

CREATE TRIGGER IF NOT EXISTS briefings_ai AFTER INSERT ON briefings BEGIN
  INSERT INTO briefings_fts(rowid, title, summary) VALUES (new.id, new.title, new.summary);
END;
CREATE TRIGGER IF NOT EXISTS briefings_ad AFTER DELETE ON briefings BEGIN
  INSERT INTO briefings_fts(briefings_fts, rowid, title, summary) VALUES ('delete', old.id, old.title, old.summary);
END;
CREATE TRIGGER IF NOT EXISTS briefings_au AFTER UPDATE ON briefings BEGIN
  INSERT INTO briefings_fts(briefings_fts, rowid, title, summary) VALUES ('delete', old.id, old.title, old.summary);
  INSERT INTO briefings_fts(rowid, title, summary) VALUES (new.id, new.title, new.summary);
END;

CREATE TABLE IF NOT EXISTS app_settings (
  id                   INTEGER PRIMARY KEY CHECK (id = 1),
  scanIntervalMinutes  INTEGER NOT NULL DEFAULT 10 CHECK (scanIntervalMinutes IN (5,10,15,30,60)),
  retentionDays        INTEGER NOT NULL DEFAULT 30,
  catchUpMaxDays       INTEGER NOT NULL DEFAULT 7,
  lastSuccessfulScanAt INTEGER,
  uiLanguage           TEXT    NOT NULL DEFAULT 'zh-CN'
);

INSERT OR IGNORE INTO app_settings (id) VALUES (1);

CREATE TABLE IF NOT EXISTS daily_archive (
  date          TEXT    PRIMARY KEY,
  totalCount    INTEGER NOT NULL DEFAULT 0,
  unreadCount   INTEGER NOT NULL DEFAULT 0,
  criticalCount INTEGER NOT NULL DEFAULT 0,
  updatedAt     INTEGER NOT NULL
);
`

const MIGRATION_002 = `
ALTER TABLE sources ADD COLUMN detailSelector TEXT;

CREATE TABLE IF NOT EXISTS detail_cache (
  cacheKey    TEXT    PRIMARY KEY,
  briefingUrl TEXT    NOT NULL,
  content     TEXT    NOT NULL,
  fetchedAt   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_detail_cache_fetched ON detail_cache(fetchedAt);
`

// Migration 3: back-fill detailSelector for built-in sources that were seeded
// before the column existed (they will have NULL). Uses URL pattern matching so
// the correction survives even if seeds are added again later.
const MIGRATION_003 = `
UPDATE sources SET detailSelector = '.detail-news'
WHERE url LIKE '%csrc.gov.cn%' AND detailSelector IS NULL;
`

// Migration 4: deduplicate sources table (INSERT OR IGNORE had no UNIQUE
// constraint, so every startup created a new row for each built-in source).
// Strategy: for each URL keep the row with the lowest id (first-ever insert),
// remap any briefings pointing to a duplicate row, then delete duplicates.
const MIGRATION_004 = `
UPDATE briefings
SET sourceId = (
  SELECT MIN(s2.id) FROM sources s2
  WHERE s2.url = (SELECT s3.url FROM sources s3 WHERE s3.id = briefings.sourceId)
)
WHERE sourceId NOT IN (SELECT MIN(id) FROM sources GROUP BY url);

DELETE FROM sources
WHERE id NOT IN (SELECT MIN(id) FROM sources GROUP BY url);
`

// Migration 5: upgrade HTTP → HTTPS for gov.cn and pbc.gov.cn which now
// enforce HTTPS and return 403 on plain HTTP requests.
const MIGRATION_005 = `
UPDATE sources SET url = 'https://www.gov.cn'     WHERE url = 'http://www.gov.cn';
UPDATE sources SET url = 'https://www.pbc.gov.cn' WHERE url = 'http://www.pbc.gov.cn';
`

// Migration 6: add defaultGroupExpanded to app_settings (default 1 = expanded)
const MIGRATION_006 = `
ALTER TABLE app_settings ADD COLUMN defaultGroupExpanded INTEGER NOT NULL DEFAULT 1;
`

// Migration 7: remove stale built-in source rows whose URL was changed in seeds.ts
// (e.g. Caixin was previously seeded as rss.caixin.com; the old row was never deleted
// because seedBuiltInSources matched only by URL).
// Strategy: for each built-in source name that now has >1 row, remap briefings to the
// row with the lowest id and delete the duplicates.
const MIGRATION_007 = `
UPDATE briefings
SET sourceId = (
  SELECT MIN(s2.id) FROM sources s2
  WHERE s2.nameCN = (SELECT s3.nameCN FROM sources s3 WHERE s3.id = briefings.sourceId)
    AND s2.isBuiltIn = 1
)
WHERE sourceId NOT IN (SELECT MIN(id) FROM sources WHERE isBuiltIn = 1 GROUP BY nameCN);

DELETE FROM sources
WHERE isBuiltIn = 1
  AND id NOT IN (SELECT MIN(id) FROM sources WHERE isBuiltIn = 1 GROUP BY nameCN);
`

// Migration 8: AI configuration (single-row) and analysis sessions tables;
// also adds autoAiAnalysisPrompt toggle to app_settings.
const MIGRATION_008 = `
CREATE TABLE IF NOT EXISTS ai_config (
  id                   INTEGER PRIMARY KEY CHECK (id = 1),
  provider             TEXT    CHECK (provider IN ('claude','chatgpt','qwen','deepseek')),
  model                TEXT,
  apiKeyEncrypted      BLOB,
  baseUrl              TEXT,
  presetPrompt         TEXT,
  triggerRating        TEXT    NOT NULL DEFAULT 'IMPORTANT' CHECK (triggerRating IN ('CRITICAL','IMPORTANT','GENERAL')),
  maxArticlesPerBatch  INTEGER NOT NULL DEFAULT 20,
  autoCleanupDays      INTEGER
);

INSERT OR IGNORE INTO ai_config (id, presetPrompt) VALUES (1, '你现在是一个老道的股票交易员。如果我给到你以下这些文章URL，你试着从这些文章中分析会影响到A股中的哪些版块，并且在这些被影响的版块中，选取三支龙头股。龙头的定义是，近期交易活跃，市值排前列，主营业务在该版块占有率名列前茅。这三支龙头股，你可以查阅近期1个月的走势，结合大盘整体，给出该股的支撑位，压力位，止盈位。并以表格的形式输出给到我，最后附上你选择他们的理由。');

CREATE TABLE IF NOT EXISTS ai_analysis_sessions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  createdAt   INTEGER NOT NULL,
  provider    TEXT    NOT NULL,
  model       TEXT    NOT NULL,
  articleUrls TEXT    NOT NULL,
  promptSent  TEXT    NOT NULL,
  response    TEXT,
  scanRunId   INTEGER REFERENCES scan_runs(id),
  isError     INTEGER NOT NULL DEFAULT 0 CHECK (isError IN (0,1))
);

CREATE INDEX IF NOT EXISTS idx_ai_sessions_created ON ai_analysis_sessions(createdAt);

ALTER TABLE app_settings ADD COLUMN autoAiAnalysisPrompt INTEGER NOT NULL DEFAULT 0;
`

// Migration 9: add briefingId to ai_analysis_sessions for single-article analysis (FR-047)
const MIGRATION_009 = `
ALTER TABLE ai_analysis_sessions ADD COLUMN briefingId INTEGER REFERENCES briefings(id);
`

// Migration 11: add maxContentCharsPerArticle to ai_config (FR-049)
const MIGRATION_011 = `
ALTER TABLE ai_config ADD COLUMN maxContentCharsPerArticle INTEGER NOT NULL DEFAULT 2000;
`

// Migration 12: add maxArticleAgeDays to ai_config (FR-053)
const MIGRATION_012 = `
ALTER TABLE ai_config ADD COLUMN maxArticleAgeDays INTEGER DEFAULT 90;
`

// Migration 10: backfill default presetPrompt for existing databases that ran M008 with empty prompt
const MIGRATION_010 = `
UPDATE ai_config SET presetPrompt = '${LEGACY_DEFAULT_ARTICLE_ANALYSIS_PROMPT.replace(/'/g, "''")}' WHERE id = 1 AND (presetPrompt IS NULL OR presetPrompt = '');
`

// Migration 13: add responseRound2 to ai_analysis_sessions (FR-056 two-round analysis)
const MIGRATION_013 = `
ALTER TABLE ai_analysis_sessions ADD COLUMN responseRound2 TEXT;
`

// Migration 14: data_source_config table for Tushare (FR-054)
const MIGRATION_014 = `
CREATE TABLE IF NOT EXISTS data_source_config (
  id                     INTEGER PRIMARY KEY CHECK (id = 1),
  tushareTokenEncrypted  BLOB,
  tushareEnabled         INTEGER NOT NULL DEFAULT 0 CHECK (tushareEnabled IN (0,1))
);
INSERT OR IGNORE INTO data_source_config (id) VALUES (1);
`

// Migration 15: stock price cache for incremental Tushare data (FR-057)
const MIGRATION_015 = `
CREATE TABLE IF NOT EXISTS stock_price_cache (
  stockCode  TEXT    NOT NULL,
  tradeDate  TEXT    NOT NULL,
  open       REAL,
  high       REAL,
  low        REAL,
  close      REAL,
  volume     REAL,
  fetchedAt  INTEGER NOT NULL,
  PRIMARY KEY (stockCode, tradeDate)
);
CREATE INDEX IF NOT EXISTS idx_stock_price_code ON stock_price_cache(stockCode);
`

// Migration 16: add messages column to ai_analysis_sessions (FR-061 conversation history)
const MIGRATION_016 = `
ALTER TABLE ai_analysis_sessions ADD COLUMN messages TEXT;
`

// Migration 17: stock_info table for stock names (FR-063)
const MIGRATION_017 = `
CREATE TABLE IF NOT EXISTS stock_info (
  stockCode  TEXT    PRIMARY KEY,
  stockName  TEXT    NOT NULL,
  fetchedAt  INTEGER NOT NULL
);
`

// Migration 18: add amount column to stock_price_cache (FR-063 成交额)
const MIGRATION_018 = `
ALTER TABLE stock_price_cache ADD COLUMN amount REAL;
`

// Migration 19: add trendForecastPrompt to ai_config (FR-072 预测走势提示词)
const MIGRATION_019 = `
ALTER TABLE ai_config ADD COLUMN trendForecastPrompt TEXT;
UPDATE ai_config SET trendForecastPrompt = '我将会提供给你股票代码和今天大盘、这支股票的版块走势，以及这支股票此时此刻的数据。我需要你结合这些数据，以及公司的基本面分析接下来，到今天15点的走势。以符合分时图的数据返回。' WHERE id = 1 AND trendForecastPrompt IS NULL;
`

// Migration 20: add trendForecastMorrowPrompt to ai_config (FR-072 预测明日提示词)
const MIGRATION_020 = `
ALTER TABLE ai_config ADD COLUMN trendForecastMorrowPrompt TEXT;
UPDATE ai_config SET trendForecastMorrowPrompt = '我将会提供给你股票代码、今天大盘与板块分时走势，以及该股票近30天日线数据和今日完整分时数据。请综合基本面与技术面，预测明日该股票09:30至15:00的分时走势，在响应末尾以 \`\`\`json [{"time":"HH:mm","price":0.00}] \`\`\` 格式输出，并在 JSON 前用自然语言说明预测理由。' WHERE id = 1 AND trendForecastMorrowPrompt IS NULL;
`

// Migration 21: trend_forecasts table (FR-077 预测持久化) + maxForecastsPerStock in ai_config
const MIGRATION_021 = `
CREATE TABLE IF NOT EXISTS trend_forecasts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  stockCode   TEXT    NOT NULL,
  type        TEXT    NOT NULL CHECK(type IN ('today','morrow')),
  points      TEXT    NOT NULL,
  aiReason    TEXT,
  provider    TEXT,
  model       TEXT,
  createdAt   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trend_forecasts_stock ON trend_forecasts(stockCode, type, createdAt DESC);
ALTER TABLE ai_config ADD COLUMN maxForecastsPerStock INTEGER NOT NULL DEFAULT 50;
`

const MIGRATION_022 = `
CREATE TABLE IF NOT EXISTS provider_api_keys (
  provider          TEXT PRIMARY KEY,
  apiKeyEncrypted   BLOB NOT NULL
);
INSERT OR IGNORE INTO provider_api_keys (provider, apiKeyEncrypted)
  SELECT provider, apiKeyEncrypted FROM ai_config
  WHERE id = 1 AND provider IS NOT NULL AND apiKeyEncrypted IS NOT NULL AND LENGTH(apiKeyEncrypted) > 0;
`

const MIGRATION_023 = `
-- Upgrade provider_api_keys → provider_configs (add per-provider model/baseUrl/prompts)
ALTER TABLE provider_api_keys RENAME TO provider_configs;
ALTER TABLE provider_configs ADD COLUMN model TEXT;
ALTER TABLE provider_configs ADD COLUMN baseUrl TEXT;
ALTER TABLE provider_configs ADD COLUMN presetPrompt TEXT;
ALTER TABLE provider_configs ADD COLUMN trendForecastPrompt TEXT;
ALTER TABLE provider_configs ADD COLUMN trendForecastMorrowPrompt TEXT;

-- Migrate global config values into current provider's row
UPDATE provider_configs
  SET model = (SELECT model FROM ai_config WHERE id = 1),
      baseUrl = (SELECT baseUrl FROM ai_config WHERE id = 1),
      presetPrompt = (SELECT presetPrompt FROM ai_config WHERE id = 1),
      trendForecastPrompt = (SELECT trendForecastPrompt FROM ai_config WHERE id = 1),
      trendForecastMorrowPrompt = (SELECT trendForecastMorrowPrompt FROM ai_config WHERE id = 1)
  WHERE provider = (SELECT provider FROM ai_config WHERE id = 1);

-- Add new columns to ai_config
ALTER TABLE ai_config ADD COLUMN providerPriority TEXT;
ALTER TABLE ai_config ADD COLUMN multiModelProviders TEXT;
ALTER TABLE ai_config ADD COLUMN maxForecastComparison INTEGER NOT NULL DEFAULT 5;

-- Initialize providerPriority / multiModelProviders from current provider
UPDATE ai_config
  SET providerPriority = CASE
        WHEN provider IS NOT NULL THEN json_array(provider)
        ELSE '[]'
      END,
      multiModelProviders = CASE
        WHEN provider IS NOT NULL THEN json_array(provider)
        ELSE '[]'
      END
  WHERE id = 1;
`

// Migration 24: Clear old default prompts so new DEFAULT_TREND_TODAY/MORROW_PROMPT constants take effect.
// Only clears prompts that still match the old migration-19/20 values; user-customized prompts are preserved.
const OLD_TODAY_PROMPT = '我将会提供给你股票代码和今天大盘、这支股票的版块走势，以及这支股票此时此刻的数据。我需要你结合这些数据，以及公司的基本面分析接下来，到今天15点的走势。以符合分时图的数据返回。'
const OLD_MORROW_PROMPT = '我将会提供给你股票代码、今天大盘与板块分时走势，以及该股票近30天日线数据和今日完整分时数据。请综合基本面与技术面，预测明日该股票09:30至15:00的分时走势，在响应末尾以 ```json [{"time":"HH:mm","price":0.00}] ``` 格式输出，并在 JSON 前用自然语言说明预测理由。'

const MIGRATION_024 = `
-- Clear old default trendForecastPrompt that was set by migration 019 (only if unchanged)
UPDATE ai_config SET trendForecastPrompt = NULL WHERE id = 1 AND trendForecastPrompt = '${OLD_TODAY_PROMPT}';
-- Clear old default trendForecastMorrowPrompt that was set by migration 020 (only if unchanged)
UPDATE ai_config SET trendForecastMorrowPrompt = NULL WHERE id = 1 AND trendForecastMorrowPrompt = '${OLD_MORROW_PROMPT}';
-- Clear old prompts from provider_configs too (only if they match the old defaults)
UPDATE provider_configs SET trendForecastPrompt = NULL WHERE trendForecastPrompt = '${OLD_TODAY_PROMPT}';
UPDATE provider_configs SET trendForecastMorrowPrompt = NULL WHERE trendForecastMorrowPrompt = '${OLD_MORROW_PROMPT}';
`

// Migration 25: Re-run prompt cleanup (migration 24 had a typo that prevented matching)
const MIGRATION_025 = `
UPDATE ai_config SET trendForecastPrompt = NULL WHERE id = 1 AND trendForecastPrompt = '${OLD_TODAY_PROMPT}';
UPDATE ai_config SET trendForecastMorrowPrompt = NULL WHERE id = 1 AND trendForecastMorrowPrompt = '${OLD_MORROW_PROMPT}';
UPDATE provider_configs SET trendForecastPrompt = NULL WHERE trendForecastPrompt = '${OLD_TODAY_PROMPT}';
UPDATE provider_configs SET trendForecastMorrowPrompt = NULL WHERE trendForecastMorrowPrompt = '${OLD_MORROW_PROMPT}';
`

// Migration 26: Add Skills (analysis framework) fields to ai_config (FR-084/085/086)
const MIGRATION_026 = `
ALTER TABLE ai_config ADD COLUMN selectedSkills TEXT DEFAULT '[]';
ALTER TABLE ai_config ADD COLUMN customSkillPaths TEXT DEFAULT '[]';
ALTER TABLE ai_config ADD COLUMN skillsForTrend INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_config ADD COLUMN maxSkillChars INTEGER NOT NULL DEFAULT 30000;
`

// Migration 27: intraday_cache table + trend_forecasts backtest columns (FR-088)
const MIGRATION_027 = `
CREATE TABLE IF NOT EXISTS intraday_cache (
  stockCode TEXT NOT NULL,
  tradeDate TEXT NOT NULL,
  points    TEXT NOT NULL,
  fetchedAt INTEGER NOT NULL,
  PRIMARY KEY (stockCode, tradeDate)
);
ALTER TABLE trend_forecasts ADD COLUMN backtestDirection INTEGER DEFAULT NULL;
ALTER TABLE trend_forecasts ADD COLUMN backtestCloseDeviation REAL DEFAULT NULL;
ALTER TABLE trend_forecasts ADD COLUMN backtestMAPE REAL DEFAULT NULL;
ALTER TABLE trend_forecasts ADD COLUMN backtestPearson REAL DEFAULT NULL;
ALTER TABLE trend_forecasts ADD COLUMN backtestAt INTEGER DEFAULT NULL;
`

// Migration 28: app_settings theme column (FR-089)
const MIGRATION_028 = `
ALTER TABLE app_settings ADD COLUMN theme TEXT DEFAULT 'light';
`

// Migration 29: app_settings market_heatmap_provider column (FR-098)
const MIGRATION_029 = `
ALTER TABLE app_settings ADD COLUMN market_heatmap_provider TEXT DEFAULT 'sina';
`

// Migration 30: app_settings momentumWindowMinutes column (FR-102)
const MIGRATION_030 = `
ALTER TABLE app_settings ADD COLUMN momentumWindowMinutes INTEGER DEFAULT 3;
`

// Migration 31: stock_minute_cache table for FR-123 (Tushare 374 rt_min K-line persistence)
const MIGRATION_031 = `
CREATE TABLE IF NOT EXISTS stock_minute_cache (
  stock_code TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  ts_minute  TEXT NOT NULL,
  open   REAL,
  high   REAL,
  low    REAL,
  close  REAL,
  vol    REAL,
  amount REAL,
  fetched_at INTEGER,
  PRIMARY KEY (stock_code, trade_date, ts_minute)
);
CREATE INDEX IF NOT EXISTS idx_stock_minute_date ON stock_minute_cache(trade_date);
`

// ── FR-124 短线策略数据基础设施 Migration 032 ~ 037 ──

// Migration 032: 涨停板每日明细
const MIGRATION_032 = `
CREATE TABLE IF NOT EXISTS limit_list_daily (
  trade_date     TEXT NOT NULL,
  ts_code        TEXT NOT NULL,
  name           TEXT,
  close          REAL,
  pct_chg        REAL,
  amount         REAL,
  float_mv       REAL,
  total_mv       REAL,
  turnover_ratio REAL,
  fd_amount      REAL,
  first_time     TEXT,
  last_time      TEXT,
  open_times     INTEGER,
  up_stat        TEXT,
  limit_times    INTEGER,
  "limit"        TEXT,
  fetched_at     INTEGER,
  PRIMARY KEY (trade_date, ts_code)
);
CREATE INDEX IF NOT EXISTS idx_limit_list_daily_ts_code     ON limit_list_daily(ts_code);
CREATE INDEX IF NOT EXISTS idx_limit_list_daily_limit_times ON limit_list_daily(limit_times);
`

// Migration 033: 开盘啦概念每日榜单
const MIGRATION_033 = `
CREATE TABLE IF NOT EXISTS kpl_concept_daily (
  trade_date TEXT NOT NULL,
  ts_code    TEXT NOT NULL,
  name       TEXT,
  z_t_num    INTEGER,
  up_num     INTEGER,
  down_num   INTEGER,
  hot_num    INTEGER,
  fetched_at INTEGER,
  PRIMARY KEY (trade_date, ts_code)
);
`

// Migration 034: 开盘啦概念成分股映射
const MIGRATION_034 = `
CREATE TABLE IF NOT EXISTS kpl_concept_members (
  con_code   TEXT NOT NULL,
  con_name   TEXT,
  ts_code    TEXT NOT NULL,
  name       TEXT,
  hot_num    INTEGER,
  "desc"     TEXT,
  fetched_at INTEGER,
  PRIMARY KEY (con_code, ts_code)
);
CREATE INDEX IF NOT EXISTS idx_kpl_concept_members_ts_code ON kpl_concept_members(ts_code);
`

// Migration 035: 龙虎榜每日明细 + 机构席位（合并存储, top_inst 用 reason JSON 字段附加）
const MIGRATION_035 = `
CREATE TABLE IF NOT EXISTS top_list_daily (
  trade_date    TEXT NOT NULL,
  ts_code       TEXT NOT NULL,
  name          TEXT,
  close         REAL,
  pct_change    REAL,
  turnover_rate REAL,
  amount        REAL,
  l_sell        REAL,
  l_buy         REAL,
  l_amount      REAL,
  net_amount    REAL,
  net_rate      REAL,
  amount_rate   REAL,
  float_values  REAL,
  reason        TEXT,
  fetched_at    INTEGER,
  PRIMARY KEY (trade_date, ts_code)
);
`

// Migration 036: 短线策略信号统一存储
const MIGRATION_036 = `
CREATE TABLE IF NOT EXISTS short_term_signals (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  strategy        TEXT NOT NULL,
  ts_code         TEXT,
  name            TEXT,
  trigger_at      INTEGER,
  trade_date      TEXT,
  signal_strength REAL,
  signal_meta     TEXT,
  created_at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_short_term_signals_strategy ON short_term_signals(strategy, trade_date);
CREATE INDEX IF NOT EXISTS idx_short_term_signals_ts_code  ON short_term_signals(ts_code, trade_date);
`

// Migration 037: app_settings 新增子页签持久化字段
const MIGRATION_037 = `
ALTER TABLE app_settings ADD COLUMN short_term_active_sub_tab TEXT DEFAULT 'morningAuction';
`

// Migration 038: 重建 kpl_concept_daily，字段对齐 kpl_list 真实 API 输出
// 原 033 表列（z_t_num/up_num/down_num/hot_num）是错误的占位字段，kpl_list 实际返回个股竞价明细
const MIGRATION_038 = `
DROP TABLE IF EXISTS kpl_concept_daily;
CREATE TABLE IF NOT EXISTS kpl_concept_daily (
  trade_date   TEXT NOT NULL,
  ts_code      TEXT NOT NULL,
  name         TEXT,
  lu_time      TEXT,
  lu_desc      TEXT,
  tag          TEXT,
  theme        TEXT,
  bid_amount   REAL,
  status       TEXT,
  bid_turnover REAL,
  bid_pct_chg  REAL,
  pct_chg      REAL,
  fetched_at   INTEGER,
  PRIMARY KEY (trade_date, ts_code)
);
CREATE INDEX IF NOT EXISTS idx_kpl_concept_daily_theme ON kpl_concept_daily(trade_date, theme);
`

// Migration 039: 修正 kpl_concept_members 索引（con_code=股票代码才是按股查询的关键列）
const MIGRATION_039 = `
CREATE INDEX IF NOT EXISTS idx_kpl_concept_members_con_code ON kpl_concept_members(con_code);
`

// Migration 040: FR-138 日线收盘价本地缓存（daily_close_cache）
// 避免每次重启后重复调用 Tushare daily 接口拉取不可变的历史收盘价数据
const MIGRATION_040 = `
CREATE TABLE IF NOT EXISTS daily_close_cache (
  ts_code    TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  close      REAL NOT NULL,
  pct_chg    REAL,
  PRIMARY KEY (ts_code, trade_date)
);
CREATE INDEX IF NOT EXISTS idx_daily_close_ts_code ON daily_close_cache (ts_code);
`

// Migration 041: FR-139 为 daily_close_cache 新增 OHLCV 列，支持微缩蜡烛图
// SQLite ADD COLUMN 不支持多列同行，须分三条执行
const MIGRATION_041 = `
ALTER TABLE daily_close_cache ADD COLUMN open REAL;
ALTER TABLE daily_close_cache ADD COLUMN high REAL;
ALTER TABLE daily_close_cache ADD COLUMN low  REAL;
`

// Migration 042: FR-142 筹码分布缓存表
const MIGRATION_042 = `
CREATE TABLE IF NOT EXISTS cyq_chips_cache (
  ts_code    TEXT NOT NULL,
  trade_date TEXT NOT NULL,
  price      REAL NOT NULL,
  percent    REAL NOT NULL,
  PRIMARY KEY (ts_code, trade_date, price)
);
CREATE INDEX IF NOT EXISTS idx_cyq_chips_ts_date ON cyq_chips_cache (ts_code, trade_date);
`

// Migration 043: FR-143 技术因子缓存表（精选 21 字段）
const MIGRATION_043 = `
CREATE TABLE IF NOT EXISTS stk_factor_cache (
  ts_code        TEXT NOT NULL,
  trade_date     TEXT NOT NULL,
  close          REAL,
  macd_bfq       REAL,
  macd_dif_bfq   REAL,
  macd_dea_bfq   REAL,
  kdj_k_bfq      REAL,
  kdj_d_bfq      REAL,
  kdj_bfq        REAL,
  rsi_bfq_6      REAL,
  rsi_bfq_12     REAL,
  boll_upper_bfq REAL,
  boll_mid_bfq   REAL,
  boll_lower_bfq REAL,
  ma_bfq_5       REAL,
  ma_bfq_10      REAL,
  ma_bfq_20      REAL,
  ma_bfq_60      REAL,
  turnover_rate  REAL,
  volume_ratio   REAL,
  updays         REAL,
  downdays       REAL,
  PRIMARY KEY (ts_code, trade_date)
);
`

// Migration 044: FR-151a 为 daily_close_cache 新增 vol 列（EMA/量能计算需要成交量）
const MIGRATION_044 = `
ALTER TABLE daily_close_cache ADD COLUMN vol REAL;
`

// Migration 045: FR-151a 新建 stock_basic_cache 表（存储全市场股票基础信息，用于选股预筛）
const MIGRATION_045 = `
CREATE TABLE IF NOT EXISTS stock_basic_cache (
  ts_code    TEXT NOT NULL PRIMARY KEY,
  name       TEXT,
  industry   TEXT,
  market     TEXT,
  list_status TEXT,
  circ_float  REAL,
  updated_at  INTEGER NOT NULL
);
`

// Migration 046: FR-151a 新建 stock_screener_results 表（选股结果持久化）
const MIGRATION_046 = `
CREATE TABLE IF NOT EXISTS stock_screener_results (
  ts_code        TEXT NOT NULL,
  trade_date     TEXT NOT NULL,
  stock_name     TEXT,
  close          REAL,
  pct_chg        REAL,
  turnover_rate  REAL,
  vol            REAL,
  amount         REAL,
  signal_score   INTEGER NOT NULL DEFAULT 0,
  conditions_met TEXT,
  concepts       TEXT,
  PRIMARY KEY (ts_code, trade_date)
);
CREATE INDEX IF NOT EXISTS idx_screener_trade_date ON stock_screener_results (trade_date);
`

// Migration 047: FR-152a 为 daily_close_cache 新增 turnover_rate 列（换手率主口径）
const MIGRATION_047 = `
ALTER TABLE daily_close_cache ADD COLUMN turnover_rate REAL;
`

// Migration 048: FR-153 为 app_settings 新增 concept_source 列（题材数据源选择：kpl/ths/dc）
const MIGRATION_048 = `
ALTER TABLE app_settings ADD COLUMN concept_source TEXT DEFAULT 'kpl';
`

// Migration 049: FR-153 同花顺题材指数表（ths_concept_index）
const MIGRATION_049 = `
CREATE TABLE IF NOT EXISTS ths_concept_index (
  ts_code   TEXT PRIMARY KEY,
  name      TEXT,
  count     INTEGER,
  synced_at INTEGER NOT NULL DEFAULT 0
);
`

// Migration 050: FR-153 同花顺题材成分股表（ths_concept_members）
// 标准语义：ts_code=股票代码，con_code=概念代码（与 kpl_concept_members 语义相反）
const MIGRATION_050 = `
CREATE TABLE IF NOT EXISTS ths_concept_members (
  ts_code  TEXT NOT NULL,
  con_code TEXT NOT NULL,
  con_name TEXT,
  PRIMARY KEY (ts_code, con_code)
);
CREATE INDEX IF NOT EXISTS idx_ths_members_con_code ON ths_concept_members(con_code);
`

// Migration 051: FR-153 东方财富题材成分股表（dc_concept_members）
// 按日期存储，支持多日查询；ts_code=股票代码，theme_code=题材代码
const MIGRATION_051 = `
CREATE TABLE IF NOT EXISTS dc_concept_members (
  ts_code       TEXT NOT NULL,
  trade_date    TEXT NOT NULL,
  name          TEXT,
  theme_code    TEXT NOT NULL,
  theme_name    TEXT,
  industry_code TEXT,
  industry      TEXT,
  PRIMARY KEY (ts_code, trade_date, theme_code)
);
CREATE INDEX IF NOT EXISTS idx_dc_members_ts_date ON dc_concept_members(ts_code, trade_date);
CREATE INDEX IF NOT EXISTS idx_dc_members_theme_date ON dc_concept_members(theme_code, trade_date);
`

const MIGRATION_052 = `
CREATE TABLE IF NOT EXISTS chip_monitor_stocks (
  ts_code    TEXT PRIMARY KEY,
  source     TEXT NOT NULL,
  stock_name TEXT,
  added_at   INTEGER NOT NULL
);
`

const MIGRATION_053 = `
CREATE TABLE IF NOT EXISTS chip_monitor_results (
  ts_code         TEXT NOT NULL,
  trade_date      TEXT NOT NULL,
  bottom_pct      REAL,
  bottom_avg_cost REAL,
  loosening_1d    REAL,
  loosening_3d    REAL,
  loosening_5d    REAL,
  updated_at      INTEGER NOT NULL,
  PRIMARY KEY (ts_code, trade_date)
);
CREATE INDEX IF NOT EXISTS idx_cmr_ts_code ON chip_monitor_results(ts_code);
`

export const MIGRATIONS_V001_053: readonly DatabaseMigration[] = [
  { version: 1, sql: MIGRATION_001 },
  { version: 2, sql: MIGRATION_002 },
  { version: 3, sql: MIGRATION_003 },
  { version: 4, sql: MIGRATION_004 },
  { version: 5, sql: MIGRATION_005 },
  { version: 6, sql: MIGRATION_006 },
  { version: 7, sql: MIGRATION_007 },
  { version: 8, sql: MIGRATION_008 },
  { version: 9, sql: MIGRATION_009 },
  { version: 10, sql: MIGRATION_010 },
  { version: 11, sql: MIGRATION_011 },
  { version: 12, sql: MIGRATION_012 },
  { version: 13, sql: MIGRATION_013 },
  { version: 14, sql: MIGRATION_014 },
  { version: 15, sql: MIGRATION_015 },
  { version: 16, sql: MIGRATION_016 },
  { version: 17, sql: MIGRATION_017 },
  { version: 18, sql: MIGRATION_018 },
  { version: 19, sql: MIGRATION_019 },
  { version: 20, sql: MIGRATION_020 },
  { version: 21, sql: MIGRATION_021 },
  { version: 22, sql: MIGRATION_022 },
  { version: 23, sql: MIGRATION_023 },
  { version: 24, sql: MIGRATION_024 },
  { version: 25, sql: MIGRATION_025 },
  { version: 26, sql: MIGRATION_026 },
  { version: 27, sql: MIGRATION_027 },
  { version: 28, sql: MIGRATION_028 },
  { version: 29, sql: MIGRATION_029 },
  { version: 30, sql: MIGRATION_030 },
  { version: 31, sql: MIGRATION_031 },
  { version: 32, sql: MIGRATION_032 },
  { version: 33, sql: MIGRATION_033 },
  { version: 34, sql: MIGRATION_034 },
  { version: 35, sql: MIGRATION_035 },
  { version: 36, sql: MIGRATION_036 },
  { version: 37, sql: MIGRATION_037 },
  { version: 38, sql: MIGRATION_038 },
  { version: 39, sql: MIGRATION_039 },
  { version: 40, sql: MIGRATION_040 },
  { version: 41, sql: MIGRATION_041 },
  { version: 42, sql: MIGRATION_042 },
  { version: 43, sql: MIGRATION_043 },
  { version: 44, sql: MIGRATION_044 },
  { version: 45, sql: MIGRATION_045 },
  { version: 46, sql: MIGRATION_046 },
  { version: 47, sql: MIGRATION_047 },
  { version: 48, sql: MIGRATION_048 },
  { version: 49, sql: MIGRATION_049 },
  { version: 50, sql: MIGRATION_050 },
  { version: 51, sql: MIGRATION_051 },
  { version: 52, sql: MIGRATION_052 },
  { version: 53, sql: MIGRATION_053 }
]
