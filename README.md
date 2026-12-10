<div align="center">

<h1>RT-ResearchFlow</h1>

<p><strong>本地优先的 A 股一体化投研、策略验证与本人确认交易工作台</strong></p>

<p>
  <a href="https://github.com/hzqedison/RT-ResearchFlow/releases/tag/v1.23.0"><img src="https://img.shields.io/badge/Release-v1.23.0-1A73E8?style=flat-square" alt="Release v1.23.0" /></a>
  <img src="https://img.shields.io/badge/Design-Google%20Material%203-1A73E8?style=flat-square" alt="Material Design 3" />
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20(Apple%20Silicon%20%26%20Intel)-34A853?style=flat-square" alt="Windows and macOS" />
  <img src="https://img.shields.io/badge/Cold%20Start-1.24s%20(-67.9%25)-EA4335?style=flat-square" alt="Cold Start 1.24s" />
  <img src="https://img.shields.io/badge/Entry%20Bundle-460KB%20(-79.8%25)-FBBC04?style=flat-square" alt="Entry Bundle 460KB" />
  <img src="https://img.shields.io/badge/License-AGPL--3.0--only-5F6368?style=flat-square" alt="AGPL-3.0-only" />
</p>

<p>
  <a href="#-下载与安装">立即下载</a> ·
  <a href="#-google-material-3-全新界面亮暗双模式">界面预览</a> ·
  <a href="#-实测性能与架构优化">性能对比</a> ·
  <a href="#-模块化架构全景">系统架构</a> ·
  <a href="#-核心工作台能力">核心功能</a> ·
  <a href="docs/data-sources.md">数据源说明</a> ·
  <a href="docs/trading.md">交易说明</a>
</p>

</div>

---

## 为什么选择 RT-ResearchFlow？

市面上的投研工具往往割裂在行情软件、资讯客户端、聊天 AI、Excel 笔记和券商端之间。**RT-ResearchFlow** 把**多源行情、资讯情报、AI 证据研究、短/长线策略验证、账户账本与本人确认的交易执行**收束到同一款本地桌面应用中，全部核心数据默认存放在本机 SQLite：

- **免 Key 开箱体验**：默认即可使用腾讯、东方财富、新浪公开源查看个股日线、免费涨停池与短线规则选股；需要专业接口时再在「配置中心 → 数据源」随时绑定并验证 Tushare Token。
- **Google Material Design 3 视觉体系**：全新重构的亮/暗双模式视觉语言，采用柔和 Tonal Surface 分层、Google Blue 胶囊导航与克制排版，告别刺眼赛博风与色温撕裂，长时间盯盘与深度阅读更舒适。
- **极致轻快的桌面端性能**：通过首屏按需懒加载、短线 9 子工作台裂解、Zustand 精准订阅与 ECharts 按需注册，实测**冷启动提速 67.9%（1.24s 可交互）**、**首屏 JS 体积直降 79.8%**。
- **判断留痕、执行可控**：策略信号不自动触发下单；所有真实委托均须本人确认与系统二次确认；AI 结论区分事实证据与推断，支持回访与日/周复盘。

---

## 🎨 Google Material 3 全新界面（亮/暗双模式）

全新设计系统统一了全站 260+ 组件的色彩令牌、圆角规范与暗色中性炭灰阶（`#131314` / `#1E1F20` / `#282A2C`），支持一键瞬切亮色与暗色模式，以及导航栏展开/收起双形态。

### 今日看板（Portfolio Command）—— 亮色 vs 暗色

| Material Light（亮色模式） | Material Dark（暗色模式） |
| :---: | :---: |
| ![今日看板亮色模式](docs/screenshots/google-ui-decision-light.png) | ![今日看板暗色模式](docs/screenshots/google-ui-decision-dark.png) |

### 资讯情报台（News Intelligence）—— 展开三栏 vs 收起极简暗色

| 三栏联动工作台（亮色） | 折叠导航极简视野（暗色） |
| :---: | :---: |
| ![资讯情报台亮色](docs/screenshots/google-ui-feed-light.png) | ![资讯情报台暗色折叠导航](docs/screenshots/google-ui-feed-dark.png) |

