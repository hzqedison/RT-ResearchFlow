import type { DatabaseMigration } from './types'

export const MIGRATIONS_V054_090: readonly DatabaseMigration[] = [
  { version: 54, sql: 'ALTER TABLE app_settings ADD COLUMN sector_concept_source TEXT DEFAULT \'ths\'' },
  {
      version: 55,
      sql: `
        CREATE TABLE IF NOT EXISTS sector_flow_daily (
          trade_date      TEXT NOT NULL,
          source          TEXT NOT NULL,
          concept_code    TEXT NOT NULL,
          concept_name    TEXT NOT NULL,
          total_amount    REAL NOT NULL,
          net_inflow      REAL NOT NULL,
          net_inflow_rate REAL NOT NULL,
          weighted_change REAL NOT NULL,
          member_count    INTEGER NOT NULL,
          up_count        INTEGER NOT NULL,
          down_count      INTEGER NOT NULL,
          PRIMARY KEY (trade_date, source, concept_code)
        );
        CREATE INDEX IF NOT EXISTS idx_sector_flow_daily_date_source
          ON sector_flow_daily (trade_date, source);
      `
    },
  {
      version: 56,
      sql: `
        CREATE TABLE IF NOT EXISTS stk_auction_cache (
          ts_code       TEXT NOT NULL,
          trade_date    TEXT NOT NULL,
          price         REAL,
          vol           REAL,
          amount        REAL,
          pre_close     REAL,
          turnover_rate REAL,
          volume_ratio  REAL,
          float_share   REAL,
          fetched_at    INTEGER,
          PRIMARY KEY (ts_code, trade_date)
        );
        CREATE INDEX IF NOT EXISTS idx_stk_auction_cache_date
          ON stk_auction_cache (trade_date);
      `
    },
  {
      version: 57,
      sql: `
        CREATE TABLE IF NOT EXISTS stk_auction_backtest_detail (
          trade_date   TEXT NOT NULL,
          ts_code      TEXT NOT NULL,
          pool         TEXT NOT NULL,
          buy_price    REAL,
          ret_1d       REAL,
          ret_2d       REAL,
          ret_3d       REAL,
          ret_5d       REAL,
          computed_at  INTEGER,
          PRIMARY KEY (trade_date, ts_code, pool)
        );
        CREATE INDEX IF NOT EXISTS idx_auction_bt_date
          ON stk_auction_backtest_detail (trade_date);
      `
    },
  {
      version: 58,
      sql: `
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN is_one_word INTEGER NOT NULL DEFAULT 0
      `
    },
  {
      version: 59,
      sql: `
        CREATE TABLE IF NOT EXISTS trade_cal (
          cal_date      TEXT NOT NULL PRIMARY KEY,
          is_open       INTEGER NOT NULL,
          pretrade_date TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_trade_cal_is_open ON trade_cal (is_open, cal_date);
      `
    },
  {
      // FR-163: 回测明细加入对应基准指数的同期涨幅，用于计算超额收益（Alpha）
      // idx_today_pct: 信号日当日基准指数涨跌幅（供大盘环境分组用）
      // idx_retNd: 基准指数同期 T+N 收益率
      version: 60,
      sql: `
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN idx_today_pct REAL;
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN idx_ret1d REAL;
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN idx_ret2d REAL;
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN idx_ret3d REAL;
        ALTER TABLE stk_auction_backtest_detail ADD COLUMN idx_ret5d REAL;
      `
    },
  {
      // FR-163f: trend_forecasts 表追加结构化 AI 输出字段
      // direction: 方向（up/down/flat）；confidence: 置信度 0-100
      // key_support/key_resistance: 关键支撑位/阻力位
      version: 61,
      sql: `
        ALTER TABLE trend_forecasts ADD COLUMN direction TEXT;
        ALTER TABLE trend_forecasts ADD COLUMN confidence REAL;
        ALTER TABLE trend_forecasts ADD COLUMN key_support REAL;
        ALTER TABLE trend_forecasts ADD COLUMN key_resistance REAL;
      `
    },
  {
      // 大盘热力图：盘中涨跌停时间序列持久化，支持盘中断点重启恢复 + 盘后回看
      version: 62,
      sql: `
        CREATE TABLE IF NOT EXISTS market_timeline_daily (
          trade_date TEXT NOT NULL,
          time       TEXT NOT NULL,
          limit_up   INTEGER NOT NULL,
          limit_down INTEGER NOT NULL,
          PRIMARY KEY (trade_date, time)
        );
        CREATE INDEX IF NOT EXISTS idx_market_timeline_date
          ON market_timeline_daily (trade_date);
      `
    },
  {
      // FR-164: 长线趋势 Watchlist（用户关注的趋势股池）
      version: 63,
      sql: `
        CREATE TABLE IF NOT EXISTS trend_watchlist (
          ts_code    TEXT PRIMARY KEY,
          stock_name TEXT NOT NULL,
          group_tag  TEXT NOT NULL DEFAULT '',
          added_at   INTEGER NOT NULL
        );
      `
    },
  {
      // FR-164: 趋势评分记录（每日存档，保留90天）
      version: 64,
      sql: `
        CREATE TABLE IF NOT EXISTS trend_scores (
          ts_code         TEXT NOT NULL,
          trade_date      TEXT NOT NULL,
          ma_score        REAL,
          ma_above_60     INTEGER,
          alpha_score     REAL,
          drawdown        REAL,
          turnover_ratio  REAL,
          macd_above_zero INTEGER,
          boll_above_mid  INTEGER,
          total_score     REAL,
          computed_at     INTEGER,
          PRIMARY KEY (ts_code, trade_date)
        );
        CREATE INDEX IF NOT EXISTS idx_trend_scores_date
          ON trend_scores (trade_date);
      `
    },
  {
      // FR-164: 趋势预警记录（保留90天）
      version: 65,
      sql: `
        CREATE TABLE IF NOT EXISTS trend_alerts (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          ts_code    TEXT NOT NULL,
          stock_name TEXT NOT NULL,
          alert_type TEXT NOT NULL,
          alert_date TEXT NOT NULL,
          price      REAL,
          ref_price  REAL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_trend_alerts_date
          ON trend_alerts (alert_date, ts_code, alert_type);
      `
    },
  {
      // FR-164 升级: trend_watchlist 新增 category/sub_category/notes 三列，
      // PK 从单列 ts_code 改为复合键 (ts_code, sub_category)，支持同一股票出现在多个细分赛道
      version: 66,
      sql: `
        CREATE TABLE IF NOT EXISTS trend_watchlist_new (
          ts_code      TEXT NOT NULL,
          stock_name   TEXT NOT NULL,
          group_tag    TEXT NOT NULL DEFAULT '',
          added_at     INTEGER NOT NULL,
          category     TEXT NOT NULL DEFAULT '',
          sub_category TEXT NOT NULL DEFAULT '',
          notes        TEXT NOT NULL DEFAULT '',
          PRIMARY KEY (ts_code, sub_category)
        );
        INSERT OR IGNORE INTO trend_watchlist_new
          SELECT ts_code, stock_name, group_tag, added_at, '', '', ''
          FROM trend_watchlist;
        DROP TABLE IF EXISTS trend_watchlist;
        ALTER TABLE trend_watchlist_new RENAME TO trend_watchlist;
      `
    },
  {
      // FR-164 种子数据: 预置10大行业 72条赛道股票（INSERT OR IGNORE，不覆盖用户已有数据）
      version: 67,
      sql: `
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('000977.SZ', '浪潮信息', '', 1716163200000, 'AI算力', 'AI服务器', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603019.SH', '中科曙光', '', 1716163200000, 'AI算力', 'AI服务器', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002371.SZ', '北方华创', '', 1716163200000, '半导体设备', '刻蚀设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002371.SZ', '北方华创', '', 1716163200000, '半导体设备', '薄膜沉积设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603690.SH', '至纯科技', '', 1716163200000, '半导体设备', '清洗设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600641.SH', '万业企业', '', 1716163200000, '半导体设备', '离子注入', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603650.SH', '彤程新材', '', 1716163200000, '半导体材料', '光刻胶（KrF/ArF高端）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300236.SZ', '上海新阳', '', 1716163200000, '半导体材料', '光刻胶（KrF/ArF高端）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300655.SZ', '晶瑞电材', '', 1716163200000, '半导体材料', '光刻胶（G/I线成熟）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300576.SZ', '容大感光', '', 1716163200000, '半导体材料', '光刻胶（G/I线成熟）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002129.SZ', 'TCL中环', '', 1716163200000, '半导体材料', '半导体硅片', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('605358.SH', '立昂微', '', 1716163200000, '半导体材料', '半导体硅片', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300666.SZ', '江丰电子', '', 1716163200000, '半导体材料', '溅射靶材', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600206.SH', '有研新材', '', 1716163200000, '半导体材料', '溅射靶材', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300054.SZ', '鼎龙股份', '', 1716163200000, '半导体材料', 'CMP抛光材料', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('301269.SZ', '华大九天', '', 1716163200000, '半导体材料', 'EDA软件', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('301095.SZ', '广立微', '', 1716163200000, '半导体材料', 'EDA软件', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600584.SH', '长电科技', '', 1716163200000, '半导体材料', '先进封装（封测）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002156.SZ', '通富微电', '', 1716163200000, '半导体材料', '先进封装（封测）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002436.SZ', '兴森科技', '', 1716163200000, '半导体材料', '测试板', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300308.SZ', '中际旭创', '', 1716163200000, 'CPO', '光模块', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300502.SZ', '新易盛', '', 1716163200000, 'CPO', '光模块', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002281.SZ', '光迅科技', '', 1716163200000, 'CPO', '光器件', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300394.SZ', '天孚通信', '', 1716163200000, 'CPO', '光器件', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('000938.SZ', '紫光股份', '', 1716163200000, 'CPO', 'CPO交换机', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('301165.SZ', '锐捷网络', '', 1716163200000, 'CPO', 'CPO交换机', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300757.SZ', '罗博特科', '', 1716163200000, 'CPO', '封装/耦合设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002938.SZ', '鹏鼎控股', '', 1716163200000, 'PCB', '消费电子/FPC', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002384.SZ', '东山精密', '', 1716163200000, 'PCB', '消费电子/FPC', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002916.SZ', '深南电路', '', 1716163200000, 'PCB', '通信/服务器PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002463.SZ', '沪电股份', '', 1716163200000, 'PCB', '通信/服务器PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603228.SH', '景旺电子', '', 1716163200000, 'PCB', '汽车电子PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603920.SH', '世运电路', '', 1716163200000, 'PCB', '汽车电子PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002916.SZ', '深南电路', '', 1716163200000, 'PCB', 'IC封装基板', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002436.SZ', '兴森科技', '', 1716163200000, 'PCB', 'IC封装基板', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600183.SH', '生益科技', '', 1716163200000, 'PCB', '覆铜板（CCL）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300476.SZ', '胜宏科技', '', 1716163200000, 'PCB', '显卡/新能源PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002913.SZ', '奥士康', '', 1716163200000, 'PCB', '显卡/新能源PCB', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('301358.SZ', '湖南裕能', '', 1716163200000, '锂电池', '磷酸铁锂正极', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300769.SZ', '德方纳米', '', 1716163200000, '锂电池', '磷酸铁锂正极', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300073.SZ', '当升科技', '', 1716163200000, '锂电池', '三元材料正极', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('920185.BJ', '贝特瑞', '', 1716163200000, '锂电池', '负极材料', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600884.SH', '杉杉股份', '', 1716163200000, '锂电池', '负极材料', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002709.SZ', '天赐材料', '', 1716163200000, '锂电池', '电解液', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300037.SZ', '新宙邦', '', 1716163200000, '锂电池', '电解液', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002812.SZ', '恩捷股份', '', 1716163200000, '锂电池', '隔膜', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300568.SZ', '星源材质', '', 1716163200000, '锂电池', '隔膜', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002850.SZ', '科达利', '', 1716163200000, '锂电池', '结构件', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300450.SZ', '先导智能', '', 1716163200000, '锂电池', '锂电设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300457.SZ', '赢合科技', '', 1716163200000, '锂电池', '锂电设备', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300750.SZ', '宁德时代', '', 1716163200000, '固态电池', '固态电池（整体）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002460.SZ', '赣锋锂业', '', 1716163200000, '固态电池', '固态电池（整体）', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002460.SZ', '赣锋锂业', '', 1716163200000, '固态电池', '硫化物电解质', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002709.SZ', '天赐材料', '', 1716163200000, '固态电池', '硫化物电解质', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603200.SH', '上海洗霸', '', 1716163200000, '固态电池', '氧化物电解质', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002167.SZ', '东方锆业', '', 1716163200000, '固态电池', '氧化物电解质', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002812.SZ', '恩捷股份', '', 1716163200000, '固态电池', '固态电池隔膜', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300568.SZ', '星源材质', '', 1716163200000, '固态电池', '固态电池隔膜', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002202.SZ', '金风科技', '', 1716163200000, '绿色能源（风电）', '风电整机', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300772.SZ', '运达股份', '', 1716163200000, '绿色能源（风电）', '风电整机', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002080.SZ', '中材科技', '', 1716163200000, '绿色能源（风电）', '风电叶片', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600458.SH', '时代新材', '', 1716163200000, '绿色能源（风电）', '风电叶片', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300274.SZ', '阳光电源', '', 1716163200000, '储能', '储能系统集成商', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002594.SZ', '比亚迪', '', 1716163200000, '储能', '储能系统集成商', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300750.SZ', '宁德时代', '', 1716163200000, '储能', '储能电池', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('300014.SZ', '亿纬锂能', '', 1716163200000, '储能', '储能电池', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002460.SZ', '赣锋锂业', '', 1716163200000, '能源金属', '锂矿', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('002466.SZ', '天齐锂业', '', 1716163200000, '能源金属', '锂矿', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603799.SH', '华友钴业', '', 1716163200000, '能源金属', '钴', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603993.SH', '洛阳钼业', '', 1716163200000, '能源金属', '钴', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('603799.SH', '华友钴业', '', 1716163200000, '能源金属', '镍', '');
        INSERT OR IGNORE INTO trend_watchlist (ts_code, stock_name, group_tag, added_at, category, sub_category, notes) VALUES ('600711.SH', '盛屯矿业', '', 1716163200000, '能源金属', '镍', '');
      `
    },
  {
      version: 68,
      sql: `
        -- 为 Migration 067 种子数据补填备注（UPDATE 覆写，不受 INSERT OR IGNORE 已存在行影响）
        UPDATE trend_watchlist SET notes = '2025年市占率：中国AI服务器市占率约47%；占收入比：服务器类产品占营收93.82%；2025年报该业务收入：服务器类产品1,546.05亿元（+47.69%）；2026Q1整体营收：354.7亿元（同比-24.3%），归母净利润6.05亿元（+30.7%）' WHERE ts_code = '000977.SZ' AND sub_category = 'AI服务器';
        UPDATE trend_watchlist SET notes = '2025年市占率：政企市场市占率约41%，承建超20个智算中心；占收入比：高端计算机为绝对主业；2025年报该业务收入：整体营收149.64亿元（+13.81%）；2026Q1整体营收：30.72亿元（+18.80%），扣非归母净利润1.69亿元（+57.77%）' WHERE ts_code = '603019.SH' AND sub_category = 'AI服务器';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内集成电路装备企业第一、全球第六（Gartner 2025），多款设备市占率稳步提升；占收入比：电子工艺装备（含刻蚀/薄膜等）占营收93.32%；2025年报该业务收入：电子工艺装备367.31亿元（+32.57%），其中刻蚀及薄膜设备收入均突破100亿元，集成电路设备营收同比增超50%；2026Q1整体营收：103亿元（+25.80%），归母净利润16亿元（+3.42%）' WHERE ts_code = '002371.SZ' AND sub_category = '刻蚀设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内第一（与刻蚀同属电子工艺装备板块）；占收入比：电子工艺装备占93.32%；2025年报该业务收入：电子工艺装备367.31亿元（+32.57%），刻蚀及薄膜设备收入均突破100亿元；2026Q1整体营收：103亿元（+25.80%）' WHERE ts_code = '002371.SZ' AND sub_category = '薄膜沉积设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：中国12寸晶圆厂特气设备及系统市占率46.9%，化学品设备及系统市占率29%；湿法清洗设备实现28纳米节点全工艺机台突破；占收入比：设备业务占营收10.01%，泛半导体合计占92.61%；2025年报该业务收入：设备业务2.86亿元，泛半导体合计26.44亿元；整体营收28.55亿元（-20.81%）；2026Q1整体营收：6.21亿元（同比-14.7%），归母净利润亏损0.79亿元' WHERE ts_code = '603690.SH' AND sub_category = '清洗设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：旗下凯世通国内12英寸低能大束流离子注入机领先地位，累计获12英寸产线订单近60台，重复订单率超50%；占收入比：专用设备制造业务（离子注入机）占公司总收入约18.79%；2025年报该业务收入：离子注入机销售收入3.48亿元（+44.55%），全年交付超10台，验收超15台，创历史新高；2026Q1整体营收：5.35亿元（同比+178.17%），专用设备与材料业务合计收入占比超95%' WHERE ts_code = '600641.SH' AND sub_category = '离子注入';
        UPDATE trend_watchlist SET notes = '2025年市占率：KrF光刻胶国内市占率超40%（北京科华），显示面板光刻胶国内市占率50%；占收入比：电子化学品（含光刻胶等）占营收约27.8%；2025年报该业务收入：半导体光刻胶2025H1营收近2亿元（+50%+），全年电子化学品板块约7-8亿元；整体营收34.29亿元' WHERE ts_code = '603650.SH' AND sub_category = '光刻胶（KrF/ArF高端）';
        UPDATE trend_watchlist SET notes = '2025年市占率：集成电路材料（含光刻胶、蚀刻液等）国内领先；占收入比：集成电路材料占营收76.35%；2025年报该业务收入：集成电路材料14.79亿元；整体营收19.37亿元（+31.28%）；2026Q1整体营收：5.77亿元（+33.05%），归母净利润1.04亿元（+102.59%）' WHERE ts_code = '300236.SZ' AND sub_category = '光刻胶（KrF/ArF高端）';
        UPDATE trend_watchlist SET notes = '2025年市占率：G线光刻胶国内市占率居首（多年第一），KrF/ArF均有量产或送样突破；占收入比：高纯湿化学品占57.69%，光刻胶占13.87%；2025年报该业务收入：光刻胶业务营收2.23亿元（+12.67%）；高纯湿化学品9.29亿元（+19.30%）；整体营收16.10亿元；2026Q1整体营收：4.19亿元（+13.39%），归母净利润669万元（-84.62%）' WHERE ts_code = '300655.SZ' AND sub_category = '光刻胶（G/I线成熟）';
        UPDATE trend_watchlist SET notes = '2025年市占率：PCB湿膜光刻胶国内市占率约42%；占收入比：PCB光刻胶占总营收92.87%；2025年报该业务收入：PCB光刻胶9.93亿元（+12.58%）；整体营收10.69亿元；2026Q1整体营收：2.71亿元（+12.06%），归母净利润2685万元（-22.43%）' WHERE ts_code = '300576.SZ' AND sub_category = '光刻胶（G/I线成熟）';
        UPDATE trend_watchlist SET notes = '2025年市占率：光伏硅片市占率行业第一（半导体硅片非其主位）；占收入比：半导体材料占营收19.64%；2025年报该业务收入：光伏硅片122.38亿元；半导体材料57.07亿元；整体营收约290亿元；2026Q1整体营收：亏损16.47亿元（光伏业务承压）' WHERE ts_code = '002129.SZ' AND sub_category = '半导体硅片';
        UPDATE trend_watchlist SET notes = '2025年市占率：8英寸硅片国内市占率约18%，12英寸产能居本土前三；占收入比：半导体硅片占营收66.40%（母公司口径75.4%）；2025年报该业务收入：半导体硅片23.85亿元（合并口径），其中12英寸硅片收入8.59亿元；整体营收35.91亿元（+16.12%）；2026Q1整体营收：9.99亿元（+21.81%），归母净利润722万元，扭亏为盈；半导体硅片Q1实现收入7.5亿元' WHERE ts_code = '605358.SH' AND sub_category = '半导体硅片';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球晶圆制造溅射靶材市占率第二，3nm制程产品已量产；占收入比：超高纯靶材占营收61.90%；2025年报该业务收入：超高纯靶材28.50亿元（+22.13%）；整体营收46.04亿元（+27.72%）' WHERE ts_code = '300666.SZ' AND sub_category = '溅射靶材';
        UPDATE trend_watchlist SET notes = '2025年市占率：钴靶国内市占率100%，高纯金属靶材国内领先；占收入比：薄膜材料（核心为半导体靶材）占营收23.97%；2025年报该业务收入：薄膜材料22.88亿元（靶材收入同比增长50%）；整体营收95.42亿元；2026Q1整体营收：29.57亿元（+60.72%），归母净利润8827万元（+31%）' WHERE ts_code = '600206.SH' AND sub_category = '溅射靶材';
        UPDATE trend_watchlist SET notes = '2025年市占率：CMP抛光垫国内龙头，已进入中芯国际等头部晶圆厂批量供货，打破陶氏化学垄断；占收入比：半导体材料占总营收57%，其中CMP抛光垫占29.8%；2025年报该业务收入：CMP抛光垫10.91亿元（+52.34%）；CMP抛光液+清洗液2.94亿元（+36.84%）；半导体材料合计20.86亿元（+37.3%）；整体营收36.60亿元；2026Q1整体营收：10.2亿元（+23.8%），CMP抛光垫Q1营收3.8亿元（+71.2%），扣非净利润2.4亿元（+75.2%）' WHERE ts_code = '300054.SZ' AND sub_category = 'CMP抛光材料';
        UPDATE trend_watchlist SET notes = '2025年市占率：国产EDA龙头，国内EDA企业中收入体量最大，市场份额稳居本土EDA企业首位；占收入比：EDA软件销售占总营收81.10%；2025年报该业务收入：EDA软件销售10.75亿元（同比-1.63%）；技术服务2.01亿元（+74.93%）；整体营收13.25亿元；2026Q1整体营收：2.57亿元（+9.65%），归母净利润-0.73亿元' WHERE ts_code = '301269.SZ' AND sub_category = 'EDA软件';
        UPDATE trend_watchlist SET notes = '2025年市占率：良率提升方向国内唯一"软件+测试设备"闭环方案提供商，支持4nm工艺良率优化；占收入比：软件开发及授权占营收37.82%，测试设备及配件占61.63%；2025年报该业务收入：软件开发及授权2.78亿元（+75.13%）；测试设备及配件4.53亿元（+17.30%）；整体营收7.35亿元（+34.40%）；2026Q1整体营收：1.05亿元（+58.47%），归母净利润-1072万元（同比减亏）' WHERE ts_code = '301095.SZ' AND sub_category = 'EDA软件';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球第三、国内第一封测龙头，全球市占率约10%；占收入比：集成电路封测为绝对主业（约100%）；2025年报该业务收入：运算电子营收占比21.3%，汽车电子占比9.6%，2.5D/3D封装2025H1收入同比+217%；整体营收388.71亿元；2026Q1整体营收：91.71亿元（-1.76%），归母净利润2.90亿元（+42.74%）' WHERE ts_code = '600584.SH' AND sub_category = '先进封装（封测）';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球第四（仅次于长电），国内第二；占收入比：集成电路封装测试占营收97.59%；2025年报该业务收入：集成电路封装测试272.48亿元（+16.92%）；整体营收279.21亿元（+16.92%），归母净利润12.19亿元（+79.86%），均创历史新高；2026Q1整体营收：74.82亿元（+22.80%），归母净利润3.29亿元（+224.55%）' WHERE ts_code = '002156.SZ' AND sub_category = '先进封装（封测）';
        UPDATE trend_watchlist SET notes = '2025年市占率：半导体测试板全球市占率约15%，全球排名前三；占收入比：半导体测试板占营收3.33%，IC封装基板占23.22%，PCB占68.07%；2025年报该业务收入：半导体测试板2.39亿元；IC封装基板16.7亿元（+~50%）；PCB 48.97亿元；整体营收71.95亿元（+23.68%）；2026Q1整体营收：18.18亿元（+15.10%），归母净利润同比扭亏' WHERE ts_code = '002436.SZ' AND sub_category = '测试板';
        UPDATE trend_watchlist SET notes = '2025年市占率：800G光模块市占率超40%，全球第一（LightCounting 2025）；占收入比：光通信收发模块占营收97.95%；2025年报该业务收入：光通信收发模块374.57亿元（+63.67%）；整体营收382.40亿元（+60.25%），归母净利润107.97亿元（+108.78%）；2026Q1整体营收：194.96亿元（+192.12%），归母净利润57.35亿元（+262.28%）' WHERE ts_code = '300308.SZ' AND sub_category = '光模块';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球光模块市占率约20%-23%，国内第二；占收入比：光互联产品占营收99.72%；2025年报该业务收入：光互联产品247.71亿元（+188.07%）；整体营收248.42亿元（+187.29%），归母净利润95.32亿元（+235.89%）；2026Q1整体营收：83.38亿元（+105.76%），归母净利润27.80亿元（+76.80%）' WHERE ts_code = '300502.SZ' AND sub_category = '光模块';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球光器件行业第四位，市场份额5.9%（Omdia 2025.4Q-2026.3Q）；占收入比：数据与接入产品占营收70.94%；2025年报该业务收入：数据与接入产品84.63亿元（+65.89%）；整体营收119.29亿元（+44.20%），归母净利润9.46亿元（+43.10%）；2026Q1整体营收：27.73亿元（+24.79%），归母净利润2.4亿元（+59.76%）' WHERE ts_code = '002281.SZ' AND sub_category = '光器件';
        UPDATE trend_watchlist SET notes = '2025年市占率：CPO光接口组件全球市占率约70%（主要来自无源光器件），英伟达CPO光器件金牌供应商；占收入比：光互连元器件占营收98.43%；2025年报该业务收入：有源光器件29.98亿元（+81.11%）；无源光器件20.84亿元（+32.23%）；整体营收51.63亿元（+58.79%），归母净利润20.17亿元（+50.15%）；2026Q1整体营收：13.30亿元，归母净利润保持增长' WHERE ts_code = '300394.SZ' AND sub_category = '光器件';
        UPDATE trend_watchlist SET notes = '2025年市占率：中国企业网交换机36.1%（第一），数据中心交换机33.1%（第二），推出全球首款单芯片800G CPO硅光交换机；占收入比：ICT基础设施与服务占营收79.43%；2025年报该业务收入：ICT基础设施与服务768.47亿元；整体营收967.48亿元（+22.43%）；2026Q1整体营收：279.85亿元（同比高增），归母净利润9.61亿元' WHERE ts_code = '000938.SZ' AND sub_category = 'CPO交换机';
        UPDATE trend_watchlist SET notes = '2025年市占率：数据中心交换机国内第三（互联网行业第一），200G/400G市占率第一；占收入比：数据中心交换机业务为绝对主业（2025H1占比53.2%）；2025年报该业务收入：整体营收143.16亿元（+22.37%），归母净利润6.96亿元（+21.30%）；2026Q1整体营收：29.99亿元' WHERE ts_code = '301165.SZ' AND sub_category = 'CPO交换机';
        UPDATE trend_watchlist SET notes = '2025年市占率：硅光封装设备市占率超80%（子公司ficonTEC），呈垄断地位；占收入比：光电子及半导体封测设备占营收46.23%；2025年报该业务收入：光电子及半导体封测设备4.39亿元；光伏设备4.33亿元；整体营收约9.50亿元（-14.14%）；2026Q1整体营收：1.64亿元（+69.33%），订单兑现弹性强' WHERE ts_code = '300757.SZ' AND sub_category = '封装/耦合设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球PCB龙头，营收规模全球第一，高端HDI及SLP市占率超30%；占收入比：通讯用板64.98%+消费电子及计算机用板28.83%；2025年报该业务收入：通讯用板254.37亿元+消费电子及计算机用板112.87亿元；整体营收391.47亿元（+11.4%），归母净利润37.38亿元；2026Q1整体营收：79.86亿元（-1.25%），归母净利润4.63亿元（-5.21%）' WHERE ts_code = '002938.SZ' AND sub_category = '消费电子/FPC';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球PCB销售额排名第三（32.89亿美元），FPC全球前三，苹果核心FPC供应商；占收入比：电子电路产品（含PCB）占63.85%；2025年报该业务收入：电子电路产品256.2亿元；整体营收401.25亿元（+9.12%），归母净利润13.86亿元（+27.67%）；2026Q1整体营收：131.4亿元（同比高增）' WHERE ts_code = '002384.SZ' AND sub_category = '消费电子/FPC';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内唯一能量产Intel服务器认证PCB的企业，华为/中兴5G核心供应商；封装基板国内第一；占收入比：PCB占60.72%，封装基板占17.54%；2025年报该业务收入：PCB 143.59亿元（+36.84%，毛利率35.53%）；封装基板41.48亿元；整体营收236.47亿元（+32.05%），归母净利润32.76亿元（+74.47%）；2026Q1整体营收：65.96亿元（+37.90%），归母净利润8.50亿元（+73.01%）' WHERE ts_code = '002916.SZ' AND sub_category = '通信/服务器PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：英伟达GPU板主力供应商，数据中心交换机板全球份额超15%；占收入比：企业通讯市场板占约77%；2025年报该业务收入：AI服务器+HPC 30.06亿元；交换机+路由81.69亿元；整体营收189.45亿元（+42%），归母净利润38.22亿元（+47.74%）；2026Q1整体营收：62.14亿元（+53.91%），归母净利润12.42亿元（+62.9%）' WHERE ts_code = '002463.SZ' AND sub_category = '通信/服务器PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球第一大汽车PCB供应商（灼识咨询），全球前十大Tier1汽车供应商中7家为客户；占收入比：印制电路板占营收93.89%；2025年报该业务收入：印制电路板143.73亿元；整体营收153.08亿元（+20.92%），归母净利润12.31亿元；2026Q1整体营收：33.4亿元（+21.9%）' WHERE ts_code = '603228.SH' AND sub_category = '汽车电子PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：特斯拉PCB最大供应商，自动驾驶雷达板技术领先；占收入比：印制电路板占营收92.49%；2025年报该业务收入：印制电路板51.58亿元；整体营收55.77亿元（+11.05%），归母净利润6.84亿元；2026Q1整体营收：13.22亿元（+8.63%），归母净利润0.37亿元（-79.63%）' WHERE ts_code = '603920.SH' AND sub_category = '汽车电子PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：FC-BGA载板国内第一，封装基板技术国内领先；占收入比：封装基板占17.54%；2025年报该业务收入：封装基板41.48亿元；整体营收236.47亿元（+32.05%）；2026Q1整体营收：65.96亿元（+37.90%）' WHERE ts_code = '002916.SZ' AND sub_category = 'IC封装基板';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内唯一ABF载板试产企业，BT载板量产（用于存储芯片），获大基金二期投资；占收入比：IC封装基板占23.22%；2025年报该业务收入：IC封装基板16.7亿元（+~50%）；整体营收71.95亿元（+23.68%）；2026Q1整体营收：18.18亿元（+15.10%）' WHERE ts_code = '002436.SZ' AND sub_category = 'IC封装基板';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内最大覆铜板供应商，自主高频高速CCL打破海外罗杰斯垄断；占收入比：CCL为绝对主业；2025年报该业务收入：CCL收入约150-160亿元（预计2026年超210亿元）；整体营收284.31亿元（+39.45%），归母净利润33.34亿元（+91.75%）；2026Q1整体营收：81.41亿元（+45%），归母净利润11.58亿元（+105%）' WHERE ts_code = '600183.SH' AND sub_category = '覆铜板（CCL）';
        UPDATE trend_watchlist SET notes = '2025年市占率：英伟达/AMD显卡板核心供应商，显卡板全球份额超25%；占收入比：PCB为绝对主业（~100%）' WHERE ts_code = '300476.SZ' AND sub_category = '显卡/新能源PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：服务器板国内份额前三，高速板支持112Gbps量产，绑定亚马逊/微软等云计算巨头；占收入比：PCB为绝对主业' WHERE ts_code = '002913.SZ' AND sub_category = '显卡/新能源PCB';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内磷酸铁锂出货量市占率约29.8%-30%，连续五年第一（中国出货量约394.4万吨，公司超100万吨）；占收入比：正极材料为绝对主业（~100%）' WHERE ts_code = '301358.SZ' AND sub_category = '磷酸铁锂正极';
        UPDATE trend_watchlist SET notes = '2025年市占率：磷酸铁锂出货量行业前列，磷酸锰铁锂（LMFP）技术储备深厚，深度绑定宁德时代；占收入比：正极材料为绝对主业' WHERE ts_code = '300769.SZ' AND sub_category = '磷酸铁锂正极';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球唯一量产Ni≥95%超高镍单晶正极企业，适配全固态电池，供货赣锋锂电、清陶能源；占收入比：正极材料为绝对主业' WHERE ts_code = '300073.SZ' AND sub_category = '三元材料正极';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球负极材料出货量59.5万吨排名第一，硅基负极全球市占率超70%，第六代超高容量产品量产，适配固态电池；占收入比：负极材料为绝对主业' WHERE ts_code = '920185.BJ' AND sub_category = '负极材料';
        UPDATE trend_watchlist SET notes = '2025年市占率：人造石墨负极全球市占率21%（排名第一），宁波4万吨一体化硅基负极基地一期满产；占收入比：负极材料为核心主业，偏光片亦为重要板块' WHERE ts_code = '600884.SH' AND sub_category = '负极材料';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球电解液绝对龙头，出货量72万吨，全球市占率32.2%，连续十年全球第一；LiFSI新型锂盐产能全球第一；占收入比：电解液为绝对主业' WHERE ts_code = '002709.SZ' AND sub_category = '电解液';
        UPDATE trend_watchlist SET notes = '2025年市占率：2025年电解液全球市占率约13%，添加剂VC/FEC市占率高达40%，海外高端客户营收占比提升至45%；占收入比：电解液为绝对主业' WHERE ts_code = '300037.SZ' AND sub_category = '电解液';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球隔膜产能与出货量双冠，湿法隔膜全球第一，全年出货接近100亿平米；占收入比：隔膜为绝对主业' WHERE ts_code = '002812.SZ' AND sub_category = '隔膜';
        UPDATE trend_watchlist SET notes = '2025年市占率：干法隔膜全球龙头，湿法及涂覆同步突破，海外布局加速（瑞典工厂）；占收入比：隔膜为绝对主业' WHERE ts_code = '300568.SZ' AND sub_category = '隔膜';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内动力电池结构件市占率超50%，全球超30%，深度绑定宁德时代、亿纬锂能；占收入比：锂电池结构件占营收96.66%；2025年报该业务收入：锂电池结构件营收147.05亿元（+28.17%）；整体营收约152亿元；2026Q1整体营收：约35亿元+' WHERE ts_code = '002850.SZ' AND sub_category = '结构件';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球锂电设备市占率约22.4%，全球唯一100%自主知识产权全固态电池整线解决方案企业；占收入比：锂电设备为绝对主业；2025年报该业务收入：2025H1新签订单124亿元（+70%），全年设备收入约150亿元+' WHERE ts_code = '300450.SZ' AND sub_category = '锂电设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内锂电设备第二梯队领先企业，全球锂电设备发展潜力排名前列；占收入比：锂电设备为绝对主业' WHERE ts_code = '300457.SZ' AND sub_category = '锂电设备';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球动力电池市占率约37.9%，储能电池中国市占率超66%，聚焦硫化物路线，凝聚态电池已量产，计划2027年全固态电池小批量生产；占收入比：动力电池系统占约67%，储能电池占约20%；2025年报该业务收入：整体营收8399亿元（+8.94%），归母净利润637.2亿元（+14.53%）' WHERE ts_code = '300750.SZ' AND sub_category = '固态电池（整体）';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球唯一实现硫化物电解质百吨级量产企业，全固态电池能量密度突破500Wh/kg，首款500Wh/kg级10Ah产品已送样头部车企测试；占收入比：锂化合物为核心主业，固态电池处于产业化早期；2025年报该业务收入：整体营收230.82亿元（+22.08%），归母净利润16.13亿元（+177.77%）' WHERE ts_code = '002460.SZ' AND sub_category = '固态电池（整体）';
        UPDATE trend_watchlist SET notes = '2025年市占率：百吨级量产，成本800元/公斤低于国际水平，规划2025年产能占全球15%；占收入比：占整体营收较小（产业化早期）' WHERE ts_code = '002460.SZ' AND sub_category = '硫化物电解质';
        UPDATE trend_watchlist SET notes = '2025年市占率：硫化物前驱体全球市占率超60%，开发硫化物/聚合物复合电解质，成本较日企低40%；占收入比：占比较小' WHERE ts_code = '002709.SZ' AND sub_category = '硫化物电解质';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内唯一实现LLZO氧化物电解质吨级量产企业，良品率超98%，供货比亚迪刀片固态电池项目，2025年产能计划扩至2000吨/年；占收入比：新材料业务占比持续提升' WHERE ts_code = '603200.SH' AND sub_category = '氧化物电解质';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球最大氧化锆供应商（市占率超50%），高纯度纳米氧化锆产能达1万吨/年，供货清陶能源等头部企业；占收入比：氧化锆为绝对主业' WHERE ts_code = '002167.SZ' AND sub_category = '氧化物电解质';
        UPDATE trend_watchlist SET notes = '2025年市占率：开发PI基复合电解质膜，2025年规划产能2亿平米，参股江苏三合推进半固态电池商业化；占收入比：固态电池隔膜处于导入期' WHERE ts_code = '002812.SZ' AND sub_category = '固态电池隔膜';
        UPDATE trend_watchlist SET notes = '2025年市占率：参股新源邦拥有氧化物电解质百吨级产能和十吨级出货，硫化物电解质预计2025年有吨级出货；占收入比：固态业务占比尚小' WHERE ts_code = '300568.SZ' AND sub_category = '固态电池隔膜';
        UPDATE trend_watchlist SET notes = '2025年市占率：新签风机订单29.2GW全国第一，新增装机29.3GW全球第一，海上风电新增装机占比37.6%行业居首；占收入比：风机及零部件为绝对主业；2025年报该业务收入：整体营收776.97亿元（+9.38%）' WHERE ts_code = '002202.SZ' AND sub_category = '风电整机';
        UPDATE trend_watchlist SET notes = '2025年市占率：新签风机订单25.7GW全国第二，与金风、远景前三家合计市占率超50%；占收入比：风机为绝对主业' WHERE ts_code = '300772.SZ' AND sub_category = '风电整机';
        UPDATE trend_watchlist SET notes = '2025年市占率：央企背景，风电叶片国内核心供应商，玻纤/风电/隔膜多领域协同；占收入比：风电叶片为主要板块之一' WHERE ts_code = '002080.SZ' AND sub_category = '风电叶片';
        UPDATE trend_watchlist SET notes = '2025年市占率：中国中车旗下，风电叶片业务量位居行业前列；占收入比：风电叶片为重要板块' WHERE ts_code = '600458.SH' AND sub_category = '风电叶片';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球储能系统出货稳居前二（交流侧2025Q1全球第一），国内储能系统出货量TOP10；占收入比：光伏逆变器+储能系统为两大主业；2025年报该业务收入：整体营收891.84亿元（+14.55%），归母净利润约110亿元+' WHERE ts_code = '300274.SZ' AND sub_category = '储能系统集成商';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球储能系统出货量超60GWh，市占率约13%，全球储能集成商排名第一，自供电芯一体化布局优势显著；占收入比：储能业务占比持续提升；2025年报该业务收入：整体营收7771亿元（+29.02%），归母净利润402.54亿元（+34.00%）' WHERE ts_code = '002594.SZ' AND sub_category = '储能系统集成商';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内已投运电站TOP5电池厂首位，装机能量占比超66%，全球储能电池出货量连续多年稳居第一；占收入比：储能电池系统占营收约20%；2025年报该业务收入：储能电池出货量超240GWh（全球第一），储能收入约1680亿元' WHERE ts_code = '300750.SZ' AND sub_category = '储能电池';
        UPDATE trend_watchlist SET notes = '2025年市占率：国内已投运电站TOP5电池厂第二，大圆柱电池及储能业务增长强劲；占收入比：储能电池业务占比快速提升' WHERE ts_code = '300014.SZ' AND sub_category = '储能电池';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球锂业龙头，掌控Goulamina锂辉石矿100%股权，覆盖卤水提锂、矿石提锂和回收提锂全路线；占收入比：锂化合物为核心主业；2025年报该业务收入：整体营收230.82亿元（+22.08%），归母净利润16.13亿元（+177.77%）' WHERE ts_code = '002460.SZ' AND sub_category = '锂矿';
        UPDATE trend_watchlist SET notes = '2025年市占率：控股全球最大固体锂辉石矿之一（西澳格林布什），资源自给率高，电池级氢氧化锂产能全球第一；占收入比：锂化合物为核心主业；2025年报该业务收入：整体营收103.46亿元，归母净利润4.62亿元（同比扭亏）' WHERE ts_code = '002466.SZ' AND sub_category = '锂矿';
        UPDATE trend_watchlist SET notes = '2025年市占率：全产业链（矿山→正极材料），印尼镍钴项目自供率70%+，权益钴产能3.9万吨，宁德时代/LG核心供应商；占收入比：钴产品为重要板块，三元前驱体/正极材料亦为核心；2025年报该业务收入：整体营收810.19亿元（+22.07%），归母净利润45.05亿元（+35.82%）' WHERE ts_code = '603799.SH' AND sub_category = '钴';
        UPDATE trend_watchlist SET notes = '2025年市占率：全球最大钴生产商，刚果（金）资源占优，叠加铜钴钼等多金属资源优势；占收入比：钴为重要板块（铜钴钼多金属）' WHERE ts_code = '603993.SH' AND sub_category = '钴';
        UPDATE trend_watchlist SET notes = '2025年市占率：印尼镍权益资源550万金属吨，2025年镍产能30万吨/年，2026年产能将冲50万吨，业绩弹性显著；占收入比：同钴' WHERE ts_code = '603799.SH' AND sub_category = '镍';
        UPDATE trend_watchlist SET notes = '2025年市占率：镍铁+高冰镍总产能16万吨，镍矿自给率超60%，成本优势突出；占收入比：镍为重要板块' WHERE ts_code = '600711.SH' AND sub_category = '镍';
      `
    },
  {
      // FR-165: 统一决策信号池，承接资讯/AI/短线/趋势/板块等模块的机会和风险信号
      version: 69,
      sql: `
        CREATE TABLE IF NOT EXISTS decision_signals (
          id              INTEGER PRIMARY KEY AUTOINCREMENT,
          source_module   TEXT NOT NULL,
          strategy_key    TEXT NOT NULL,
          ts_code         TEXT,
          stock_name      TEXT,
          concept_code    TEXT,
          concept_name    TEXT,
          signal_type     TEXT NOT NULL CHECK (signal_type IN ('ALERT','OPPORTUNITY','RISK','INFO')),
          direction       TEXT NOT NULL CHECK (direction IN ('BULLISH','BEARISH','NEUTRAL')),
          priority        INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 5),
          score           REAL,
          confidence      REAL,
          title           TEXT NOT NULL,
          summary         TEXT NOT NULL,
          reason_json     TEXT,
          source_ref_json TEXT,
          status          TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW','READ','WATCHING','DISMISSED','EXPIRED')),
          dedup_key       TEXT NOT NULL,
          signal_time     INTEGER NOT NULL,
          expire_at       INTEGER,
          created_at      INTEGER NOT NULL,
          updated_at      INTEGER NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS idx_decision_signals_dedup
          ON decision_signals (dedup_key);
        CREATE INDEX IF NOT EXISTS idx_decision_signals_time
          ON decision_signals (signal_time DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_signals_status
          ON decision_signals (status, priority, signal_time DESC);
        CREATE INDEX IF NOT EXISTS idx_decision_signals_stock
          ON decision_signals (ts_code, signal_time DESC);
      `
    },
  {
      // FR-167: 今日看板 Windows 原生通知设置
      version: 70,
      sql: `
        ALTER TABLE app_settings ADD COLUMN decision_notify_windows_enabled INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE app_settings ADD COLUMN decision_notify_min_priority INTEGER NOT NULL DEFAULT 4;
      `
    },
  {
      // FR-168: 持仓批量 AI 预测 — 持仓股票列表
      version: 71,
      sql: `
        CREATE TABLE IF NOT EXISTS portfolio_stocks (
          ts_code    TEXT NOT NULL PRIMARY KEY,
          stock_name TEXT NOT NULL DEFAULT '',
          added_at   INTEGER NOT NULL
        );
      `
    },
  {
      // FR-171: 产业链传导分析 — 边关系表 + 设置列
      version: 72,
      sql: `
        CREATE TABLE IF NOT EXISTS supply_chain_edges (
          id                INTEGER PRIMARY KEY AUTOINCREMENT,
          upstream_concept  TEXT    NOT NULL,
          downstream_concept TEXT   NOT NULL,
          relation_label    TEXT    NOT NULL DEFAULT '传导至',
          chain_group       TEXT    NOT NULL DEFAULT '通用',
          sort_order        INTEGER NOT NULL DEFAULT 0,
          is_enabled        INTEGER NOT NULL DEFAULT 1,
          UNIQUE(upstream_concept, downstream_concept)
        );
        CREATE INDEX IF NOT EXISTS idx_supply_chain_edges_group ON supply_chain_edges(chain_group);
        ALTER TABLE app_settings ADD COLUMN supply_chain_llm_fallback INTEGER NOT NULL DEFAULT 0;
      `
    },
  {
      // FR-174: 预测追问重算 — 记录来源预测和用户补充信息
      version: 73,
      sql: `
        ALTER TABLE trend_forecasts ADD COLUMN parentForecastId INTEGER DEFAULT NULL;
        ALTER TABLE trend_forecasts ADD COLUMN userFeedback TEXT DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_trend_forecasts_parent
          ON trend_forecasts (parentForecastId);
      `
    },
  {
      // FR-179: 我的持仓 — 用户手填持仓成本价
      version: 74,
      sql: `
        ALTER TABLE portfolio_stocks ADD COLUMN cost_price REAL DEFAULT NULL;
      `
    },
  {
      // FR-183: AI 厂商配置 — 最大输出 Tokens
      version: 75,
      sql: `
        ALTER TABLE provider_configs ADD COLUMN maxTokens INTEGER DEFAULT NULL;
      `
    },
  {
      // FR-186: 筹码松动结果按计算模式隔离，并记录空值原因
      version: 76,
      sql: `
        ALTER TABLE chip_monitor_results ADD COLUMN mode TEXT NOT NULL DEFAULT 'relative';
        ALTER TABLE chip_monitor_results ADD COLUMN loosening_1d_reason TEXT DEFAULT NULL;
        ALTER TABLE chip_monitor_results ADD COLUMN loosening_3d_reason TEXT DEFAULT NULL;
        ALTER TABLE chip_monitor_results ADD COLUMN loosening_5d_reason TEXT DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_cmr_mode_trade_date ON chip_monitor_results(mode, trade_date DESC);
      `
    },
  {
      // FR-187: 预测记录目标日期，用于按实际预测交易日分组
      version: 77,
      sql: `
        ALTER TABLE trend_forecasts ADD COLUMN targetDate TEXT DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_trend_forecasts_target
          ON trend_forecasts (stockCode, targetDate DESC, createdAt DESC);
      `
    },
  {
      // FR-188: 预测准确率增强闭环 — 输入快照、误差归因和用户样本标签
      version: 78,
      sql: `
        ALTER TABLE trend_forecasts ADD COLUMN inputSnapshot TEXT DEFAULT NULL;
        ALTER TABLE trend_forecasts ADD COLUMN errorAnalysis TEXT DEFAULT NULL;
        ALTER TABLE trend_forecasts ADD COLUMN userOutcomeTag TEXT DEFAULT NULL;
        ALTER TABLE trend_forecasts ADD COLUMN userOutcomeNote TEXT DEFAULT NULL;
        ALTER TABLE trend_forecasts ADD COLUMN userOutcomeUpdatedAt INTEGER DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_trend_forecasts_outcome
          ON trend_forecasts (userOutcomeTag, createdAt DESC);
      `
    },
  {
      // FR-190: 统一信号生命周期与处置闭环
      version: 79,
      sql: `
        ALTER TABLE decision_signals ADD COLUMN first_seen_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN last_seen_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN occurrence_count INTEGER NOT NULL DEFAULT 1;
        ALTER TABLE decision_signals ADD COLUMN acknowledged_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN watched_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN dismissed_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN resolved_at INTEGER DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN resolution TEXT DEFAULT NULL;
        ALTER TABLE decision_signals ADD COLUMN resolution_note TEXT DEFAULT NULL;
        UPDATE decision_signals
        SET first_seen_at = COALESCE(first_seen_at, created_at),
            last_seen_at = COALESCE(last_seen_at, signal_time),
            occurrence_count = CASE WHEN occurrence_count < 1 THEN 1 ELSE occurrence_count END;
        CREATE TABLE IF NOT EXISTS decision_signal_events (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          signal_id    INTEGER NOT NULL,
          event_type   TEXT NOT NULL,
          from_status  TEXT DEFAULT NULL,
          to_status    TEXT DEFAULT NULL,
          resolution   TEXT DEFAULT NULL,
          reason       TEXT DEFAULT NULL,
          note         TEXT DEFAULT NULL,
          created_at   INTEGER NOT NULL,
          FOREIGN KEY(signal_id) REFERENCES decision_signals(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_decision_signal_events_signal
          ON decision_signal_events (signal_id, created_at ASC, id ASC);
        CREATE INDEX IF NOT EXISTS idx_decision_signals_resolution
          ON decision_signals (resolution, resolved_at DESC);
      `
    },
  {
      // FR-207: 个性选股 AI 逐票归因解读缓存
      version: 80,
      sql: `
        CREATE TABLE IF NOT EXISTS screener_insights (
          id                 INTEGER PRIMARY KEY AUTOINCREMENT,
          trade_date          TEXT NOT NULL,
          ts_code             TEXT NOT NULL,
          stock_name          TEXT DEFAULT NULL,
          evidence_hash       TEXT NOT NULL,
          evidence_json       TEXT NOT NULL,
          insight_json        TEXT NOT NULL,
          provider            TEXT DEFAULT NULL,
          model               TEXT DEFAULT NULL,
          usage_json          TEXT DEFAULT NULL,
          finish_reason       TEXT DEFAULT NULL,
          compliance_blocked  INTEGER NOT NULL DEFAULT 0,
          created_at          INTEGER NOT NULL,
          updated_at          INTEGER NOT NULL,
          UNIQUE(trade_date, ts_code, evidence_hash)
        );
        CREATE INDEX IF NOT EXISTS idx_screener_insights_trade_date
          ON screener_insights (trade_date DESC, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_screener_insights_stock
          ON screener_insights (ts_code, trade_date DESC, updated_at DESC);
      `
    },
  {
      // FR-208/FR-210: 个性选股白盒排序配置
      version: 81,
      sql: `
        CREATE TABLE IF NOT EXISTS screener_rank_config (
          id                      INTEGER PRIMARY KEY CHECK (id = 1),
          weights_json            TEXT NOT NULL,
          tie_breaker             TEXT NOT NULL DEFAULT 'pctChg',
          normalize_enabled       INTEGER NOT NULL DEFAULT 0,
          normalization_caps_json TEXT NOT NULL,
          updated_at              INTEGER NOT NULL
        );
        INSERT OR IGNORE INTO screener_rank_config
          (id, weights_json, tie_breaker, normalize_enabled, normalization_caps_json, updated_at)
        VALUES (
          1,
          '{"crossUp":1,"volAmplified":1,"bullTrend":1,"macdBull":1,"hasTurnover":1,"moneyInflow":0}',
          'pctChg',
          0,
          '{"volAmplified":3,"macdBull":0.08,"hasTurnover":8,"moneyInflow":5}',
          strftime('%s','now') * 1000
        );
      `
    },
  {
      // FR-209: Tushare moneyflow 个股资金流向缓存，金额统一为元
      version: 82,
      sql: `
        CREATE TABLE IF NOT EXISTS stock_moneyflow_daily (
          ts_code          TEXT NOT NULL,
          trade_date       TEXT NOT NULL,
          buy_sm_vol       REAL,
          buy_sm_amount    REAL,
          sell_sm_vol      REAL,
          sell_sm_amount   REAL,
          buy_md_vol       REAL,
          buy_md_amount    REAL,
          sell_md_vol      REAL,
          sell_md_amount   REAL,
          buy_lg_vol       REAL,
          buy_lg_amount    REAL,
          sell_lg_vol      REAL,
          sell_lg_amount   REAL,
          buy_elg_vol      REAL,
          buy_elg_amount   REAL,
          sell_elg_vol     REAL,
          sell_elg_amount  REAL,
          net_mf_vol       REAL,
          net_mf_amount    REAL,
          fetched_at       INTEGER NOT NULL,
          PRIMARY KEY (ts_code, trade_date)
        );
        CREATE INDEX IF NOT EXISTS idx_stock_moneyflow_trade_date
          ON stock_moneyflow_daily (trade_date);
      `
    },
  {
      // FR-208~FR-210: 选股结果持久化排序解释和资金摘要
      version: 83,
      sql: `
        ALTER TABLE stock_screener_results ADD COLUMN rank_score REAL DEFAULT 0;
        ALTER TABLE stock_screener_results ADD COLUMN rank_breakdown_json TEXT DEFAULT NULL;
        ALTER TABLE stock_screener_results ADD COLUMN moneyflow_json TEXT DEFAULT NULL;
        ALTER TABLE stock_screener_results ADD COLUMN signal_strength_json TEXT DEFAULT NULL;
        CREATE INDEX IF NOT EXISTS idx_screener_rank_score
          ON stock_screener_results (trade_date, rank_score DESC);
      `
    },
  {
      // FR-186 修复: SQLite ALTER ADD COLUMN 无法修改主键, 需要重建表让 mode 真正参与唯一约束
      version: 84,
      sql: `
        CREATE TABLE IF NOT EXISTS chip_monitor_results_new (
          ts_code              TEXT NOT NULL,
          trade_date           TEXT NOT NULL,
          mode                 TEXT NOT NULL DEFAULT 'relative',
          bottom_pct           REAL,
          bottom_avg_cost      REAL,
          loosening_1d         REAL,
          loosening_3d         REAL,
          loosening_5d         REAL,
          updated_at           INTEGER NOT NULL,
          loosening_1d_reason  TEXT DEFAULT NULL,
          loosening_3d_reason  TEXT DEFAULT NULL,
          loosening_5d_reason  TEXT DEFAULT NULL,
          PRIMARY KEY (ts_code, trade_date, mode)
        );
        INSERT OR REPLACE INTO chip_monitor_results_new
          (ts_code, trade_date, mode, bottom_pct, bottom_avg_cost,
           loosening_1d, loosening_3d, loosening_5d, updated_at,
           loosening_1d_reason, loosening_3d_reason, loosening_5d_reason)
        SELECT ts_code,
               trade_date,
               CASE WHEN mode = 'absolute' THEN 'absolute' ELSE 'relative' END,
               bottom_pct,
               bottom_avg_cost,
               loosening_1d,
               loosening_3d,
               loosening_5d,
               updated_at,
               loosening_1d_reason,
               loosening_3d_reason,
               loosening_5d_reason
        FROM chip_monitor_results;
        DROP TABLE IF EXISTS chip_monitor_results;
        ALTER TABLE chip_monitor_results_new RENAME TO chip_monitor_results;
        CREATE INDEX IF NOT EXISTS idx_cmr_ts_code ON chip_monitor_results(ts_code);
        CREATE INDEX IF NOT EXISTS idx_cmr_mode_trade_date ON chip_monitor_results(mode, trade_date DESC);
      `
    },
  {
      // 策略级回测引擎 P1：回测运行记录（param_hash 命中即复用，避免重复计算）
      version: 85,
      sql: `
        CREATE TABLE IF NOT EXISTS strategy_backtest_runs (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          strategy_key  TEXT NOT NULL,
          date_start    TEXT NOT NULL,
          date_end      TEXT NOT NULL,
          plan_json     TEXT NOT NULL,
          param_hash    TEXT NOT NULL,
          report_json   TEXT NOT NULL,
          created_at    INTEGER NOT NULL,
          UNIQUE(param_hash)
        );
        CREATE INDEX IF NOT EXISTS idx_sbr_strategy ON strategy_backtest_runs(strategy_key, created_at DESC);
      `
    },
  {
      // 策略级回测引擎 P1：单笔交易明细（支撑 UI 下钻 + 调试，随 run 级联清理）
      version: 86,
      sql: `
        CREATE TABLE IF NOT EXISTS strategy_backtest_trades (
          run_id        INTEGER NOT NULL,
          ts_code       TEXT NOT NULL,
          entry_date    TEXT,
          entry_price   REAL,
          exit_date     TEXT,
          exit_price    REAL,
          return_pct    REAL,
          exit_reason   TEXT,
          strength      REAL,
          PRIMARY KEY (run_id, ts_code, entry_date)
        );
        CREATE INDEX IF NOT EXISTS idx_sbt_run ON strategy_backtest_trades(run_id);
      `
    },
  {
      // 策略级回测引擎 P1：兼容早期本地 085/086 已应用但字段较少的开发库
      version: 87,
      sql: `
        CREATE TABLE IF NOT EXISTS strategy_backtest_runs_new (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          strategy_key  TEXT NOT NULL,
          date_start    TEXT NOT NULL,
          date_end      TEXT NOT NULL,
          plan_json     TEXT NOT NULL,
          param_hash    TEXT NOT NULL,
          report_json   TEXT NOT NULL,
          status        TEXT NOT NULL DEFAULT 'completed',
          error_message TEXT DEFAULT NULL,
          created_at    INTEGER NOT NULL,
          completed_at  INTEGER DEFAULT NULL,
          UNIQUE(param_hash)
        );
        INSERT OR IGNORE INTO strategy_backtest_runs_new
          (id, strategy_key, date_start, date_end, plan_json, param_hash, report_json, status, error_message, created_at, completed_at)
        SELECT id, strategy_key, date_start, date_end, plan_json, param_hash, report_json,
               'completed', NULL, created_at, created_at
        FROM strategy_backtest_runs;
        DROP TABLE IF EXISTS strategy_backtest_runs;
        ALTER TABLE strategy_backtest_runs_new RENAME TO strategy_backtest_runs;
        CREATE INDEX IF NOT EXISTS idx_sbr_strategy ON strategy_backtest_runs(strategy_key, created_at DESC);
  
        CREATE TABLE IF NOT EXISTS strategy_backtest_trades_new (
          run_id        INTEGER NOT NULL,
          strategy_key  TEXT NOT NULL,
          ts_code       TEXT NOT NULL,
          signal_date   TEXT NOT NULL,
          entry_date    TEXT,
          entry_price   REAL,
          exit_date     TEXT,
          exit_price    REAL,
          gross_return_pct REAL,
          net_return_pct REAL,
          return_pct    REAL,
          exit_reason   TEXT,
          status        TEXT NOT NULL DEFAULT 'executed',
          strength      REAL,
          meta_json     TEXT DEFAULT NULL,
          PRIMARY KEY (run_id, ts_code, signal_date, entry_date)
        );
        INSERT OR IGNORE INTO strategy_backtest_trades_new
          (run_id, strategy_key, ts_code, signal_date, entry_date, entry_price, exit_date, exit_price,
           gross_return_pct, net_return_pct, return_pct, exit_reason, status, strength, meta_json)
        SELECT run_id, '', ts_code, '', entry_date, entry_price, exit_date, exit_price,
               return_pct, return_pct, return_pct, exit_reason,
               CASE WHEN return_pct IS NULL THEN 'data_insufficient' ELSE 'executed' END,
               strength, NULL
        FROM strategy_backtest_trades;
        DROP TABLE IF EXISTS strategy_backtest_trades;
        ALTER TABLE strategy_backtest_trades_new RENAME TO strategy_backtest_trades;
        CREATE INDEX IF NOT EXISTS idx_sbt_run ON strategy_backtest_trades(run_id);
        CREATE INDEX IF NOT EXISTS idx_sbt_strategy_signal ON strategy_backtest_trades(strategy_key, signal_date);
        CREATE INDEX IF NOT EXISTS idx_sbt_ts_code ON strategy_backtest_trades(ts_code);
      `
    },
  {
      // FR-212 条件积木策略引擎 P1：模板、扫描运行和命中证据
      version: 88,
      sql: `
        CREATE TABLE IF NOT EXISTS condition_block_templates (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          template_key  TEXT NOT NULL UNIQUE,
          name          TEXT NOT NULL,
          description   TEXT DEFAULT NULL,
          version       INTEGER NOT NULL DEFAULT 1,
          enabled       INTEGER NOT NULL DEFAULT 1,
          template_json TEXT NOT NULL,
          created_at    INTEGER NOT NULL,
          updated_at    INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_condition_templates_enabled
          ON condition_block_templates(enabled, updated_at DESC);
  
        CREATE TABLE IF NOT EXISTS condition_block_scan_runs (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          template_id       INTEGER NOT NULL,
          template_key      TEXT NOT NULL,
          template_version  INTEGER NOT NULL,
          date_start        TEXT NOT NULL,
          date_end          TEXT NOT NULL,
          scope_json        TEXT NOT NULL,
          param_hash        TEXT NOT NULL,
          status            TEXT NOT NULL DEFAULT 'running',
          error_message     TEXT DEFAULT NULL,
          total_stocks      INTEGER NOT NULL DEFAULT 0,
          matched_count     INTEGER NOT NULL DEFAULT 0,
          summary_json      TEXT DEFAULT NULL,
          created_at        INTEGER NOT NULL,
          completed_at      INTEGER DEFAULT NULL,
          UNIQUE(param_hash)
        );
        CREATE INDEX IF NOT EXISTS idx_condition_scan_template
          ON condition_block_scan_runs(template_key, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_condition_scan_status
          ON condition_block_scan_runs(status, created_at DESC);
  
        CREATE TABLE IF NOT EXISTS condition_block_matches (
          id                INTEGER PRIMARY KEY AUTOINCREMENT,
          run_id            INTEGER NOT NULL,
          template_key      TEXT NOT NULL,
          template_version  INTEGER NOT NULL,
          ts_code           TEXT NOT NULL,
          stock_name        TEXT DEFAULT NULL,
          trade_date        TEXT NOT NULL,
          window_start      TEXT DEFAULT NULL,
          window_end        TEXT DEFAULT NULL,
          total_score       REAL NOT NULL DEFAULT 0,
          data_status       TEXT NOT NULL DEFAULT 'partial',
          evidence_json     TEXT NOT NULL,
          created_at        INTEGER NOT NULL,
          UNIQUE(run_id, ts_code, trade_date, window_start, window_end)
        );
        CREATE INDEX IF NOT EXISTS idx_condition_matches_run
          ON condition_block_matches(run_id, total_score DESC);
        CREATE INDEX IF NOT EXISTS idx_condition_matches_template_date
          ON condition_block_matches(template_key, trade_date DESC, total_score DESC);
        CREATE INDEX IF NOT EXISTS idx_condition_matches_stock
          ON condition_block_matches(ts_code, trade_date DESC);
      `
    },
  {
      // FR-218: 免费分钟基础缓存。5分钟近似数据与 stock_minute_cache 的1分钟精确缓存隔离。
      version: 89,
      sql: `
        CREATE TABLE IF NOT EXISTS free_minute_cache (
          provider_id TEXT NOT NULL,
          ts_code     TEXT NOT NULL,
          trade_date  TEXT NOT NULL,
          granularity TEXT NOT NULL,
          ts_minute   TEXT NOT NULL,
          open        REAL,
          high        REAL,
          low         REAL,
          close       REAL NOT NULL,
          vol         REAL,
          amount      REAL,
          fetched_at  INTEGER NOT NULL,
          PRIMARY KEY (provider_id, ts_code, trade_date, granularity, ts_minute)
        );
        CREATE INDEX IF NOT EXISTS idx_free_minute_cache_lookup
          ON free_minute_cache(provider_id, ts_code, trade_date, granularity);
      `
    },
  {
      // FR-225 P2: 策略实验室统一策略模板与草稿持久化
      version: 90,
      sql: `
        CREATE TABLE IF NOT EXISTS strategy_lab_strategies (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          strategy_key     TEXT NOT NULL UNIQUE,
          name             TEXT NOT NULL,
          description      TEXT DEFAULT NULL,
          source           TEXT NOT NULL CHECK (source IN ('screener','conditionBlocks','custom')),
          status           TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','ready','disabled')),
          enabled          INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
          is_builtin       INTEGER NOT NULL DEFAULT 0 CHECK (is_builtin IN (0,1)),
          version          INTEGER NOT NULL DEFAULT 1,
          rule_draft_json  TEXT NOT NULL,
          run_config_json  TEXT NOT NULL,
          actions_json     TEXT NOT NULL,
          last_run_at      INTEGER DEFAULT NULL,
          created_at       INTEGER NOT NULL,
          updated_at       INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_strategies_source
          ON strategy_lab_strategies(source, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_strategy_lab_strategies_status
          ON strategy_lab_strategies(status, enabled, updated_at DESC);
      `
    }
]