### 专业投研与配置工作台

| 个股 K 线、均线/布林带与 SMC 分析 | 短线早盘集合竞价与多策略矩阵 |
| :---: | :---: |
| ![个股走势图](docs/screenshots/google-ui-stock-chart.png) | ![短线策略工作台](docs/screenshots/google-ui-short-term.png) |

<details open>
<summary><strong>配置中心：Tushare Key 显式绑定验证与多数据源路由</strong></summary>

![多数据源与凭证配置](docs/screenshots/google-ui-datasource-config.png)

</details>

---

## ⚡ 实测性能与架构优化

在隔离环境下的实机 Electron 运行基准测试与生产构建分析中，架构重构与性能优化取得了可量化的显著提升：

### 1. 运行时性能与包体积对比（实机实测）

| 性能维度 | 重构优化前 | 重构优化后 | 提升幅度 | 核心优化手段 |
| :--- | :---: | :---: | :---: | :--- |
| **冷启动至今日看板可交互** | `3,850 ms` | **`1,237 ms`** | **提速 67.9%** | 首屏解耦重型抽屉与 Mermaid/Chart 依赖，减少同步解析阻塞 |
| **首屏入口 JS 体积** | `2,295 KB` | **`460 KB`** | **瘦身 79.8%** | `App.tsx` 非首屏弹窗/配置抽屉/资讯页全量 `React.lazy()` |
| **短线策略入口 Chunk** | `822 KB`（单体） | **按需拆分为 9 块（56~205 KB）** | **首开负载 -75%** | `ShortTermStrategy` 9 大子工作台独立异步分包 |
| **ECharts 图表 Chunk** | `2,670 KB`（整包） | **`1,584 KB`** | **直降 40.7%** | 抽离 `LeanECharts`，改用 `echarts/core` 按需注册图表组件 |
| **渲染进程 Total JS Heap** | `17.4 MB` | **`12.1 MB`** | **降低 30.5%** | 消除冗余首屏驻留对象与整包图表内存 |
| **Zustand 无 Selector 全量订阅** | `15 处` | **`0 处`** | **彻底清零** | 全面引入 `useShallow` 精准订阅，阻断云图/扫描高频跨树重渲染 |
| **生产渲染器构建耗时** | `33.99 s` | **`19.27 s`** | **提速 43.3%** | 模块依赖树清晰化与按需分包 |

> 测试条件：Windows x64 本机隔离临时 `userData` 目录、Electron 41 生产构建包（`out/main/index.js`）、`1680×960` 视口实测，`0` 条 console error、`0` 条 page error、零视口裁切。

### 2. 核心代码架构重构对比（消除 God Files）

针对历史迭代累积的巨型单体文件，完成了前后端核心骨架的模块化拆解，同时 **100% 保持外部接口签名与 137 个 SQLite 迁移向后兼容**：

| 核心模块 | 重构前行数 | 重构后入口行数 | 重构后清晰边界 |
| :--- | :---: | :---: | :--- |
| **数据库迁移引擎 (`db.ts`)** | `4,703 行` | **`59 行`** | 拆分为 `migrations/` 4 个版本演进段 + 统一执行器（137 个迁移全绿通过） |
| **Preload 安全桥 (`preload/index.ts`)** | `4,210 行` | **`15 行`** | 拆分为 `types.ts` + 5 大业务域 API 模块（`system` / `briefing` / `aiResearch` / `marketData` / `strategyTrading`） |
| **全局状态管理 (`appStore.ts`)** | `1,285 行` | **`35 行`** | 按领域拆分为 5 个独立 Zustand Slice，避免跨模块耦合 |
| **应用根壳层 (`App.tsx`)** | `1,355 行` | **`662 行`** | 抽离 `NavigationRail`、`FeedWorkbench`、`IndustryResearchTaskBanner`、`useInitializationFlow` |
| **主进程入口 (`main/index.ts`)** | `607 行` | **`484 行`** | 抽离 `bootstrap/ipcRegistry.ts`（37 组 IPC 域注册）与 `bootstrap/lifecycleRegistry.ts`（优雅停机排空） |

---

## 🏗️ 模块化架构全景

```mermaid
flowchart TB
  subgraph Renderer["渲染进程 · React 18 + Google Material 3 + Zustand Slices"]
    Shell["App Shell\nAppTitleBar · NavigationRail · TaskBanner"]
    DS["Google Design System\ngoogle-theme.css · Tailwind Neutral/Blue Tokens · ui/"]
    Store["Zustand Domain Slices (useShallow)\nbriefing · navigation · decision · heatmap · ai"]
    Pages["Lazy Workbenches\n今日看板 · 个股走势 · 长线趋势 · 大盘云图\n短线策略(9子块) · 资讯情报 · AI深度/产业研究"]
    Shell --> Pages
    DS -.统一视觉令牌.-> Shell
    DS -.统一视觉令牌.-> Pages
    Pages <--> Store
  end

  subgraph Preload["安全隔离桥 · electron/preload (contextIsolation + sandbox)"]
    Bridge["5 Domain API Modules\nsystem · briefing · aiResearch · marketData · strategyTrading"]
  end

  subgraph Main["主进程 · Electron 41 + SQLite WAL"]
    Bootstrap["Bootstrap Registries\nipcRegistry (37 域) · lifecycleRegistry (优雅排空)"]
    Services["核心业务服务\n多源行情路由 · AI 研究引擎 · 策略回测 · 盘前推演 · Mac 同花顺桥接"]
    DB["SQLite WAL + Modular Migrations\nv001~v137 分段迁移 · 本地加密凭证"]
    Bootstrap --> Services
    Services <--> DB
  end

  Renderer <-->|window.api 受信任 IPC| Preload
  Preload <-->|ipcMain / trustedIpc| Main
```

---

## 📦 下载与安装

<!-- CURRENT-RELEASE-START -->
## 当前正式版本：1.24

同一产品，按系统和芯片选择安装包；无需再解压源码压缩包。

- [Windows x64 安装包](https://github.com/hzqedison/RT-ResearchFlow/releases/download/v1.24.0/RT-ResearchFlow-Setup-1.24.0-x64.exe)
- [Mac Apple Silicon 安装包](https://github.com/hzqedison/RT-ResearchFlow/releases/download/v1.24.0/RT-ResearchFlow-macOS-1.24.0-arm64.dmg)
- [Mac Intel 安装包](https://github.com/hzqedison/RT-ResearchFlow/releases/download/v1.24.0/RT-ResearchFlow-macOS-1.24.0-x64.dmg)

[发布说明与验收范围](https://github.com/hzqedison/RT-ResearchFlow/releases/tag/v1.24.0) · [对应版本源码](https://github.com/hzqedison/RT-ResearchFlow/tree/v1.24.0)

<details>
<summary>本版本更新与使用限制</summary>

# RT-ResearchFlow 1.24

本版本带来全新的 **Google Material Design 3 界面体系（亮/暗双模式）**、**前后端核心模块化架构重构**，以及**实测冷启动提速 67.9% 与首屏体积暴瘦 79.8%** 的深度性能优化，不改变原有本地数据存储路径、凭证安全边界或本人确认交易规则。

## 更新内容

### 1. Google Material Design 3 全新界面体系
- 引入统一的设计令牌（`google-theme.css`）与可复用基础 UI 组件，全面替换旧版赛博青色与混合风格。
- 统一全站亮色与暗色中性炭灰阶（`#131314` / `#1E1F20` / `#282A2C`）及 Google Blue（`#1A73E8` / `#8AB4F8`）品牌主色，消除暗色模式下的双色温撕裂。
- 重绘应用徽标与 Material Rounded 线性导航图标，升级 56px 动态标题栏、展开/收起双态胶囊导航、配置中心抽屉、消息中心抽屉、资讯筛选卡片与今日看板胶囊筛选器。
- 修复首次启动引导浮层遮挡右上角窗口按钮、收起侧栏横向滚动条与展开态资讯评级按钮换行等细节。

### 2. 运行时性能与包体积深度优化
- **首屏按需瘦身**：将非首屏抽屉、弹窗、配置面板、资讯工作台与 Mermaid/产业链图谱改为 `React.lazy()` 按需加载，首屏入口 JS 由 `2,295 KB` 降至 `460 KB`（**-79.8%**），Windows 实机冷启动至今日看板可交互由 `3,850 ms` 缩短至 `1,237 ms`（**-67.9%**）。
- **短线策略按需分包**：将 `ShortTermStrategy` 内 9 个子工作台拆分为独立懒加载 chunk（56~205 KB），消除首次切换整包解析卡顿。
- **图表引擎按需加载**：封装 `LeanECharts` 改用 `echarts/core` 按需注册图表组件，ECharts chunk 由 `2,670 KB` 降至 `1,584 KB`（**-40.7%**），渲染进程 Total JS Heap 下降 **30.5%**。
- **消除全局无效重渲染**：全面清理 15 处无 selector 的 Zustand 全量订阅，改用 `useShallow` 精准订阅。

### 3. 前后端模块化架构重构（100% 向后兼容）
- **数据库迁移模块化**：将 4,703 行 `db.ts` 中的 137 个 SQLite 迁移拆分为 4 个版本演进段与统一执行器，入口瘦身至 59 行。
- **Preload 安全桥领域化**：将 4,210 行 `preload/index.ts` 拆分为 `types.ts` 与 5 大业务域 API 模块，入口瘦身至 15 行，`window.api` 契约完全保持兼容。
- **状态与主进程治理**：将 1,285 行 `appStore.ts` 拆分为 5 个领域 Slice；抽离 `bootstrap/ipcRegistry.ts`（37 组 IPC 域注册）与 `bootstrap/lifecycleRegistry.ts`（统一后台任务优雅停机排空）。

## 使用与升级说明

1. Windows 与 Mac 同属一款完整投研产品，直接下载对应系统架构安装包覆盖升级，原有数据库、偏好与加密凭证自动保留。
2. 免费公开源（腾讯、东财、新浪日线、免 Key 日历与免费涨停池策略模板）开箱即可体验；需要专业接口时在「配置中心 → 数据源 → Tushare Key 绑定与验证」按需绑定。
3. 可在「配置中心 → 外观」一键切换 Material Light 亮色与 Material Dark 暗色主题。

## 交付与验收边界

- 内部版本为 `1.24.0`，Windows x64、macOS Apple Silicon (`arm64`) 与 macOS Intel (`x64`) 安装包均由 GitHub Actions 原生构建并完成实际安装、启动、PDF/SQLite、凭证/账本/回测持久化、按需扩展及正常退出验收。
- Windows 安装包额外完成默认非系统盘安装、同目录升级保留数据、静默卸载保留数据与共享 Python 未变检查；发布流程直接复用同一批通过校验的二进制字节，不重新编译。
- 隔离验收使用合成夹具与本地受控环境，不代表真实 Tushare 付费权限、i问财 Cookie、Apple 公证或券商实盘成交已验证。历史版本安装包保持公开且不被覆盖。

</details>

以下旧版本说明保留为历史记录；当前下载以上方正式版本为准。开发候选不作为正式发布。
<!-- CURRENT-RELEASE-END -->

---

## 🧭 核心工作台能力

### 1. 多数据源自由路由，不把基础体验锁死在单一 Token
- 个股日线支持 **Tushare、腾讯财经、东方财富、新浪、通达信、AKShare** 多选与优先级排序，按顺序自动回退。
- **免费即可上手**：腾讯/东财/新浪日线、免 Key 官方交易日历、免费涨停池与短线规则模板均无需先购付费 Token。
- **显式凭证管理**：`配置中心 → 数据源 → 顶部「Tushare Key 绑定与验证」` 始终保留，区分「未绑定 / 已保存未验证 / 验证通过 / 权限受限」，绝不把保存 Key 误报为全接口可用。
- **按需 Python 扩展**：安装包不强捆庞大的 Python 依赖，仅在启用 AKShare / 通达信 / i问财时于产品专属 `data/` 目录按需隔离安装，不污染系统环境。

### 2. 资讯情报台、研报与产业链分析
- 支持 RSS/Atom 定时与手动扫描、来源分组、SimHash 去重、时间归档、全文检索与影响级别排序。
- 聚合东方财富 / AKShare 研报索引并支持一键跳转原文；可选 i问财独立条件选股入口。
- 重大资讯可一键唤起**产业链传导分析**与**AI 研判**，自动映射关联 A 股标的并结合近期真实行情复核。

### 3. 自带模型 Key 的多阶段 AI 研究引擎
- 支持 **DeepSeek、OpenAI-compatible、Claude、Qwen** 等多厂商独立配置与局部保存，API Key 使用系统级加密安全存储。
- **深度研究与产业研究**：拆分为计划、取证、财务采集、多视角复核、证据审计与报告生成，明确区分事实证据与模型推断；支持从任意信号或项目发起持续研究讨论。

### 4. 短线策略矩阵、策略实验室与历史回测
- 覆盖早盘集合竞价、尾盘行为、涨停板监控、连板龙头、首阴回踩、低吸雷达、筹码结构与条件积木。
- 策略实验室内置免费涨停观察模板与自定义规则，支持 T+1/T+2/T+3/T+5 效果评估与共享资金模拟回测，始终标明样本覆盖率与数据口径。

### 5. 账户账本、今日看板与本人确认交易
- **今日看板**：围绕持仓与关注池聚合风险/机会信号、到期回访、盘前情景推演与日/周复盘记录。
- **账户账本**：独立记录期初现金、持仓、逐笔成交与分项费用，支持去重与显式冲销。
- **本人确认的桌面交易桥接**：内置量化开通引导与 Mac 同花顺本机委托路径（表单回读预览 + 本人二次系统确认 + 幂等防重复锁），**Windows 与 Mac 共享全部投研能力，同花顺实盘执行仅限 Mac 且绝不提供无人值守自动下单**。

---

## 🚀 本地开发与自行构建

环境要求：**Node.js 20.x**、**pnpm 10.14.0**。

```bash
# 1. 克隆仓库
git clone https://github.com/hzqedison/RT-ResearchFlow.git
cd RT-ResearchFlow

# 2. 启用指定版本的 pnpm 并安装依赖
corepack enable
corepack prepare pnpm@10.14.0 --activate
pnpm install --frozen-lockfile

# 3. 启动本地开发模式
pnpm run dev
```

常用工程验证与打包命令：

```bash
pnpm run typecheck      # 主进程 + 渲染进程严格 TypeScript 检查
pnpm run test:unit      # 运行核心单元测试套件（含 SQLite 迁移与 IPC 契约）
pnpm run build          # 构建生产包并输出各模块体积报告
pnpm run dist:win       # 构建 Windows x64 安装包
node macos/build.mjs    # 在对应 macOS 架构上构建 DMG 安装包
```

---

## ⚠️ 使用边界与安全声明

- 本软件为**本地投研辅助与策略验证工具**，不构成任何投资建议，不承诺收益；历史回测表现不代表未来实际收益。
- 所有 API Key、Tushare Token、i问财 Cookie 仅在本机加密保存，绝不内置共享凭据，亦不会写入脱敏诊断日志或公开仓库。
- 开源数据源受上游接口限流与条款约束，请合理使用并遵守各平台服务协议。
- 详细数据源范围见 [docs/data-sources.md](docs/data-sources.md)，交易使用与权限要求见 [docs/trading.md](docs/trading.md)，版本规范见 [docs/versioning.md](docs/versioning.md)。

---

## 📄 开源协议

本项目采用 **AGPL-3.0-only** 许可证开源，完整条款见 [LICENSE](LICENSE)，第三方依赖声明见 [NOTICE.md](NOTICE.md)。欢迎通过 [Issues](https://github.com/hzqedison/RT-ResearchFlow/issues) 提交脱敏后的问题反馈与功能建议。
