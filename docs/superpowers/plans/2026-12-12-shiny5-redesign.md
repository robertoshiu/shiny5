# shiny5 改版實作計畫（雙模式：捲動網站 `/` + 簡報模式 `/present/`）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 依已核准的設計規格，把單一路由的全螢幕 WebGL 投影片站，改為「可捲動、可讀的中文網站 `/`」＋「保留 3D 的簡報模式 `/present/`」＋「招募頁 `/careers/`」，三者共用同一份內容與設計 token。

**Architecture:** 先建立單一來源（`src/theme.ts` → 產生 `theme.css`；`src/content/{architecture,stats,sections}.ts`），再在其上蓋捲動網站各區段、2D 互動架構圖，最後把現有 three.js 引擎選項化（`{ scenes, keyboard, postFx, sizing }`），讓首屏與簡報模式共用。所有規則（色碼、對比、字重、單一來源、basePath）都以 `scripts/` 下的檢查腳本與 Playwright 稽核驗證。

**Tech Stack:** Next.js 16.2.9 App Router（`output: "export"`、`trailingSlash`、basePath `/shiny5`）、React 19、Tailwind CSS v4.3.2（`@tailwindcss/postcss`，無 config 檔）、three 0.185 自製引擎（`src/experience/**`）、gsap、howler；新增 devDependencies：`subset-font`、`fontkit`、`playwright-core`、`lighthouse`、`sharp`、`potrace`（不下載任何瀏覽器：Playwright 以 `channel: "chrome"`、Lighthouse 以 chrome-launcher 使用系統已安裝的 Google Chrome）。Node 22（≥ 22.18，原生執行 `.mts`/`.ts`）。

- 規格：[`docs/superpowers/specs/2026-12-12-shiny5-redesign-design.md`](../specs/2026-12-12-shiny5-redesign-design.md)（以下「§」皆指規格章節）
- 設計系統速查：[`DESIGN.md`](../../../DESIGN.md)
- 工作目錄：git worktree `E:\repo\shiny5-v2`（分支 `redesign`）。所有指令都在此目錄執行。
- **驗證環境**：本機的驗證指令一律在 Git Bash（子代理的 Bash 工具）執行，本計畫的指令都是 Bash 語法；CI 在 GitHub Actions 的 `ubuntu-latest` 執行。瀏覽器只用系統已安裝的 Google Chrome：本機是使用者自己的 Chrome，CI 是 `ubuntu-latest` 預裝的 Chrome。

---

## 0. 閱讀須知（每位執行代理都要讀）

1. **先讀** `CLAUDE.md`（最小、外科手術式修改；不加規格沒有的功能；目標可驗證）與 `DESIGN.md`（任何視覺決定前必讀）。
2. **範圍紀律**：每個改動都要能對回本計畫的某個任務與規格章節。發現無關的舊死碼：回報，不刪（例外：本計畫明列要刪的檔案）。
3. **文案**：中英文都沿用現有文字，只做**拆分**與**去重**（§9）。唯一例外是使用者 2026-12-12 核准的等保措辭修改（D8，由 T3 執行）。本計畫中標示〔預設〕的新 UI 字串集中在 `src/content/site.ts`，待使用者確認。
4. **顏色**：`src/` 中除 `src/theme.ts` 與產生的 `src/app/theme.css` 外，不得出現 hex、`rgb()`/`rgba()`、`0xRRGGBB`（連註解也不行）。一律用 Tailwind token class（`bg-surface-2`、`text-text-2`、`border-line`…）或 `import { color } from "@/theme"`。
5. **連結與資產**：站內連結用 `next/link`（有尾斜線，如 `/present/`）；`<img>`、`<video>`、fetch、Texture、Howler 的路徑一律 `asset("/assets/...")`（`src/lib/asset.ts`）。
6. **字重**：含中文的元素只能是 400 或 700（Tailwind `font-normal` / `font-bold`，或 token 字級本身的字重）。kicker（500）、stat 數字（600）只能放純西文。
7. **每個任務收尾**：`npm run lint`、`npm run check`、`npm run build` 都要通過（第 1 階段 T7 完成後才有 `check`），再依任務的驗證步驟跑對應的 `verify:*`。
8. **commit**：每個任務完成後 commit 一次（haiku 執行）。訊息用 Conventional Commits（`feat:`、`fix:`、`chore:`、`refactor:`、`perf:`），結尾附上執行環境要求的 `Co-Authored-By` 行。**不要 push**。
9. **並行**：同一批可並行的任務以 `isolation: "worktree"` 分派，完成後由主循環依序合併。`package.json` / `package-lock.json` 只在 T0、T7、T20、T24 修改（依序進行，不會同時）；`src/app/globals.css` 只在 T7、T22 修改；`src/app/layout.tsx` 只在 T7 修改。
10. 遇到計畫沒寫清楚、且不是瑣碎的決定：停下來回報主循環，不要自行發揮。

---

## 1. 總覽

### 1.1 任務表

| ID | 任務 | 規格 | 模型 | 依賴 | 估時（人日） | 狀態 |
|---|---|---|---|---|---|---|
| **第 0 階段：準備** |
| T0 | 環境基線與新增 devDependencies | §10.9、§4.2.1 | sonnet | — | 0.25 | 已核准（不下載瀏覽器，D3） |
| **第 1 階段：基礎建設** |
| T1 | 設計 token：`theme.ts`、`gen-theme`、對比與色碼檢查 | §4.1、§4.3、§4.4、§7.3、§10.4、§10.11 | sonnet | T0 | 0.5 | |
| T2 | 中文字型子集化管線 | §4.2、§4.2.1、§10.10 | sonnet | T0 | 0.5 | 已核准下載 3 個檔（D2） |
| T3 | 內容 schema 與去重 | §5.3、§6.7、§10.5 | **opus** | T0 | 1.5 | 含〔預設〕待確認 |
| T4 | 語言狀態（localStorage＋`<html lang>`） | §5.5、§10.13 | sonnet | T0 | 0.25 | |
| T5 | Logo 資產（扁平 SVG、金屬透明 WebP、favicon） | §4.5 | sonnet | T1 | 0.5 | 需使用者確認風格 |
| T6 | 驗證工具（Playwright 稽核、basePath 爬蟲、行為檢查、Lighthouse） | §10 全部 | sonnet | T1 | 1.5 | |
| T7 | 整合：globals.css、layout、路由與 metadata、overflow 範圍、npm scripts、CI | §4.2、§7.2、§7.3、§10.10–12 | sonnet | T1、T2、T3、T4、T6 | 0.75 | |
| **第 2 階段：捲動網站** |
| T8 | 網站骨架、UI 元件、Header／Footer／手機底欄 | §4.4、§5.1、§5.2、§5.7 | sonnet | T7、T5 | 1.0 | |
| T9 | 區段 1 首屏（文字、CTA、數字） | §5.3-1、§5.4、§10.7 | sonnet | T8 | 0.5 | |
| T10 | 8 張工藝線稿 SVG | §5.6 | **opus** | T0 | 1.5 | 需使用者確認風格 |
| T11 | 區段 3：8 大工藝 × AI | §5.3-3 | sonnet | T8、T10 | 0.5 | |
| T12 | 區段 4：成果與承諾 | §5.3-4、§10.5 | sonnet | T8 | 0.25 | |
| T13 | 區段 5：交付方法 | §5.3-5 | sonnet | T8 | 0.75 | 8 Gate 清單見 T13-B |
| T13-B | 8 Gate 清單 | §5.3-5、§11 | sonnet | T13＋內容 | 0.25 | **BLOCKED：待 ShinyLogic 提供** |
| T14 | 區段 6：技術深度 | §5.3-6、§5.4 | sonnet | T8 | 0.75 | |
| T15 | 區段 7：聯絡 | §5.3-7、§5.4 | sonnet | T8 | 0.5 | |
| T16 | `/careers/` 招募頁 | §5.3、§7.2 | sonnet | T8 | 0.5 | |
| **第 3 階段：互動架構圖** |
| T17 | 互動六層架構圖＋區段 2 | §6、§10.8、§10.9 | **opus** | T8 | 2.0 | |
| **第 4 階段：簡報模式與引擎** |
| T18 | 引擎改造（選項化、拆 SLIDES、移除後製、`uOpacity`、theme 色、鍵盤、rAF 暫停） | §7.5、§7.6、§8 | **opus** | T7 | 2.5 | |
| T19 | 首屏即時 3D 與靜態後備 | §5.4、§8-7、§10.7、§10.8 | **opus** | T18、T9 | 1.0 | |
| T20 | 首屏靜態圖渲染腳本＋`hero-still.webp` | §5.4、§11 | sonnet | T19、T6 | 0.5 | 需使用者確認畫面 |
| T21 | 近觀面板改樣式＋元件嵌入 | §6.7、§7.4、§7.5 | sonnet | T17、T11、T8 | 0.5 | |
| T22 | 簡報 HUD、卡面、索引覆蓋層、簡報功能 | §7.4–§7.6 | sonnet | T18、T21、T23、T13、T15 | 1.5 | |
| T23 | 預載畫面改樣式（金色進度條、粒子金色） | §7.5、§7.6 | sonnet | T18 | 0.5 | |
| T24 | 色碼清零並把色碼檢查接進 CI | §7.3、§10.11 | sonnet | T8–T23 | 0.5 | |
| **第 5 階段：驗收** |
| T25 | §10 十三項全部驗收＋修正迴圈＋Codex 審查 | §10 | sonnet（修正依性質升級 opus） | T24、T20 | 2.0 | |

**合計約 23 人日**（不含 T13-B）。依並行泳道，關鍵路徑約 **10–12 個工作日**（T0→T3→T7→T8→T17→T21→T22→T24→T25；引擎線 T7→T18→T23 與之並行，在 T22 匯合）。

### 1.2 並行泳道

```
第 0 階段  T0
            │
第 1 階段  ├─ T1 ─┬─ T5
            │      └─ T6
            ├─ T2
            ├─ T3          （T1、T2、T3、T4 互相獨立，可同時開工）
            ├─ T4
            └──────────────── T7（匯合點）
                                │
第 2～4 階段（T7 之後）          ├─ T8 ─┬─ T9 ─────────── T19 ─ T20
                                │      ├─ T11（待 T10）
                                │      ├─ T12
                                │      ├─ T13 ─ (T13-B BLOCKED)
                                │      ├─ T14
                                │      ├─ T15
                                │      ├─ T16
                                │      └─ T17 ─ T21 ─┐
                                └─ T18（引擎，與第 2、3 階段並行）─ T23 ─┴─ T22
T10（線稿）在 T0 後任何時間都能開始，建議與第 1 階段同時進行。
T19 需要 T18＋T9。
第 5 階段：T24 → T25
```

**可同時派發、且不碰同一檔案的批次：**

| 批次 | 任務 | 前提 |
|---|---|---|
| A | T1、T2、T3、T4、T10 | T0 完成 |
| B | T5、T6（各自與 A 批尚未完成者並行） | T1 完成 |
| C | T9、T12、T13、T14、T15、T16、T17、T18 | T8 完成（T18 只需 T7） |
| C′ | T11 | **T8 與 T10 都完成後才可派發**（T11 匯入 T10 的線稿元件；T10 未完成前不得派發 T11） |
| D | T19、T21、T23 | T19：T18＋T9；T21：T17＋T11；T23：T18 |

### 1.3 檔案所有權（並行時的衝突檢查）

| 檔案 / 目錄 | 唯一負責任務（依時間順序） |
|---|---|
| `package.json`、`package-lock.json` | T0（依賴）→ T7（全部 scripts）→ T20（`render:hero-still`）→ T24（把 `check:illustrations`、`check:colors` 納入 `check`） |
| `src/app/globals.css` | T7 → T22（只動「chrome」區塊） |
| `src/app/layout.tsx` | T7 |
| `src/app/page.tsx` | T7 → T8 |
| `src/theme.ts`、`scripts/gen-theme.mts`、`src/app/theme.css` | T1 |
| `src/content/**` | T3 → T21（只改 `details/architecture.ts`、`details/process.ts` 的 block 型別） |
| `src/components/site/SitePage.tsx`、`SectionShell.tsx`、`SiteHeader.tsx`、`SiteFooter.tsx`、`MobileCtaBar.tsx`、`LangToggle.tsx`、`src/components/ui/**`、`src/lib/motion.ts` | T8 |
| `src/components/site/sections/HeroSection.tsx` | T8（殼）→ T9 → T19 |
| `src/components/site/sections/<其他>Section.tsx` | T8（殼）→ 各自的區段任務（T11–T15、T17） |
| `src/components/illustrations/process/**` | T10 |
| `src/components/architecture/**` | T17 |
| `src/experience/**`、`src/components/ExperienceCanvas.tsx` | T18（T19 只改 `config.ts` 的 `HERO_SCENE` 鏡頭值） |
| `src/components/OranoExperience.tsx` | T3（一行）→ T7（語言）→ T18（引擎介面）→ T23（移除傳給 HeroLanding 的兩個 prop）→ T22 |
| `src/components/chrome/InspectPanel.tsx` | T3（stats 型別）→ T21 |
| `src/components/chrome/{Header,Footer,Counter,EnterButton,NavArrows,Description,GlitchTitle,CircularMenu}.tsx` | T18（最小調整）→ T22 |
| `src/components/chrome/HeroLanding.tsx`、`src/components/hero/**` | T3（只刪 chips）→ T23 |
| `src/components/chrome/Logo.tsx` | T5 |
| `.github/workflows/deploy.yml` | T7 |

---

## 2. 檔案結構

### 2.1 新增

| 路徑 | 責任 | 任務 |
|---|---|---|
| `src/theme.ts` | 所有色彩、字級、斷點、寬度、圓角 token 的唯一來源；WebGL 也從這裡取色 | T1 |
| `src/app/theme.css` | **產生檔**：Tailwind v4 `@theme static {…}` | T1 |
| `scripts/gen-theme.mts` | 由 `theme.ts` 產生 `theme.css` | T1 |
| `scripts/check-contrast.mts` | 依 §4.1.1 方法重算對比，與規格表逐格比對 | T1 |
| `scripts/check-colors.mts` | §7.3 色碼規則＋§4.1.3 退役色規則 | T1 |
| `scripts/subset-fonts.mts` | 收集字元清單 → 缺字檢查 → 子集化 → 大小警告 | T2 |
| `media-src/fonts/NotoSansTC-Regular.otf`、`NotoSansTC-Bold.otf`、`OFL.txt` | 原始字型與授權檔（commit；來源見 D2） | T2 |
| `scripts/check-fonts.mts` | 已 commit 的子集每字重 ≤ 200 KB（通過／失敗） | T2 |
| `src/fonts/generated/NotoSansTC-400.woff2`、`-700.woff2` | **產生檔**（commit） | T2 |
| `src/content/stats.ts` | 所有數字的唯一位置 | T3 |
| `src/content/architecture.ts` | 六層與六模組的唯一位置 | T3 |
| `src/content/sections.ts` | `/` 與 `/present` 共用的區段清單 | T3 |
| `src/content/hero.ts` | 首屏大標、副標、定位標籤 | T3 |
| `src/content/process.ts` | 8 大工藝卡內容 | T3 |
| `src/content/site.ts` | UI 字串（含〔預設〕英文）與聯絡 email | T3 |
| `src/content/details/{architecture,process,outcomes,delivery}.ts` | `/present` 近觀內容（`delivery.ts` 由 `methodology.ts` 改名） | T3 |
| `scripts/check-content.mts` | §10.5 單一來源 grep 規則 | T3 |
| `src/lib/lang.tsx` | `useLang`、`setLang`、`useT`、`<T>`、`<HtmlLangSync>` | T4 |
| `scripts/make-logo.mts` | 由 `media-src/logo.png` 產生扁平 SVG path、金屬透明 WebP、favicon | T5 |
| `src/components/brand/LogoMark.tsx` | 扁平單色 logo（`currentColor`） | T5 |
| `public/assets/images/logo-metal.webp` | 去倒影、透明底的金屬 logo | T5 |
| `scripts/verify/{lib,serve,audit,crawl,behavior,lighthouse,basepath}.mts` | 驗收工具 | T6 |
| `src/lib/metadata.ts` | `pageMetadata()`：各路由各自的 canonical／og | T7 |
| `src/app/present/page.tsx` | 簡報模式路由 | T7 |
| `scripts/build-pages.mts` | 以 `/shiny5` basePath 建置（跨平台設環境變數） | T7 |
| `src/lib/motion.ts` | `useMediaQuery`、`usePrefersReducedMotion`、`useInView` | T8 |
| `src/components/ui/{Button,Card,Tag,Chip,Kicker,StatGrid,Reveal}.tsx` | 共用 UI 元件 | T8 |
| `src/components/site/{SitePage,SectionShell,SiteHeader,SiteFooter,MobileCtaBar,LangToggle}.tsx` | 網站骨架 | T8 |
| `src/components/site/sections/{Hero,Architecture,Process,Outcomes,Delivery,Technology,Contact}Section.tsx` | 7 個區段 | T8 起 |
| `src/components/illustrations/process/*.tsx`＋`index.ts` | 8 張線稿 | T10 |
| `scripts/check-illustrations.mts` | 線稿規格檢查 | T10 |
| `src/components/site/process/ProcessGrid.tsx` | 工藝卡格線（網站與近觀共用） | T11 |
| `src/components/site/delivery/{PhaseTimeline,ReplicationVideo}.tsx` | 四階段時間軸（`section`／`compact` 兩種）、跨廠複製影片（減少動態時不自動播放） | T13 |
| `src/components/site/contact/{InquiryList,CopyEmailButton}.tsx` | 聯絡互動 | T15 |
| `src/app/careers/page.tsx`、`src/components/site/CareersPage.tsx` | 招募頁 | T16 |
| `src/components/architecture/{ArchitectureDiagram.tsx,useArchitectureState.ts,architecture.css}` | 互動架構圖 | T17 |
| `src/components/site/hero/HeroVisual.tsx` | 首屏 3D／靜態圖切換 | T19 |
| `scripts/render-hero-still.mts`、`public/assets/images/hero-still.webp` | 首屏靜態圖 | T20 |
| `src/components/chrome/{SlideFace,DeckIndex}.tsx`、`useIdle.ts` | 簡報卡面、索引覆蓋層、閒置隱藏 | T22 |

### 2.2 刪除

| 路徑 | 理由 | 任務 |
|---|---|---|
| `src/fonts/BlenderPro-*.woff2`、`NunitoSans-*.woff2`、`fraunces-latin.woff2`、`spline-sans-mono-latin.woff2`、`public/fonts/nunito-sans-latin.woff2` | §4.2 退役字型 | T7 |
| `src/content/details/home.ts`、`about.ts`、`solutions.ts` | 內容已拆入單一來源（§5.3、§10.5） | T3 |
| `src/experience/postprocessing/{RGBOffsetMaterial,GlitchMaterial,postShaders}.ts` | §8-3 移除 RGB 偏移與 glitch | T18 |
| `src/components/chrome/{GlitchTitle,CircularMenu,Description}.tsx` | §7.5 退役 glitch 標題與圓形選單；卡面改由 `SlideFace` | T22 |
| `src/components/chrome/Loader.tsx` | 未被任何檔案 import 的死碼，且含 8 個色碼（包括退役色 `#0aff15`）；不刪就無法通過 §10.11 | T24 |
| `src/app/icon.png`（以新檔覆蓋） | §4.5 favicon 改用扁平 logo | T5 |

---

## 3. 共用約定

### 3.1 測試掛鉤（`data-*` 屬性契約）

各任務**必須**輸出下列屬性，T6 的驗證腳本依賴它們：

| 屬性 | 位置 | 任務 |
|---|---|---|
| `section[data-section="<SectionId>"][aria-label 或 aria-labelledby]` | `/` 每個區段 | T8 |
| `[data-hero-visual][data-mode="static\|live"][data-running="true\|false"]`、`img[data-hero-still]` | 首屏視覺 | T19 |
| `#hero-cta` | 首屏 CTA 容器 | T9 |
| `[data-mobile-cta][data-visible="true\|false"]` | 手機底欄 | T8 |
| `[data-reveal="idle\|hidden\|shown"]` | 區段進場 | T8 |
| `button[data-lang="zh\|en"][aria-pressed]` | 語言切換 | T8、T22 |
| `[data-arch][data-view="layer\|module"][data-autoplay="on\|off"]` | 架構圖根元素 | T17 |
| `button[data-arch-layer="L1"…"L6"][aria-pressed]`、`button[data-arch-view="layer\|module"][aria-pressed]`、`button[data-arch-module="<ModuleId>"][aria-pressed]`、`[data-arch-flow][data-playing="true\|false"]`、`[data-arch-detail]` | 架構圖 | T17 |
| `[data-present-enter]` | 預載畫面「進入體驗」按鈕 | T23 |
| `[data-present-counter]`（內容如 `03 / 07`）、`[data-present-inspect]`、`[data-present-index-trigger]`、`[data-present-index] li`、`[data-present-title]` | 簡報 HUD | T22 |

### 3.2 i18n 用法

- 型別：`I18n = { zh: string; en: string }`（`src/content/detailTypes.ts`，沿用）。`en` 為空字串時顯示 `zh`。
- Server component 中顯示文字：`<T s={x} />`（client 小元件）。Client component：`const t = useT(); t(x)`。
- 靜態匯出的 HTML 一律是中文；英文在 hydration 後由 `localStorage` 決定（§5.5）。

### 3.3 Tailwind token 用法（T1 產生後可用）

| 類別 | class |
|---|---|
| 底色 | `bg-bg`、`bg-surface-1`、`bg-surface-2`、`bg-panel-90`（僅 `/present`）、`bg-gold-tint`、`bg-gold` |
| 文字 | `text-text`、`text-text-2`、`text-text-3`、`text-gold`、`text-gold-ink`、`text-cyan`（僅架構圖／數據） |
| 線條 | `border-line`、`border-line-strong`、`border-gold-line`、`border-gold` |
| 字級 | `text-display-m md:text-display`、`text-h2-m md:text-h2`、`text-h3-m md:text-h3`、`text-body-m md:text-body`、`text-small`、`text-caption`、`text-kicker-m md:text-kicker`、`text-stat-m md:text-stat`、`text-button`（字級 token 已帶行高、字重、字距） |
| 字族 | 預設即 `font-sans`（Plex Sans → Noto Sans TC）；kicker 用 `font-mono` |
| 寬度 | `max-w-content`（1200px）、`max-w-measure`（36em） |
| 斷點 | `md:`（≥768）、`lg:`（≥1200）；`max-md:` |
| 圓角 | `rounded`（4px） |
| 間距 | 只用 `1/2/3/4/6/8/12/16/24`（4/8/12/16/24/32/48/64/96px）；DESIGN §7 的按鈕內距 10×18px 例外，用 `px-[18px] py-[10px]` |
| 容器查詢 | 會被嵌入近觀面板的元件（`ProcessGrid`、`StatGrid`、`ArchitectureDiagram`）一律用 `@container` ＋ `@xl:`／`@3xl:`／`@5xl:`，不用視窗斷點 |

**`panel-90` 上的文字只能是 `text-text`、`text-text-2`**。金色文字、`text-3` 若要出現在 `/present` 的面板裡，必須包在實色 `bg-surface-1`／`bg-surface-2`／`bg-gold-tint` 的子容器中（§4.1.1）。

### 3.4 驗證指令（T7 之後可用）

| 指令 | 內容 |
|---|---|
| `npm run gen` | 重產 `theme.css` 與中文字型子集（`predev`、`prebuild` 自動執行） |
| `npm run check` | `check:contrast`＋`check:content`＋`check:fonts`（T24 起再加上 `check:illustrations`、`check:colors`） |
| `npm run build` | 靜態匯出到 `out/`（無 basePath） |
| `npm run build:pages` | 以 `NEXT_PUBLIC_BASE_PATH=/shiny5` 建置 |
| `npm run verify:audit -- --route /` | 390 與 1440 兩種寬度的版面／底色／對比／字重稽核，截圖存 `.verify/` |
| `npm run verify:crawl -- --base /shiny5` | 爬每個路由與資產，非 200 即失敗 |
| `npm run verify:behavior` | 停用 JS、減少動態、鍵盤、語言切換、兩模式標題同步 |
| `npm run verify:lighthouse` | `/shiny5` 建置，每路由 mobile 跑 3 次取中位數 |
| `npm run verify:basepath` | 依序建置無 basePath 與 `/shiny5`，各跑一次爬蟲 |

---

## 4. 待決事項、阻塞與預設

| # | 事項 | 影響任務 | 處理（本計畫採用的最保守預設） |
|---|---|---|---|
| D1 | **8 Gate 各自的名稱與所屬階段**（ShinyLogic 所有） | T13-B | **BLOCKED**。依 §11 預設：時間軸只畫四階段；在 8 Gate 內容到位前，不產生任何 Gate 名稱，交付區段只顯示既有的「8 道 Gate 把關」治理說明（about 第 3 節）與 stats 的「8 Gate」。內容到位後執行 T13-B。 |
| D2 | Noto Sans TC 原始 OTF 來源 | T2 | **已決定（使用者 2026-12-12）**：從 Google 官方 `notofonts/noto-cjk` 最新 Sans 版本（撰寫時為 `Sans2.004`）只下載 3 個檔：SubsetOTF/TC 的 Regular（400）、Bold（700）與授權檔（OFL）。下載失敗時改複製本機 `C:/Windows/Fonts/NotoSansTC-{Regular,Bold}.otf`。來源網址、版本、授權記在 `media-src/README.md`。 |
| D3 | 新增 devDependencies 與瀏覽器 | T0 | **已決定（使用者 2026-12-12）**：核准 6 個 npm devDependencies，以 `playwright-core` 取代 `playwright`。**不核准**下載 Playwright Chromium：計畫中不得執行任何 `npx playwright install`。Playwright 以 `channel: "chrome"`、Lighthouse 以 chrome-launcher 使用系統已安裝的 Google Chrome。 |
| D4 | 新 UI 字串（`site.ts`、`sections.ts` 的 `title.en`／`navLabel.en`） | T3 | 規格只給中文 UI 字串，未提供英文。本計畫填入〔預設〕英文並標註，待使用者確認；若使用者要求，可改為空字串（顯示中文，符合 §5.5「`en` 為空時沿用 `zh`」）。另有 3 個規格沒寫、但無障礙與操作回饋需要的中文字串，同樣標〔預設〕：`主要導覽`（nav 的 aria-label）、`語言`（語言切換群組的 aria-label）、`已複製`（複製 email 後的提示）。 **已接受（使用者 2026-12-13）** |
| D5 | `Layer.short`（圖框副標）的來源 | T3 | 規格未指定來源。預設：取 about 第 2 節該層前兩個元件，以「 · 」連接（不新增文案）。 **已接受（使用者 2026-12-13）** |
| D6 | home 第 2 節六層長描述 | T3 | `Layer` 沒有對應欄位；與 solutions 第 4 節、about 第 2 節重複。預設：去重時捨棄。 **已接受（使用者 2026-12-13）** |
| D7 | 退役色出現在 `docs/MEDIA-PROMPTS.md`（既有生成提示詞紀錄） | T1、T24 | §10.11「任何地方」與「`docs/research/` 不在此限」之間未涵蓋此檔。預設：視同歷史紀錄，與 `DESIGN.md`、`docs/superpowers/**`（規則本身需列出退役色）一起豁免；待使用者決定是否改寫。 **已接受（使用者 2026-12-13）** |
| D8 | technology「等保 2.0 三級」說明文字含「三級認證」 | T3、T14 | **已決定（使用者 2026-12-12）**：措辭改為「對齊中國網路安全等級保護 2.0 三級」（en：aligned with MLPS 2.0 Level 3）。這是本次唯一核准的文案修改，由 T3 執行（確切的前後字串見 T3 對應表）。網站徽章列依 §5.3 只顯示標準名稱。 |
| D9 | 第 4 張投影片的 kicker 英文 | T3 | 其他 6 張沿用現有英文動詞；第 4 張無對應動詞。預設用現有 kicker 中的 `OUTCOMES`。 **已接受（使用者 2026-12-13）** |
| D10 | `mailto:` 主旨格式 | T15 | 規格只給「建置規劃｜貴廠名稱」一例。預設：建置規劃／技術諮詢／供應商協調用「類型｜貴廠名稱」；招募、媒體只用「類型」。 **已接受（使用者 2026-12-13）** |
| D11 | 手機 Header 內容 | T8 | 規格未定。預設：手機只顯示 logo＋語言切換；錨點導覽、簡報模式、諮詢按鈕在手機隱藏（諮詢由固定底欄提供，簡報模式在 Footer）。**已決定（使用者 2026-12-13）**：手機加入選單（取代上述〔預設〕「logo＋語言切換」）：選單按鈕開啟全螢幕清單（四個錨點、簡報模式、招募頁）。新增的手機選單字串「選單」／「關閉選單」（Menu／Close menu）亦由使用者 2026-12-13 接受。 |
| D12 | 第 4 張投影片卡面的「2–3 個大數字」 | T3 | 預設 `rto`、`slo`、`yield`。 **已接受（使用者 2026-12-13）** |
| D13 | careers「文化數字」與成果數字重複（`8 Gates`／`100%`） | T3 | 依 §10.5 去重：careers 改引用 stats 的 `gates`、`archive`（標籤會變成成果區的版本），其他 3 個文化數字移入 `stats.ts`。 **已接受（使用者 2026-12-13）** |
| D14 | `text-3` 調為 `#7D8497`（§4.1.2 標〔預設，需使用者確認〕） | T1 | 依規格採用 `#7D8497`。 **已接受（使用者 2026-12-13）** |
| D15 | 區段內距「桌機 96–128px」與間距階最大 96 不一致 | T8 | 採 96px（`md:py-24`），兩條規則都滿足。 **已接受（使用者 2026-12-13）** |
| D16 | 子集大小門檻：§4.2.1 寫「> 250 KB 警告」，§10.10 寫「≤ 200 KB」 | T2、T7、T25 | **已決定（2026-12-12 審查）**：任一字重 > 200 KB 即失敗——`gen:fonts`（因此 `prebuild`／build）與 `check:fonts`（因此 `npm run check`／CI）都以 exit 1 結束。 |

**風險（確實重要者）**

- **R1 LCP ≤ 2.5s**：§4.2.1 決定兩個中文字重都預載（合計約 340 KB），在 Lighthouse 行動版模擬網路下會與首屏 CSS/JS 競爭頻寬。T25 若不達標，可調的槓桿：Plex Mono 改 `preload: false`、首屏靜態圖在手機版加 `loading="lazy"` 與 `fetchpriority="low"`。若仍不達標，需請使用者在「預載兩字重」與「LCP 目標」之間取捨，不要自行改規格。
- **R2 字型子集跨平台位元一致**：CI（Linux）重產 woff2 後做 `git diff --exit-code`。若 Windows 與 Linux 輸出不同，第一次合併到 `master` 時 deploy 會被擋下（失敗是安全的：舊站不受影響）。T2 先在本機連跑兩次比對雜湊；必要時改 commit Linux 產出的檔案。
- **R3 headless WebGL**：T6、T20 的 Playwright 腳本需要 WebGL2，且使用系統 Chrome（`channel: "chrome"`）。若 headless Chrome 畫面全黑，改用 `GL_ARGS`（見 T6）或 `headless: false`。

---

## 第 0 階段：準備

### Task T0：環境基線與新增 devDependencies

**規格**：§10.9（Lighthouse 以固定版本列為 devDependency）、§4.2.1（subset-font）
**模型**：sonnet
**檔案**：Modify `package.json`、`package-lock.json`

- [ ] **Step 1：安裝與記錄基線**

```bash
npm ci
npm run lint
npm run build
```

預期：build 成功。lint 若有既有錯誤，把錯誤清單寫在回報中（不修，不屬本任務範圍；之後各任務只需保證不新增 lint 錯誤）。

- [ ] **Step 2：一次加入全部新 devDependencies（精確版本）**

使用者已於 2026-12-12 核准這 6 個套件（D3）。用 `playwright-core`（它不會下載任何瀏覽器），**不要**執行任何 `npx playwright install`：

```bash
npm install --save-dev --save-exact subset-font fontkit playwright-core lighthouse sharp potrace
```

預期：`package.json` 的 `devDependencies` 多出 6 個項目，每個版本號都沒有 `^`；過程中沒有下載任何瀏覽器。

- [ ] **Step 2b：確認系統 Chrome 可用**

```bash
node -e "require('playwright-core').chromium.launch({ channel: 'chrome' }).then(async (b) => { console.log('system Chrome', b.version()); await b.close(); })"
```

預期：印出 Chrome 版本。若失敗（本機沒有安裝 Google Chrome），停下回報主循環，不要改用下載的瀏覽器。

- [ ] **Step 3：確認 build 仍通過**

```bash
npm run build
```

預期：成功。

- [ ] **Step 4：Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add pinned devDependencies for fonts, verification and asset scripts"
```

---

## 第 1 階段：基礎建設

### Task T1：設計 token、`gen-theme`、對比與色碼檢查

**規格**：§4.1、§4.1.1、§4.1.3、§4.3、§4.4、§7.3、§10.4、§10.11
**模型**：sonnet
**檔案**：
- Create：`src/theme.ts`、`scripts/gen-theme.mts`、`src/app/theme.css`（產生）、`scripts/check-contrast.mts`、`scripts/check-colors.mts`
- Modify：`tsconfig.json`

- [ ] **Step 1：`tsconfig.json` 排除 `scripts/`**

`scripts/*.mts` 由 Node 直接執行（type stripping），以 `.ts` 副檔名 import `src/` 檔案。為避免 `next build` 的型別檢查因此報錯，把 `exclude` 改為：

```json
  "exclude": ["node_modules", "scripts"]
```

- [ ] **Step 2：先寫對比檢查（此時會失敗：`src/theme.ts` 不存在）**

`scripts/check-contrast.mts`：

```ts
// Verifies the spec §4.1.1 contrast table from src/theme.ts:
// WCAG 2.x relative luminance, ratios TRUNCATED to 2 decimals, panel-90 composited over pure white (worst case).
import { color, hexToRgb } from "../src/theme.ts";

type RGB = [number, number, number];
type Token = keyof typeof color;

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: RGB, b: RGB) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const trunc = (v: number) => Math.floor(v * 100) / 100;

function panelOverWhite(): RGB {
  const m = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(color["panel-90"]);
  if (!m) throw new Error("panel-90 must be written as rgba(r, g, b, a)");
  const a = Number(m[4]);
  return [1, 2, 3].map((i) => Math.round(Number(m[i]) * a + 255 * (1 - a))) as RGB;
}

const BACKGROUNDS: Record<string, RGB> = {
  bg: hexToRgb(color.bg),
  "surface-1": hexToRgb(color["surface-1"]),
  "surface-2": hexToRgb(color["surface-2"]),
  "gold-tint": hexToRgb(color["gold-tint"]),
  "panel-90": panelOverWhite(),
};

// [foreground, background, value in spec §4.1.1, allowed by DESIGN.md?]
const TABLE: [Token, string, number, boolean][] = [
  ["text", "bg", 17.33, true], ["text", "surface-1", 16.48, true], ["text", "surface-2", 15.24, true],
  ["text", "gold-tint", 15.4, true], ["text", "panel-90", 14.01, true],
  ["text-2", "bg", 8.94, true], ["text-2", "surface-1", 8.51, true], ["text-2", "surface-2", 7.87, true],
  ["text-2", "gold-tint", 7.95, true], ["text-2", "panel-90", 7.23, true],
  ["text-3", "bg", 5.38, true], ["text-3", "surface-1", 5.12, true], ["text-3", "surface-2", 4.73, true],
  ["text-3", "gold-tint", 4.78, true], ["text-3", "panel-90", 4.35, false],
  ["gold", "bg", 12.04, true], ["gold", "surface-1", 11.45, true], ["gold", "surface-2", 10.59, true],
  ["gold", "gold-tint", 10.7, true],
  ["cyan", "bg", 10.18, true], ["cyan", "surface-1", 9.68, true], ["cyan", "surface-2", 8.95, true],
  ["cyan", "gold-tint", 9.05, true],
];

let failed = 0;
for (const [fg, bg, expected, allowed] of TABLE) {
  const got = trunc(ratio(hexToRgb(color[fg]), BACKGROUNDS[bg]));
  if (got !== expected) {
    console.error(`✗ ${fg} on ${bg}: ${got} (spec §4.1.1 says ${expected})`);
    failed++;
  }
  if (allowed && got < 4.5) {
    console.error(`✗ ${fg} on ${bg}: ${got} < 4.5`);
    failed++;
  }
}
const ink = trunc(ratio(hexToRgb(color["gold-ink"]), hexToRgb(color.gold)));
if (ink !== 10.77) {
  console.error(`✗ gold-ink on gold: ${ink} (spec says 10.77)`);
  failed++;
}
if (failed) process.exit(1);
console.log(`✓ contrast: ${TABLE.length + 1} pairs match spec §4.1.1`);
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-contrast.mts`
預期：FAIL（`Cannot find module ... src/theme.ts`）。

- [ ] **Step 3：建立 `src/theme.ts`**

```ts
/**
 * Design tokens: the single source of truth (spec §7.3, DESIGN.md §2–§5).
 * - CSS: scripts/gen-theme.mts writes src/app/theme.css (Tailwind v4 @theme) from this file.
 *   Never edit theme.css by hand.
 * - WebGL / canvas: import { color } from "@/theme".
 * Keep this file dependency-free: Node scripts import it directly via type stripping.
 */

export const color = {
  bg: "#05070F",
  "surface-1": "#0C0F18",
  "surface-2": "#131826",
  "panel-90": "rgba(5, 7, 15, 0.9)",
  line: "#222838",
  "line-strong": "#3A4256",
  text: "#ECEEF3",
  "text-2": "#A7ADBB",
  "text-3": "#7D8497",
  gold: "#E9C46A",
  "gold-ink": "#1C1606",
  "gold-tint": "#1A1710",
  "gold-line": "#4A3F1E",
  cyan: "#6CC5D9",
} as const;

export type ColorToken = keyof typeof color;

/**
 * Font stacks (spec §4.2). next/font exposes its hashed family names through these
 * CSS variables, which layout.tsx sets on <html>. Latin → IBM Plex, CJK → Noto Sans TC.
 */
export const font = {
  sans: "var(--font-plex-sans), var(--font-noto-tc), system-ui, sans-serif",
  mono: "var(--font-plex-mono), monospace",
} as const;

export interface TextStyle {
  /** px */
  size: number;
  lineHeight: number;
  weight: 400 | 500 | 600 | 700;
  letterSpacing?: string;
}

/** Type scale (spec §4.3). `-m` = mobile (< md); the plain name is the ≥ md size. */
export const text = {
  display: { size: 56, lineHeight: 1.3, weight: 700, letterSpacing: "0.02em" },
  "display-m": { size: 32, lineHeight: 1.3, weight: 700, letterSpacing: "0.02em" },
  h2: { size: 36, lineHeight: 1.35, weight: 700 },
  "h2-m": { size: 26, lineHeight: 1.35, weight: 700 },
  h3: { size: 22, lineHeight: 1.4, weight: 700 },
  "h3-m": { size: 20, lineHeight: 1.4, weight: 700 },
  body: { size: 17, lineHeight: 1.8, weight: 400 },
  "body-m": { size: 16, lineHeight: 1.8, weight: 400 },
  small: { size: 14, lineHeight: 1.7, weight: 400 },
  caption: { size: 12, lineHeight: 1.6, weight: 400 },
  kicker: { size: 12, lineHeight: 1.4, weight: 500, letterSpacing: "0.14em" },
  "kicker-m": { size: 11, lineHeight: 1.4, weight: 500, letterSpacing: "0.12em" },
  stat: { size: 36, lineHeight: 1.1, weight: 600 },
  "stat-m": { size: 28, lineHeight: 1.1, weight: 600 },
  button: { size: 15, lineHeight: 1, weight: 400 },
} as const satisfies Record<string, TextStyle>;

/** Breakpoints in px (spec §5.7): mobile < md(768) ≤ tablet < lg(1200) ≤ desktop. */
export const breakpoint = { md: 768, lg: 1200 } as const;

/** Max widths (spec §4.4): content column 1200 px; CJK line length 36em. */
export const container = { content: "75rem", measure: "36em" } as const;

/** Corner radius in px (spec §4.4). */
export const radius = 4;

/** Allowed spacing steps in px (spec §4.4) = Tailwind p-1/2/3/4/6/8/12/16/24 on the default 4 px --spacing. */
export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;

/** "#RRGGBB" → [r, g, b] in 0–255. */
export function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** A token colour at a given alpha, as a CSS colour string (canvas 2D, inline styles). */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
```

- [ ] **Step 4：對比檢查通過**

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-contrast.mts`
預期：`✓ contrast: 24 pairs match spec §4.1.1`（本計畫撰寫時已用同一公式驗算過，全表與規格一致）。

- [ ] **Step 5：`scripts/gen-theme.mts`**

```ts
// Generates src/app/theme.css (Tailwind v4 @theme) from src/theme.ts.
// Runs in predev/prebuild; CI regenerates it and fails on `git diff`.
import { writeFileSync } from "node:fs";
import { breakpoint, color, container, font, radius, text } from "../src/theme.ts";

const rem = (px: number) => `${px / 16}rem`;
const out: string[] = [
  "/* GENERATED by scripts/gen-theme.mts from src/theme.ts. Do not edit by hand. */",
  "@theme static {",
  "  --color-*: initial;",
];
for (const [name, value] of Object.entries(color)) out.push(`  --color-${name}: ${value};`);
out.push(`  --font-sans: ${font.sans};`, `  --font-mono: ${font.mono};`);
out.push("  --breakpoint-*: initial;");
for (const [name, px] of Object.entries(breakpoint)) out.push(`  --breakpoint-${name}: ${rem(px)};`);
for (const [name, value] of Object.entries(container)) out.push(`  --container-${name}: ${value};`);
out.push(`  --radius: ${radius}px;`);
out.push("  --text-*: initial;");
for (const [name, s] of Object.entries(text)) {
  out.push(
    `  --text-${name}: ${rem(s.size)};`,
    `  --text-${name}--line-height: ${s.lineHeight};`,
    `  --text-${name}--font-weight: ${s.weight};`,
  );
  if ("letterSpacing" in s) out.push(`  --text-${name}--letter-spacing: ${s.letterSpacing};`);
}
out.push("}", "");
writeFileSync(new URL("../src/app/theme.css", import.meta.url), out.join("\n"));
console.log("✓ src/app/theme.css");
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/gen-theme.mts`
預期：產生 `src/app/theme.css`，以 `@theme static {` 開頭、含 `--color-*: initial;`、14 個 `--color-*`、`--breakpoint-md: 48rem;`、`--breakpoint-lg: 75rem;`、15 組 `--text-*`。連跑兩次，`git diff --stat src/app/theme.css` 無變化（輸出具決定性）。

> 本任務不把 `theme.css` 接進 `globals.css`；T7 負責接線。

- [ ] **Step 6：`scripts/check-colors.mts`（此時預期失敗，列出現有約 130 處）**

```ts
// Spec §7.3 / §10.11.
// Rule A: in src/, colour literals (hex, rgb(), rgba(), 0xRRGGBB) only in src/theme.ts and the generated src/app/theme.css.
// Rule B: retired colours (spec §4.1.3) nowhere in the repo, except the documents that define the rule.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const rel = (p: string) => relative(ROOT, p).split(sep).join("/");

function walk(dir: string, skip: (r: string) => boolean, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (skip(rel(full))) continue;
    if (statSync(full).isDirectory()) walk(full, skip, out);
    else out.push(full);
  }
  return out;
}

const LITERAL = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\b0x[0-9a-fA-F]{6}\b/g;
const SRC_ALLOW = new Set(["src/theme.ts", "src/app/theme.css"]);
const SRC_EXT = new Set([".ts", ".tsx", ".mts", ".css", ".svg"]);

const RETIRED = /#(?:ffe600|e07a5f|14100d|ff0000|0aff15|cfcfcf|8e8e8e)\b|rgba\(\s*5\s*,\s*7\s*,\s*15\s*,\s*0?\.65\s*\)/gi;
// docs/research: reverse-engineering record (spec §10.11). DESIGN.md, docs/superpowers/**, this script: they define the rule.
// docs/MEDIA-PROMPTS.md: historical generation record, pending user decision (plan §4 D7).
const REPO_SKIP =
  /^(\.git|node_modules|\.next|out|\.verify|docs\/research|docs\/superpowers)(\/|$)|^DESIGN\.md$|^docs\/MEDIA-PROMPTS\.md$|^scripts\/check-colors\.mts$|^package-lock\.json$/;
const TEXT_EXT = new Set([".ts", ".tsx", ".mts", ".mjs", ".js", ".css", ".md", ".json", ".svg", ".html", ".yml", ".yaml", ".txt"]);

const problems: string[] = [];
function scan(file: string, re: RegExp, label: string) {
  readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      for (const m of line.matchAll(re)) problems.push(`${label} ${rel(file)}:${i + 1}  ${m[0]}`);
    });
}

for (const f of walk(join(ROOT, "src"), () => false)) {
  if (SRC_EXT.has(extname(f)) && !SRC_ALLOW.has(rel(f))) scan(f, LITERAL, "[literal]");
}
for (const f of walk(ROOT, (r) => REPO_SKIP.test(r))) {
  if (TEXT_EXT.has(extname(f))) scan(f, RETIRED, "[retired]");
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n✗ ${problems.length} colour violation(s)`);
  process.exit(1);
}
console.log("✓ colours: no literals outside src/theme.ts + src/app/theme.css; no retired colours");
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-colors.mts`
預期：FAIL，約 133 筆 `[literal]` 與約 48 筆 `[retired]`（`globals.css`、`CircularMenu.tsx`、`InspectPanel.tsx`…；本計畫撰寫時以同一腳本實測）。**這是正確結果**：它是第 2–4 階段的清零目標，T24 才把它接進 `npm run check` 與 CI。同時確認 `src/theme.ts`、`src/app/theme.css` 沒有出現在清單裡。

- [ ] **Step 7：lint 與 build**

```bash
npm run lint && npm run build
```

預期：都通過（`theme.css` 尚未被 import，不影響現有畫面）。

- [ ] **Step 8：Commit**

```bash
git add tsconfig.json src/theme.ts src/app/theme.css scripts/gen-theme.mts scripts/check-contrast.mts scripts/check-colors.mts
git commit -m "feat: add design tokens (theme.ts) with generated Tailwind theme and colour/contrast checks"
```

---

### Task T2：中文字型子集化管線

**規格**：§4.2、§4.2.1、§10.10
**模型**：sonnet
**檔案**：
- Create：`scripts/subset-fonts.mts`、`scripts/check-fonts.mts`、`media-src/fonts/NotoSansTC-Regular.otf`、`media-src/fonts/NotoSansTC-Bold.otf`、`media-src/fonts/OFL.txt`、`src/fonts/generated/NotoSansTC-400.woff2`、`src/fonts/generated/NotoSansTC-700.woff2`
- Modify：`media-src/README.md`（說明字型來源）

**下載**：已核准（D2）。只下載下面列出的 3 個檔，不要下載 release 附的 zip。

- [ ] **Step 1：取得原始 OTF 與授權檔（共 3 個檔）**

1. 確認最新 Sans 版本的 tag（撰寫時為 `Sans2.004`，2022-01-27 發布；之後只有 Serif 版本）：

```bash
curl -s "https://api.github.com/repos/notofonts/noto-cjk/releases?per_page=10" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).map(r=>r.tag_name).filter(t=>t.startsWith('Sans'))[0]))"
```

   若印出的不是 `Sans2.004`，把下面的 `TAG` 換成印出的值，並先在 `https://github.com/notofonts/noto-cjk/tree/<tag>/Sans/SubsetOTF/TC` 確認檔案仍在同一路徑。

2. 只下載這 3 個檔（release 附的 zip 每個 95–473 MB，不要下載）：

```bash
TAG=Sans2.004
BASE="https://raw.githubusercontent.com/notofonts/noto-cjk/$TAG"
mkdir -p media-src/fonts
curl -fL -o media-src/fonts/NotoSansTC-Regular.otf "$BASE/Sans/SubsetOTF/TC/NotoSansTC-Regular.otf"
curl -fL -o media-src/fonts/NotoSansTC-Bold.otf "$BASE/Sans/SubsetOTF/TC/NotoSansTC-Bold.otf"
curl -fL -o media-src/fonts/OFL.txt "$BASE/LICENSE"
wc -c media-src/fonts/*
head -3 media-src/fonts/OFL.txt
```

   預期（`Sans2.004`）：Regular 5,683,368 bytes、Bold 5,839,972 bytes、`OFL.txt` 4,301 bytes，且開頭是 SIL Open Font License 1.1 的文字。

3. **後備**（只在下載失敗時使用）：複製本機已安裝的同名字型（撰寫時確認此機器的 `C:/Windows/Fonts` 有這兩個檔），並記下字型版本：

```bash
cp /c/Windows/Fonts/NotoSansTC-Regular.otf /c/Windows/Fonts/NotoSansTC-Bold.otf media-src/fonts/
node -e "const { create } = require('fontkit'); const fs = require('fs'); for (const w of ['Regular', 'Bold']) console.log(w, create(fs.readFileSync('media-src/fonts/NotoSansTC-' + w + '.otf')).version)"
```

   這條路沒有 `OFL.txt`；README 改為引用授權網址 `https://openfontlicense.org`。

4. 在 `media-src/README.md` 末尾加一段（只寫實際採用的那條來源，填入實際 tag 或版本字串）：

```md
## fonts/

- `NotoSansTC-Regular.otf` (400) and `NotoSansTC-Bold.otf` (700): Noto Sans TC, SubsetOTF/TC.
- Source: https://github.com/notofonts/noto-cjk, release tag `Sans2.004`, raw files from
  `Sans/SubsetOTF/TC/` (or: copied from `C:/Windows/Fonts`, font version as printed by fontkit).
- License: SIL Open Font License 1.1, see `OFL.txt` (the same tag's `LICENSE` file).
- `npm run gen:fonts` subsets them into `src/fonts/generated/` (spec §4.2.1). Do not edit the generated files by hand.
```

- [ ] **Step 2：寫 `scripts/subset-fonts.mts`**

```ts
// Spec §4.2.1: one character list (every non-ASCII code point in src/**/*.ts(x): content, UI strings, route metadata)
// drives both the missing-glyph check and the subset. Missing CJK glyph, or a weight over 200 KB, → exit 1 and that weight
// is not written (spec §10.10; stricter than §4.2.1's 250 KB warning, decided in the 2026-12-12 review, plan §4 D16).
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import { create } from "fontkit";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const FONTS = [
  { src: "media-src/fonts/NotoSansTC-Regular.otf", out: "src/fonts/generated/NotoSansTC-400.woff2" },
  { src: "media-src/fonts/NotoSansTC-Bold.otf", out: "src/fonts/generated/NotoSansTC-700.woff2" },
];
// Checked ranges only (spec §4.2.1). Other symbols (✕ ⁻ ⁵ …) fall back to IBM Plex / system fonts.
const CJK = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/u;
const MAX_BYTES = 200 * 1024;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (extname(full) === ".ts" || extname(full) === ".tsx") out.push(full);
  }
  return out;
}

const chars = new Set<string>();
for (const file of walk(join(ROOT, "src"))) {
  for (const ch of readFileSync(file, "utf8")) if (ch.codePointAt(0)! > 0x7f) chars.add(ch);
}
const text = [...chars].sort().join("");
const cjkCount = [...chars].filter((c) => CJK.test(c)).length;

let failed = false;
for (const f of FONTS) {
  const source = readFileSync(join(ROOT, f.src));
  const font = create(source) as { hasGlyphForCodePoint(cp: number): boolean };
  const missing = [...chars].filter((c) => CJK.test(c) && !font.hasGlyphForCodePoint(c.codePointAt(0)!));
  if (missing.length) {
    console.error(`✗ ${f.src} lacks ${missing.length} CJK glyph(s): ${missing.join(" ")}`);
    failed = true;
    continue;
  }
  const woff2 = await subsetFont(source, text, { targetFormat: "woff2" });
  const kb = (woff2.length / 1024).toFixed(1);
  if (woff2.length > MAX_BYTES) {
    console.error(`✗ ${f.out}: ${kb} KB exceeds the 200 KB limit (spec §10.10)`);
    failed = true;
    continue;
  }
  const target = join(ROOT, f.out);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, woff2);
  console.log(`✓ ${f.out}: ${kb} KB (${chars.size} code points, ${cjkCount} CJK)`);
}
if (failed) process.exit(1);
```

- [ ] **Step 3：缺字檢查的失敗測試**

建立一個含「檢查範圍內、但字型沒有」字元的暫時檔。U+FFEF 在 U+FF00–FFEF 範圍內且未指派，任何字型都沒有。腳本讀的是原始字元、不解碼跳脫序列，所以要寫入真正的字元：

```bash
node -e "require('fs').writeFileSync('src/__glyph_probe.ts', 'export const p = \"\\uFFEF\";\\n')"
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/subset-fonts.mts; echo "exit=$?"
rm src/__glyph_probe.ts
```

預期：兩個字重都印出 `✗ ... lacks 1 CJK glyph(s)`，且 `exit=1`。確認暫時檔已刪除。

- [ ] **Step 4：正式產生並檢查大小、決定性**

```bash
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/subset-fonts.mts
first=$(sha256sum src/fonts/generated/*.woff2)
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/subset-fonts.mts
[ "$first" = "$(sha256sum src/fonts/generated/*.woff2)" ] && echo deterministic
```

預期：兩個字重各約 170 KB（規格實測值）、皆 ≤ 200 KB；第二次輸出 `deterministic`。若任一字重超過 200 KB，腳本以 exit 1 結束（`prebuild` 因此讓 build 失敗）：停下回報實際大小，不要放寬門檻。

- [ ] **Step 4b：`scripts/check-fonts.mts`（讓 `npm run check` 與 CI 也擋 200 KB）**

```ts
// Spec §10.10: every committed Noto Sans TC subset weight must be ≤ 200 KB (pass/fail). T7 wires it into `npm run check`.
import { statSync } from "node:fs";

const MAX_BYTES = 200 * 1024;
let failed = false;
for (const weight of ["400", "700"]) {
  const file = `src/fonts/generated/NotoSansTC-${weight}.woff2`;
  const { size } = statSync(file);
  const kb = (size / 1024).toFixed(1);
  if (size > MAX_BYTES) {
    console.error(`✗ ${file}: ${kb} KB exceeds 200 KB`);
    failed = true;
  } else console.log(`✓ ${file}: ${kb} KB`);
}
if (failed) process.exit(1);
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-fonts.mts` → 預期兩行 `✓`。

> 本任務不接 `layout.tsx`、不刪舊字型；T7 負責。

- [ ] **Step 5：Commit**

```bash
git add scripts/subset-fonts.mts scripts/check-fonts.mts media-src/fonts media-src/README.md src/fonts/generated
git commit -m "feat: subset Noto Sans TC 400/700 from the site's own character list"
```

---

### Task T3：內容 schema 與去重

**規格**：§5.3、§6.3、§6.7、§8（拆 SLIDES 的內容端）、§9、§10.5
**模型**：**opus**（大範圍內容重組，必須逐字保留原文）
**檔案**：
- Create：`scripts/check-content.mts`、`src/content/{stats,architecture,sections,hero,process,site}.ts`、`src/content/details/{architecture,process,outcomes}.ts`
- Rename：`src/content/details/methodology.ts` → `src/content/details/delivery.ts`（`git mv`）
- Modify：`src/content/detailTypes.ts`、`src/content/details/{technology,contact,careers,index}.ts`、`src/components/chrome/InspectPanel.tsx`（只改 stats 讀法）、`src/components/OranoExperience.tsx`（只改 DETAILS 查詢一行）、`src/components/chrome/HeroLanding.tsx`（只刪 chips：裡面的 `≤4hr`、`≥95%`、`100%` 是 `stats.ts` 以外的數字，會讓 `check:content` 失敗）
- Delete：`src/content/details/{home,about,solutions}.ts`

**原則**：只搬移、拆分、去重，**字串逐字複製**（含全形標點、空白、`—`／`–` 的差異）。下表是唯一的對應依據：

| 來源 | 去向 |
|---|---|
| `config.ts` `SLIDES[0].description`/`descriptionEn`（home 卡面文案） | `hero.ts` `HERO.subtitle` |
| `HeroLanding.tsx` h1 兩行（中：`把設備數據，`＋`鍛造成可決策的智能。`；英：`Forge equipment data`＋` `＋`into actionable decisions.`） | `hero.ts` `HERO.headline` |
| about 第 1 節「使命與定位」list 4 項 | `hero.ts` `HERO.positioning` |
| about 第 1 節 figure（光刻機照片） | 捨棄（第 1 張投影片沒有近觀） |
| home 第 1 節「數字說話」 | `3yr` → `stats.tco`；`≤4hr`、`≥95%`、`Gate×8` 與成果區重複 → 捨棄；`AI Fabric`、`NVMe Lake` 非數字、與技術規格重複 → 捨棄 |
| home 第 2 節六層 defs（長描述）與 figure | 捨棄（D6） |
| home 第 3 節「全棧能力」6 卡 | 只取 `title` → `MODULES[].name` |
| about 第 2 節六層 defs | `desc` 以「·」拆成 `LAYERS[].components`；前兩項以「 · 」連接為 `short`（D5） |
| about 第 3 節「治理與責任」（含 figure） | `details/delivery.ts` `GOVERNANCE`（新的近觀第 2 節） |
| about 第 4 節「關鍵數字」與 backdrop | 全部與其他數字重複 → 捨棄 |
| solutions 第 1 節「六大解決方案」6 卡 | `body`、`tag` → `MODULES[]`；figure（CVD 腔體）留在 `details/architecture.ts` |
| solutions 第 2 節「8 大工藝設備 × 前沿 AI 對標」8 卡 | `process.ts` `PROCESSES`（依序加 id）；figure 留在 `details/process.ts` |
| solutions 第 3 節「成果與承諾」stats | `stats.ts`（7 項的值、標籤、說明基準）；figure 留在 `details/outcomes.ts` |
| solutions 第 4 節「六層架構解決框架」 | `tag` → `LAYERS[].tag`；`desc` 在第一個句號（中文「。」／英文「. 」）切為 `pain` 與 `approach`，兩段都保留自身句尾標點 |
| solutions lede | `architecture.ts` `ARCHITECTURE_LEDE` |
| `config.ts` `SLIDES[2].description` 第一句 | `architecture.ts` `ARCHITECTURE_SUMMARY`（第 2 張卡面的一句話摘要） |
| technology 第 1 節「韌性指標」stats | `7`、`800Gb/s` → `stats.fab300Modules`、`stats.bandwidth`；近觀改為 `{ kind: "stats", ids: STAT_GROUPS.technology }` |
| technology 第 2–6 節 | 留在 `details/technology.ts`，另以具名常數匯出供網站使用 |
| technology 第 6 節「等保 2.0 三級」的 `desc` | **使用者 2026-12-12 核准的唯一文案修改（D8）**：把「三級認證」措辭改為「對齊中國網路安全等級保護 2.0 三級」。zh `中國網路安全等級保護 2.0 三級認證，適用於關鍵資訊基礎設施的安全要求。` → `對齊中國網路安全等級保護 2.0 三級，適用於關鍵資訊基礎設施的安全要求。`；en `China Cybersecurity Multi-Level Protection Standard 2.0 Level 3 certification for critical information infrastructure.` → `Aligned with MLPS 2.0 Level 3 for critical information infrastructure.`（`term`、`tag` 不動） |
| methodology 第 1 節表格 | `details/delivery.ts` `WORKSTREAM_TABLE`；欄位 1–4 → `PHASES` |
| methodology 第 2 節 stats | 與成果區重複 → 捨棄 |
| methodology 第 3、4 節 | `RISKS`、`REPLICATION`；第 4 節的 `backdrop` 刪除（§4.1.1：影像不可在文字下方） |
| contact 第 3 節 `backdrop` | 刪除（同上） |
| contact 第 3 節 list | 拆成 `DIRECT_CONTACT: { label, detail }[]`（在第一個「：」／「: 」切開） |
| careers 第 3 節 stats | `8 Gates`、`100%` 與成果區重複 → 引用 `gates`、`archive`（D13）；`1 A`、`3 Tiers`、`Quarterly` → `stats.raci`、`riskTiers`、`drDrills` |
| `config.ts` `HEADER_LABEL`/`_EN`、`MENU_LABEL`/`_EN` | **複製**到 `site.ts` `UI.presentTagline`、`UI.presentMenuLabel`（`config.ts` 的原本由 T18 刪除） |

- [ ] **Step 1：先寫 `scripts/check-content.mts`（此時失敗）**

```ts
// Spec §10.5: stats only in src/content/stats.ts; six-layer definitions only in src/content/architecture.ts.
// Prose that merely mentions a metric (e.g. "RTO ≤ 4hr") is allowed; exact stat values as string literals are not.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { STATS } from "../src/content/stats.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const rel = (p: string) => relative(ROOT, p).split(sep).join("/");
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if ([".ts", ".tsx"].includes(extname(full))) out.push(full);
  }
  return out;
}

const problems: string[] = [];
const LAYER_TERM = /zh:\s*"L[1-6] [^"]*層"/;
const values = Object.values(STATS).map((s) => s.value);

for (const file of walk(join(ROOT, "src"))) {
  const r = rel(file);
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    const at = `${r}:${i + 1}`;
    if (r !== "src/content/architecture.ts" && LAYER_TERM.test(line)) problems.push(`[layer] ${at}  ${line.trim()}`);
    if (r === "src/content/stats.ts") return;
    for (const v of values) {
      const quoted = [`"${v}"`, `'${v}'`, `\`${v}\``].some((q) => line.includes(q));
      const jsxText = line.includes(`>${v}<`);
      // In components a bare number or percentage ("7", "100%") is usually CSS/props; only JSX text counts there.
      const pureNumber = /^\d+%?$/.test(v);
      const isContent = r.startsWith("src/content/");
      if (jsxText || (quoted && (isContent || !pureNumber))) problems.push(`[stat] ${at}  ${v}`);
    }
  });
}
for (const gone of ["home", "about", "solutions"]) {
  const p = `src/content/details/${gone}.ts`;
  if (existsSync(join(ROOT, p))) problems.push(`[file] ${p} should have been merged away`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n✗ ${problems.length} single-source violation(s)`);
  process.exit(1);
}
console.log(`✓ content: ${values.length} stats only in stats.ts; layers only in architecture.ts`);
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-content.mts`
預期：FAIL（`stats.ts` 尚不存在）。

- [ ] **Step 2：`src/content/detailTypes.ts`**

替換為（保留原本檔頭註解第一段，`backdrop` 移除）：

```ts
import type { StatId } from "./stats";

/** Bilingual string. `en` falls back to `zh` at render time if left empty. */
export type I18n = { zh: string; en: string };

export interface DefItem {
  term: I18n;
  desc: I18n;
  tag?: I18n;
}
export interface CardItem {
  title: I18n;
  body: I18n;
  tag?: I18n;
}

/** Interactive components that a /present detail panel can embed (spec §6.7). */
export type ComponentId = "architecture" | "process";

/** One renderable block inside a section. */
export type DetailBlock =
  /** Stat grid — values come ONLY from src/content/stats.ts (spec §10.5). */
  | { kind: "stats"; ids: readonly StatId[] }
  | { kind: "table"; columns: I18n[]; rows: I18n[][] }
  | { kind: "defs"; items: DefItem[] }
  | { kind: "cards"; items: CardItem[] }
  | { kind: "list"; items: I18n[] }
  | { kind: "component"; id: ComponentId };

/** A collapsible section in the inspect panel. No `backdrop`: images never sit under text (spec §4.1.1). */
export interface DetailSection {
  heading: I18n;
  kicker?: string;
  figure?: { src: string; alt: I18n; poster?: string };
  block: DetailBlock;
}

/** All drill-down content for one /present slide. */
export interface SlideDetail {
  slug: string;
  lede?: I18n;
  sections: DetailSection[];
}
```

- [ ] **Step 3：`src/content/stats.ts`**

基準：solutions 第 3 節的值、標籤、說明（逐字）；值統一去掉空白（`≤ 4hr` → `≤4hr`，§2 指出的不一致）；`tco` 來自 home 第 1 節；`fab300Modules`、`bandwidth` 來自 technology 第 1 節；`raci`、`riskTiers`、`drDrills` 來自 careers 第 3 節。

```ts
import type { I18n } from "./detailTypes";

/** Every number shown anywhere on the site lives here (spec §6.7, §10.5). */
export interface Stat {
  value: string;
  label: I18n;
  sub?: I18n;
}

export const STATS = {
  rto: { value: "≤4hr", label: { zh: "DR RTO", en: "DR RTO" }, sub: { zh: "關鍵系統 · 溫備援跨區域", en: "Critical systems · cross-region warm standby" } },
  rpo: { value: "≤15min", label: { zh: "DR RPO", en: "DR RPO" }, sub: { zh: "異步複製 · 數據損失上限", en: "Async replication · data-loss ceiling" } },
  slo: { value: "≥95%", label: { zh: "系統 SLO", en: "System SLO" }, sub: { zh: "全系統可用性 · SOC 24×7 監控", en: "Full-system availability · SOC 24×7 monitoring" } },
  yield: { value: "≥90%", label: { zh: "良率目標", en: "Yield Target" }, sub: { zh: "SPC/YMS 閉環 · APC R2R+FDC", en: "SPC/YMS loop · APC R2R+FDC" } },
  aiCoverage: { value: "8/8", label: { zh: "工藝設備 AI 覆蓋", en: "Tool-Level AI Coverage" }, sub: { zh: "每台機台對標 2024–2026 年前沿模型", en: "Every tool matched to a 2024–2026 frontier model" } },
  gates: { value: "8 Gate", label: { zh: "交付管控", en: "Delivery Governance" }, sub: { zh: "四階段 · RACI 唯一 A · 三級升級", en: "4 phases · single RACI A · 3-level escalation" } },
  archive: { value: "100%", label: { zh: "模板歸檔", en: "Template Archive" }, sub: { zh: "跨廠複製就緒 · 知識資產保全", en: "Cross-fab replication ready · knowledge-asset preservation" } },
  tco: { value: "3yr", label: { zh: "3 年 TCO", en: "3-yr TCO" }, sub: { zh: "一次性建置 + 年度維運，三年全生命週期", en: "One-time build + annual managed services · three-year total lifecycle" } },
  fab300Modules: { value: "7", label: { zh: "FAB300 模組", en: "FAB300 Modules" }, sub: { zh: "高量產 MES 全模組", en: "Full HVM MES module set" } },
  bandwidth: { value: "800Gb/s", label: { zh: "網絡頻寬", en: "Network Bandwidth" }, sub: { zh: "XDR 全互聯", en: "XDR full interconnect" } },
  raci: { value: "1 A", label: { zh: "每議題唯一負責人", en: "Accountable per Issue" }, sub: { zh: "RACI 強制執行，無層級審批迴圈", en: "RACI enforced, no approval loops" } },
  riskTiers: { value: "3 Tiers", label: { zh: "風險升級", en: "Risk Escalation" }, sub: { zh: "紅 / 黃 / 綠，透明可視", en: "Red / Amber / Green — always visible" } },
  drDrills: { value: "Quarterly", label: { zh: "DR 演練", en: "DR Drills" }, sub: { zh: "納入季度 Review 閉環", en: "integrated into the quarterly review cycle" } },
} as const satisfies Record<string, Stat>;

export type StatId = keyof typeof STATS;

export const STAT_GROUPS = {
  /** §5.3 區段 1 預設的 4 個關鍵數字 */
  hero: ["rto", "slo", "aiCoverage", "archive"],
  /** §5.3 區段 4 數字網格 */
  outcomes: ["rto", "rpo", "slo", "yield", "aiCoverage", "gates", "archive", "tco"],
  /** §7.4 第 4 張卡面的 2–3 個大數字（D12） */
  outcomesFace: ["rto", "slo", "yield"],
  /** technology 近觀第 1 節 */
  technology: ["rto", "rpo", "fab300Modules", "bandwidth"],
  /** /careers 文化數字（D13） */
  culture: ["gates", "raci", "riskTiers", "drDrills", "archive"],
} as const satisfies Record<string, readonly StatId[]>;
```

（上面每個字串已與來源檔逐字核對；執行時仍以來源檔為準再比對一次。）

- [ ] **Step 4：`src/content/architecture.ts`**

```ts
import type { I18n } from "./detailTypes";

export type LayerId = "L1" | "L2" | "L3" | "L4" | "L5" | "L6";
export type ModuleId = "compute" | "mes" | "fabric" | "security" | "dr" | "integration";

/** The ONLY definition of the six layers (spec §6.7, §10.5). */
export interface Layer {
  id: LayerId;
  name: I18n;
  /** Box subtitle in the diagram (plan §4 D5: first two components of about §2). */
  short: I18n;
  /** Commitment tag (solutions §4). */
  tag: I18n;
  pain: I18n;
  approach: I18n;
  components: I18n[];
}

export interface Module {
  id: ModuleId;
  name: I18n;
  tag: I18n;
  body: I18n;
  /** Layers this module spans (spec §6.3, user-confirmed 2026-12-12). */
  layers: LayerId[];
}

/** One-sentence summary for /present slide 2 (first sentence of the old SLIDES[2] description). */
export const ARCHITECTURE_SUMMARY: I18n = {
  zh: "六層架構不只是技術分層——它是六個明確的解題框架。",
  en: "The six-layer stack is not just a technical taxonomy — it is six explicit problem-solving frameworks.",
};

/** Lede of the /present slide 2 detail panel (solutions lede). */
export const ARCHITECTURE_LEDE: I18n = {
  zh: "六層架構，六個明確的解題框架，8 大工藝設備逐台對標前沿 AI — 從設備訊號採集、到 AI 決策閉環、再到跨區域業務連續性，每一層以合約 SLA 為後盾。",
  en: "Six explicit problem-solving frameworks, with all eight process tool types matched to frontier AI — from equipment signal ingestion to AI decision loops to cross-region business continuity, each layer backed by contractual SLA.",
};

export const LAYERS: readonly Layer[] = [
  {
    id: "L1",
    name: { zh: "L1 輸入層", en: "L1 Input Layer" },
    short: { zh: "8 大工藝設備全數接入 · SECS-GEM / GEM300", en: "All 8 process tool classes connected · SECS-GEM / GEM300" },
    tag: { zh: "協議統一輸出", en: "Unified protocol output" },
    pain: { zh: "異質機台協議分歧，訊號孤立，無法統一進入數據管道。", en: "Heterogeneous equipment protocols isolate signals from the data pipeline." },
    approach: {
      zh: "8 大工藝機台 SECS-GEM/GEM300 接入、OPC UA 廠務整合與邊緣預處理節點實現協議統一輸出。",
      en: "8 process tool types via SECS-GEM/GEM300, OPC UA facility integration, and edge pre-processing nodes deliver unified protocol output.",
    },
    components: [
      { zh: "8 大工藝設備全數接入", en: "All 8 process tool classes connected" },
      { zh: "SECS-GEM / GEM300", en: "SECS-GEM / GEM300" },
      { zh: "逐台 AI／數字孿生", en: "per-tool AI and digital twins" },
      { zh: "OPC UA 廠務", en: "OPC UA facilities" },
    ],
  },
  {
    id: "L2",
    name: { zh: "L2 數據層", en: "L2 Data Layer" },
    short: { zh: "Historian 時序歸檔 · NVMe Lakehouse", en: "Time-series Historian · NVMe Lakehouse" },
    tag: { zh: "NVMe 結構化數據湖", en: "Structured NVMe data lake" },
    pain: {
      zh: "高頻設備波形數據量大、時序複雜，傳統資料庫無法支撐 AI 特徵工程與 EDA 分析。",
      en: "High-frequency waveform volume and time-series complexity exceed traditional DB capacity for AI feature engineering and EDA.",
    },
    approach: {
      zh: "Historian 時序歸檔、Lakehouse EDA 高頻採集與 NVMe 數據湖構成結構化數據管道。",
      en: "Historian, Lakehouse EDA ingestion, and NVMe data lake form a structured pipeline.",
    },
    components: [
      { zh: "Historian 時序歸檔", en: "Time-series Historian" },
      { zh: "NVMe Lakehouse", en: "NVMe Lakehouse" },
      { zh: "EDA 高頻採集", en: "EDA high-frequency acquisition" },
    ],
  },
  {
    id: "L3",
    name: { zh: "L3 算力層", en: "L3 Compute Layer" },
    short: { zh: "GB300 NVL72 AI Fabric · HGX B300 推理", en: "GB300 NVL72 AI Fabric · HGX B300 inference" },
    tag: { zh: "AI Fabric 決策算力", en: "AI Fabric decision compute" },
    pain: {
      zh: "AI 訓練與即時推理需要超算級算力，普通伺服器集群無法支撐 Digital Twin 與 Agentic RAG 同時運行。",
      en: "AI training and real-time inference require supercomputing-grade density standard clusters cannot sustain for Digital Twin and Agentic RAG concurrently.",
    },
    approach: {
      zh: "3 × GB300 NVL72 液冷 AI Fabric、4 × HGX B300 與 Quantum-X800 800Gb/s XDR 全互聯解決此問題。",
      en: "3 × GB300 NVL72 liquid-cooled AI Fabric, 4 × HGX B300, and Quantum-X800 800Gb/s XDR full mesh address this.",
    },
    components: [
      { zh: "GB300 NVL72 AI Fabric", en: "GB300 NVL72 AI Fabric" },
      { zh: "HGX B300 推理", en: "HGX B300 inference" },
      { zh: "800Gb/s Fabric", en: "800Gb/s fabric" },
    ],
  },
  {
    id: "L4",
    name: { zh: "L4 應用層", en: "L4 Application Layer" },
    short: { zh: "Agentic RAG / LLM · Digital Twin（Omniverse）", en: "Agentic RAG / LLM · Digital Twin (Omniverse)" },
    tag: { zh: "HVM MES 自動決策", en: "HVM MES automated decisions" },
    pain: {
      zh: "製程知識分散在人腦與 Excel，機台異常後靠工程師人工研判，決策閉環耗時且無法規模化。",
      en: "Process knowledge is fragmented across engineers and spreadsheets; post-alarm diagnosis is manual and unscalable.",
    },
    approach: {
      zh: "FAB300 HVM MES 整合 Agentic RAG/LLM 推理與 NVIDIA Omniverse Digital Twin，實現自動決策閉環。",
      en: "FAB300 HVM MES with Agentic RAG/LLM reasoning and NVIDIA Omniverse Digital Twin closes the automated decision loop.",
    },
    components: [
      { zh: "Agentic RAG / LLM", en: "Agentic RAG / LLM" },
      { zh: "Digital Twin（Omniverse）", en: "Digital Twin (Omniverse)" },
      { zh: "高量產 MES 平台（FAB300）", en: "MES (FAB300)" },
    ],
  },
  {
    id: "L5",
    name: { zh: "L5 治理層", en: "L5 Governance Layer" },
    short: { zh: "CCC 中控台 · SOC 24×7", en: "CCC control center · SOC 24×7" },
    tag: { zh: "IEC 62443 雙域合規", en: "IEC 62443 dual-domain compliance" },
    pain: {
      zh: "OT 與 IT 網絡邊界模糊，合規要求多軌並行，APT 攻擊與內部威脅難以統一可視化與響應。",
      en: "OT/IT boundaries are blurring; multi-track compliance and APT threats lack unified visibility and automated response.",
    },
    approach: {
      zh: "SOC 24×7 SIEM/SOAR 加 OT 入侵偵測，對齊 IEC 62443 / SEMI E187 / 等保 2.0 三級合規底座。",
      en: "SOC 24×7 SIEM/SOAR with OT intrusion detection, aligned to IEC 62443 / SEMI E187 / MLPS 2.0 Level 3.",
    },
    components: [
      { zh: "CCC 中控台", en: "CCC control center" },
      { zh: "SOC 24×7", en: "SOC 24×7" },
      { zh: "OT 入侵偵測與資產可視化", en: "OT intrusion detection & asset visibility" },
      { zh: "合規底座", en: "compliance base" },
    ],
  },
  {
    id: "L6",
    name: { zh: "L6 備援層", en: "L6 Resilience Layer" },
    short: { zh: "溫備援跨區域 · 異步複製", en: "Warm standby cross-region · async replication" },
    tag: { zh: "RTO ≤ 4hr 業務連續", en: "RTO ≤ 4hr business continuity" },
    pain: {
      zh: "晶圓廠停機成本極高，單點故障或區域性災難需要架構級保障而非事後補救。",
      en: "Extreme fab downtime cost from single-point failure or regional disaster requires architecture-level guarantees, not reactive fixes.",
    },
    approach: {
      zh: "跨區域溫備援、異步複製與 SD-WAN 雙 ISP 確保 RTO ≤ 4hr / RPO ≤ 15min，DR 季度演練納入治理閉環。",
      en: "Cross-region warm-standby, async replication, and SD-WAN dual-ISP deliver RTO ≤ 4hr / RPO ≤ 15min with quarterly DR drills in the governance cycle.",
    },
    components: [
      { zh: "溫備援跨區域", en: "Warm standby cross-region" },
      { zh: "異步複製", en: "async replication" },
      { zh: "SD-WAN 雙 ISP", en: "SD-WAN dual ISP" },
      { zh: "RTO ≤ 4hr / RPO ≤ 15min", en: "RTO ≤ 4hr / RPO ≤ 15min" },
    ],
  },
];

export const MODULES: readonly Module[] = [
  {
    id: "compute",
    name: { zh: "AI 算力與儲存", en: "AI Compute & Storage" },
    tag: { zh: "GB300 NVL72 + HGX B300", en: "GB300 NVL72 + HGX B300" },
    body: {
      zh: "晶圓廠 AI 工作負載（Digital Twin、Agentic RAG、FDC）要求超算密度算力，普通 GPU 集群無法在生產環境維持足夠吞吐。交付 3 × GB300 NVL72 液冷 AI Fabric、4 × HGX B300 邊緣推理節點與 NVMe 數據湖全鏈路儲存。",
      en: "Fab AI workloads — Digital Twin, Agentic RAG, FDC feature extraction — demand supercomputing density. Delivers 3 × GB300 NVL72 liquid-cooled AI Fabric, 4 × HGX B300 edge inference nodes, and a full-pipeline NVMe data lake.",
    },
    layers: ["L2", "L3"],
  },
  {
    id: "mes",
    name: { zh: "製造執行 MES", en: "Manufacturing Execution MES" },
    tag: { zh: "FAB300 · GEM300", en: "FAB300 · GEM300" },
    body: {
      zh: "高量產晶圓廠在 HVM 規模下需要 WIP 自動調度、良率閉環與 EAP 深度整合，一般 MES 平台在爬坡期間瓶頸明顯。FAB300 MES 平台完整七模組上線，8 大工藝機台 SECS-GEM/GEM300 聯調，對齊 ISA-95 L3↔L4。",
      en: "HVM fabs require WIP auto-dispatch, yield loop closure, and deep EAP integration at scale — generic MES platforms bottleneck during ramp. Delivers FAB300 with all 7 modules live, 8 process tool types via SECS-GEM/GEM300, aligned to ISA-95 L3–L4.",
    },
    layers: ["L1", "L4"],
  },
  {
    id: "fabric",
    name: { zh: "高速網絡 Fabric", en: "High-Speed Network Fabric" },
    tag: { zh: "800Gb/s XDR InfiniBand", en: "800Gb/s XDR InfiniBand" },
    body: {
      zh: "AI Fabric 東西向計算帶寬、MES 南北向生產流量、DR 廣域鏈路三類需求共存，傳統以太網架構無法同時滿足超低延遲與生產網可靠性隔離。Quantum-X800 800Gb/s XDR InfiniBand 搭配 Spectrum-X SN5600 與 SD-WAN 雙 ISP 分層交付。",
      en: "AI Fabric east–west compute, MES north–south production, and DR WAN links coexist in one fab. Quantum-X800 800Gb/s XDR InfiniBand, Spectrum-X SN5600 Ethernet, and SD-WAN dual-ISP deliver layered isolation for all three traffic classes.",
    },
    layers: ["L3", "L6"],
  },
  {
    id: "security",
    name: { zh: "資訊安全 OT/IT", en: "OT/IT Security" },
    tag: { zh: "IEC 62443 · SOC 24×7", en: "IEC 62443 · SOC 24×7" },
    body: {
      zh: "晶圓廠 OT 與 IT 網絡邊界日益模糊，IEC 62443 / SEMI E187 / 等保 2.0 三級多軌合規並行，威脅響應缺乏自動化閉環。OT 入侵偵測與資產可視化、SOC 24×7 SIEM/SOAR 驅動、CCC 中控台統一告警。",
      en: "Fab OT/IT boundaries are increasingly porous under multi-track compliance (IEC 62443 / SEMI E187 / MLPS 2.0 Level 3). OT intrusion detection and asset visibility, SOC 24×7 SIEM/SOAR, and CCC unified alert management close the threat response loop.",
    },
    layers: ["L5"],
  },
  {
    id: "dr",
    name: { zh: "異地備援 DR", en: "Disaster Recovery DR" },
    tag: { zh: "RTO ≤ 4hr · RPO ≤ 15min", en: "RTO ≤ 4hr · RPO ≤ 15min" },
    body: {
      zh: "晶圓廠單次非計劃停機損失極高，事後備份策略在 AI 工作負載場景下無效，需架構級 RTO/RPO 保障。跨區域溫備援加異步複製確保 RTO ≤ 4hr / RPO ≤ 15min，2 × HGX B300 維持 DR 期間 AI 決策持續。",
      en: "A single unplanned outage carries extreme cost; post-hoc backups fail for AI workloads — architecture-level RTO/RPO guarantees are required. Cross-region warm-standby with async replication delivers RTO ≤ 4hr / RPO ≤ 15min; 2 × HGX B300 keeps AI inference live during DR.",
    },
    layers: ["L6", "L3"],
  },
  {
    id: "integration",
    name: { zh: "企業整合", en: "Enterprise Integration" },
    tag: { zh: "ISA-95 L3↔L4 · OPC UA", en: "ISA-95 L3↔L4 · OPC UA" },
    body: {
      zh: "ISA-95 L3 製造執行層與 L4 企業管理層（ERP、PLM）長期割裂，手工對賬與離線報表造成決策滯後。L3↔L4 雙向數據流架構整合 ERP、PLM、AMHS/MCS、LIMS、FMCS，以 OPC UA 與 SECS-GEM 統一接入。",
      en: "ISA-95 L3 and L4 (ERP, PLM) have long been siloed, causing decision lag via manual reconciliation and offline reports. Bidirectional L3↔L4 data-flow integrates ERP, PLM, AMHS/MCS, LIMS, and FMCS via OPC UA and SECS-GEM.",
    },
    layers: ["L4", "L1"],
  },
];

export const LAYER_BY_ID = Object.fromEntries(LAYERS.map((l) => [l.id, l])) as Record<LayerId, Layer>;
```

- [ ] **Step 5：`src/content/sections.ts`**

```ts
import type { I18n } from "./detailTypes";

export type SectionId = "hero" | "architecture" | "process" | "outcomes" | "delivery" | "technology" | "contact";

/** Equipment GLB under public/assets/models/equipment/ shown on the section's /present slide (spec §7.4). */
export type DeckModel =
  | "cluster_tool" | "litho_scanner" | "thinfilm_cvd" | "diffusion_furnace"
  | "wafer_processor" | "robot_arm" | "vacuum_chamber";

/** Shared by `/` and `/present`: section order and titles come ONLY from here (spec §6.7, §10.6). */
export interface Section {
  id: SectionId;
  /** 1-based; also the deck slide number. */
  order: number;
  title: I18n;
  /** English label; formatted per mode by siteKicker() / deckKicker(). */
  kicker: string;
  deckModel: DeckModel;
  navLabel: I18n;
}

// title.en / navLabel.en: 〔預設〕 pending user confirmation (plan §4 D4). kicker of "outcomes": plan §4 D9.
export const SECTIONS: readonly Section[] = [
  { id: "hero", order: 1, title: { zh: "定位", en: "Positioning" }, kicker: "FORGE", deckModel: "cluster_tool", navLabel: { zh: "定位", en: "Positioning" } },
  { id: "architecture", order: 2, title: { zh: "六層架構", en: "Six-Layer Architecture" }, kicker: "DEFINE", deckModel: "litho_scanner", navLabel: { zh: "架構", en: "Architecture" } },
  { id: "process", order: 3, title: { zh: "8 大工藝 × AI", en: "Eight Process Tools × Frontier AI" }, kicker: "RESOLVE", deckModel: "thinfilm_cvd", navLabel: { zh: "方案", en: "Solutions" } },
  { id: "outcomes", order: 4, title: { zh: "成果與承諾", en: "Outcomes & SLA" }, kicker: "OUTCOMES", deckModel: "diffusion_furnace", navLabel: { zh: "成果", en: "Outcomes" } },
  { id: "delivery", order: 5, title: { zh: "交付方法", en: "Delivery Methodology" }, kicker: "DELIVER", deckModel: "wafer_processor", navLabel: { zh: "交付", en: "Delivery" } },
  { id: "technology", order: 6, title: { zh: "技術深度", en: "Engineering Deep-Dive" }, kicker: "COMPUTE", deckModel: "robot_arm", navLabel: { zh: "技術", en: "Technology" } },
  { id: "contact", order: 7, title: { zh: "聯絡", en: "Contact" }, kicker: "ENGAGE", deckModel: "vacuum_chamber", navLabel: { zh: "聯絡", en: "Contact" } },
];

/** Header anchor nav (spec §5.2): 架構 · 方案 · 技術 · 交付. */
export const HEADER_NAV: readonly SectionId[] = ["architecture", "process", "technology", "delivery"];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s])) as Record<SectionId, Section>;

const pad = (n: number) => String(n).padStart(2, "0");
/** Scroll-site kicker, e.g. "// 02 · DEFINE". */
export const siteKicker = (s: Section) => `// ${pad(s.order)} · ${s.kicker}`;
/** /present kicker, e.g. "03 // RESOLVE" (spec §7.5). */
export const deckKicker = (s: Section) => `${pad(s.order)} // ${s.kicker}`;
```

- [ ] **Step 6：`src/content/hero.ts`、`src/content/site.ts`、`src/content/process.ts`**

`hero.ts`：

```ts
import type { I18n } from "./detailTypes";

export const HERO: { headline: I18n; subtitle: I18n; positioning: I18n[] } = {
  headline: { zh: "把設備數據，鍛造成可決策的智能。", en: "Forge equipment data into actionable decisions." },
  // = config.ts SLIDES[0].description / descriptionEn (home card copy), verbatim.
  subtitle: {
    zh: "8 大工藝機台逐台整合最前沿 AI — 數字孿生、物理仿真與生成式模型全數上線；從設備訊號、AI 決策閉環到跨區域異地備援，顯藝科技為您的晶圓廠交付並承擔 IT/OT+AI 全棧的建置、整合與維運責任，完整六層技術堆疊 100% 歸檔回您。",
    en: "Eight process tool types, every one integrating frontier AI — digital twins, physics simulation, generative models. From equipment signals to AI decision loops to cross-region disaster recovery, ShinyLogic delivers and owns the full IT/OT+AI stack build, integration, and operations for your fab. Complete six-layer stack, 100% archived back to you.",
  },
  // = about §1 list, verbatim.
  positioning: [
    { zh: "IT/OT+AI 全棧整合", en: "IT/OT+AI Full-Stack Integration" },
    { zh: "範圍界定的 SLA 交付", en: "Scope-bounded SLA delivery" },
    { zh: "100% 歸檔跨廠範本", en: "100%-archived cross-fab template" },
    { zh: "HVM 高量產", en: "HVM Scale" },
  ],
};
```

`site.ts`（中文取自規格；英文為〔預設〕D4；`presentTagline`、`presentMenuLabel` 逐字取自 `config.ts`）：

```ts
import type { I18n } from "./detailTypes";

export const SITE_NAME = "顯藝科技 ShinyLogic";
export const CONTACT_EMAIL = "quito@shinylogic.com";

/** UI strings. zh from the spec (except mainNav / langGroup / copied, see plan §4 D4); en marked 〔預設〕 pending user confirmation. */
export const UI = {
  ctaConsult: { zh: "預約技術諮詢", en: "Book a technical consultation" },
  ctaArchitecture: { zh: "看六層架構", en: "See the six-layer architecture" },
  presentMode: { zh: "簡報模式", en: "Presentation mode" },
  careers: { zh: "招募", en: "Careers" },
  mainNav: { zh: "主要導覽", en: "Main navigation" },
  langGroup: { zh: "語言", en: "Language" },
  viewByLayer: { zh: "依架構層", en: "By layer" },
  viewByModule: { zh: "依交付模組", en: "By delivery module" },
  pain: { zh: "痛點", en: "Pain point" },
  approach: { zh: "做法", en: "Approach" },
  components: { zh: "元件", en: "Components" },
  commitment: { zh: "承諾", en: "Commitment" },
  spans: { zh: "橫跨", en: "Spans" },
  feedbackLoop: { zh: "決策閉環：Agentic RAG 回饋製程配方", en: "Decision loop: Agentic RAG feeds back into process recipes" },
  standards: { zh: "遵循標準", en: "Standards we align to" },
  copyEmail: { zh: "複製 email", en: "Copy email" },
  copied: { zh: "已複製", en: "Copied" },
  fabName: { zh: "貴廠名稱", en: "Your fab name" },
  presentTagline: { zh: "把設備數據，鍛造成可決策的智能", en: "Forging equipment data into decision-grade intelligence" },
  presentMenuLabel: { zh: "探索六層全棧", en: "Explore the stack" },
} as const satisfies Record<string, I18n>;
```

`process.ts`：

```ts
import type { I18n } from "./detailTypes";

export type ProcessId = "lithography" | "etch" | "deposition" | "diffusion" | "implant" | "cmp" | "wetClean" | "metrology";
export interface Process {
  id: ProcessId;
  title: I18n;
  body: I18n;
  tag: I18n;
}

/** The 8 process tools × AI cards (spec §5.3 區段 3), moved verbatim from the old solutions.ts §2. */
export const PROCESSES: readonly Process[] = [
  // items[0..7] of solutions.ts "8 大工藝設備 × 前沿 AI 對標", in order, each with { id, title, body, tag } copied verbatim:
  // lithography = "01 光刻機", etch = "02 蝕刻機", deposition = "03 薄膜沉積", diffusion = "04 擴散與熱處理",
  // implant = "05 離子注入機", cmp = "06 化學機械研磨 CMP", wetClean = "07 濕法清洗", metrology = "08 量測與檢測"
];
```

> 上面 `PROCESSES` 的註解只是**搬移指示**；執行時要把 8 個物件逐字貼入，並刪除指示註解。完成後 `PROCESSES.length === 8`。

- [ ] **Step 7：重組 `src/content/details/`**

1. `git mv src/content/details/methodology.ts src/content/details/delivery.ts`，然後：
   - `slug: "delivery"`；lede 不變。
   - 以具名常數匯出、`slideDetail` 引用它們：`WORKSTREAM_TABLE`（第 1 節 block）、`PHASES: I18n[] = WORKSTREAM_TABLE.columns.slice(1)`、`GOVERNANCE: DefItem[]`（about 第 3 節 4 項逐字）、`RISKS: CardItem[]`（第 3 節）、`REPLICATION`（第 4 節的 `heading`、`kicker`、`figure`、`items`）。
   - `sections` 順序：工作流表、治理與責任（about 第 3 節的 heading／kicker／figure 原樣）、風險與合規、跨廠複製藍圖（**刪除 backdrop**）。刪除「成果與承諾」stats 節。
2. `details/technology.ts`：`slug: "technology"`；第 1 節 block 改 `{ kind: "stats", ids: STAT_GROUPS.technology }`；匯出 `COMPUTE`（第 2 節 defs items）、`ENGINES`（第 3 節）、`MES_MODULES`（第 4 節 list items）、`NETWORK`（第 5 節 cards items）、`STANDARDS`（第 6 節 defs items）。
3. `details/contact.ts`：`slug: "contact"`；刪除第 3 節 backdrop；匯出 `FLOW`（第 1 節 items）、`INQUIRY_TYPES`（第 2 節 items）、`DIRECT_CONTACT: { label: I18n; detail: I18n }[]`（第 3 節 4 項在第一個「：」／「: 」切開；email 一項的 detail 用 `CONTACT_EMAIL`），第 3 節 list 改為 `DIRECT_CONTACT.map((c) => ({ zh: `${c.label.zh}：${c.detail.zh}`, en: `${c.label.en}: ${c.detail.en}` }))`（畫面輸出與原文相同）。
4. `details/careers.ts`：第 3 節 block 改 `{ kind: "stats", ids: STAT_GROUPS.culture }`；其餘不動。
5. 新增 `details/architecture.ts`：

```ts
import type { SlideDetail } from "../detailTypes";
import { ARCHITECTURE_LEDE, LAYERS, MODULES } from "../architecture";

// T21 replaces both blocks with { kind: "component", id: "architecture" }.
export const slideDetail: SlideDetail = {
  slug: "architecture",
  lede: ARCHITECTURE_LEDE,
  sections: [
    {
      heading: { zh: "六層架構解決框架", en: "Six-Layer Solution Framework" },
      kicker: "// SOL.02 · SOLUTION FRAMEWORK",
      block: {
        kind: "defs",
        items: LAYERS.map((l) => ({ term: l.name, desc: { zh: l.pain.zh + l.approach.zh, en: `${l.pain.en} ${l.approach.en}` }, tag: l.tag })),
      },
    },
    {
      heading: { zh: "六大解決方案", en: "Six Solution Blocks" },
      kicker: "// SOL.03 · SOLUTION BLOCKS",
      figure: {
        src: "/assets/images/solutions-cvd-chamber.webp",
        alt: { zh: "薄膜 CVD 製程腔體工程剖視，300mm 晶圓置於加熱基座", en: "Engineering cutaway of a thin-film CVD chamber with a 300mm wafer on the heated pedestal" },
      },
      block: { kind: "cards", items: MODULES.map((m) => ({ title: m.name, body: m.body, tag: m.tag })) },
    },
  ],
};
```

6. 新增 `details/process.ts`（heading、kicker、figure 取自 solutions 第 2 節；block `{ kind: "cards", items: PROCESSES.map(({ title, body, tag }) => ({ title, body, tag })) }`，T21 改為 component）、`details/outcomes.ts`（heading、kicker、figure 取自 solutions 第 3 節；block `{ kind: "stats", ids: STAT_GROUPS.outcomes }`）。
7. `details/index.ts`：

```ts
import type { SlideDetail } from "../detailTypes";
import type { SectionId } from "../sections";
import { slideDetail as architecture } from "./architecture";
import { slideDetail as process } from "./process";
import { slideDetail as outcomes } from "./outcomes";
import { slideDetail as delivery } from "./delivery";
import { slideDetail as technology } from "./technology";
import { slideDetail as contact } from "./contact";

/** /present "近觀" panels keyed by section. Slide 1 (hero) has none (spec §7.4). */
export const DETAILS: Partial<Record<SectionId, SlideDetail>> = { architecture, process, outcomes, delivery, technology, contact };
```

8. 刪除 `details/home.ts`、`about.ts`、`solutions.ts`。

- [ ] **Step 8：讓兩個消費端編譯通過（最小修改）**

`InspectPanel.tsx` 的 `StatsBlock`：把 `block.items.map((item, i) => …)` 改為 `block.ids.map((id) => { const item = STATS[id]; … key={id} … })`，並 `import { STATS } from "@/content/stats";`。其餘樣式不動（T21 才改樣式）。`BlockRenderer` 不新增 `component` 分支：此階段沒有內容使用它，TS 也不要求窮舉；T21 才新增。

`HeroLanding.tsx`：刪除 `CHIPS_ZH`、`CHIPS_EN`、`const chips = …` 與 `{/* Chips */}` 那個 `<div>`；其他不動（T23 才改樣式）。

`OranoExperience.tsx`：`import { SECTIONS } from "@/content/sections";`，把兩處 `DETAILS[slide.slug]` 改為 `DETAILS[SECTIONS[slideIndex].id]`（先存成 `const detail = DETAILS[SECTIONS[slideIndex].id];`）。引擎的 7 張 slide 與 `SECTIONS` 的模型順序相同，索引一一對應。

- [ ] **Step 9：驗證**

```bash
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-content.mts
npm run lint && npm run build
```

預期：`✓ content: 13 stats only in stats.ts; layers only in architecture.ts`；lint、build 通過。再以 grep 交叉確認：

```bash
grep -rn "L1 輸入層" src        # 只有 src/content/architecture.ts
grep -rn "backdrop" src/content # 無輸出
grep -rn "認證\|certification" src # 無輸出（D8 已改）
```

人工抽查：任選 3 段搬移後的字串，與 `git show HEAD:src/content/details/<原檔>.ts` 逐字比對。

- [ ] **Step 10：Commit**

```bash
git add -A src/content scripts/check-content.mts src/components/chrome/InspectPanel.tsx src/components/chrome/HeroLanding.tsx src/components/OranoExperience.tsx
git commit -m "refactor: single-source content (architecture, stats, sections) and dedupe slide details"
```

---

### Task T4：語言狀態（localStorage＋`<html lang>`）

**規格**：§5.5、§10.13
**模型**：sonnet
**檔案**：Create `src/lib/lang.tsx`

- [ ] **Step 1：實作**

```tsx
"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { I18n } from "@/content/detailTypes";

export type Lang = "zh" | "en";

const STORAGE_KEY = "shiny5.lang";
const CHANGE_EVENT = "shiny5:lang";
const HTML_LANG: Record<Lang, string> = { zh: "zh-Hant", en: "en" };

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readLang(): Lang {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

/** Static HTML is always Chinese (spec §5.5); the stored choice applies after hydration. */
const serverLang = (): Lang => "zh";

/** Persist the choice across routes and update <html lang> immediately (spec §10.13). */
export function setLang(lang: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage unavailable (e.g. blocked): the choice cannot persist; nothing else to do.
  }
  document.documentElement.lang = HTML_LANG[lang];
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, readLang, serverLang);
}

export function pick(s: I18n, lang: Lang): string {
  return lang === "en" ? s.en || s.zh : s.zh;
}

export function useT(): (s: I18n) => string {
  const lang = useLang();
  return useCallback((s: I18n) => pick(s, lang), [lang]);
}

/** Render an I18n string from a server component. */
export function T({ s }: { s: I18n }) {
  const t = useT();
  return <>{t(s)}</>;
}

/** Mounted once in the root layout: applies the stored language to <html lang> on load. */
export function HtmlLangSync(): null {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);
  return null;
}
```

- [ ] **Step 2：lint 與 build**

```bash
npm run lint && npm run build
```

預期：通過（此時尚無使用者；接線在 T7）。

- [ ] **Step 3：Commit**

```bash
git add src/lib/lang.tsx
git commit -m "feat: persisted language state shared across routes"
```

---

### Task T5：Logo 資產

**規格**：§4.5、§11（風格需使用者確認）
**模型**：sonnet
**依賴**：T1（讀 `color.gold`）
**檔案**：
- Create：`scripts/make-logo.mts`、`src/components/brand/LogoMark.tsx`、`public/assets/images/logo-metal.webp`
- Modify（覆蓋）：`src/app/icon.png`
- Modify：`src/components/chrome/Logo.tsx`（改指向金屬透明版）

輸入：`media-src/logo.png`（1024×1024：白底、金屬 XYL 字標、下方水面倒影、底部黑色「顯藝科技」字樣）。

- [ ] **Step 1：量測裁切框**

用 `sharp` 讀圖，找出字標（水面線之上、金色像素）的包圍框。判定金色：`r - b > 40 && r > 120`。水面線約在 y≈540，倒影與字樣都在其下，裁切時排除。把量到的框寫成 `make-logo.mts` 的常數 `MARK = { left, top, width, height }`，並在回報中列出數值。

- [ ] **Step 2：寫 `scripts/make-logo.mts`**

腳本做三件事（全部可重跑）：

1. **金屬透明 WebP**：裁切 `MARK`，對每個像素做「白色轉透明」（color-to-alpha，以白色為鍵）：
   `a = max(255 - r, 255 - g, 255 - b) / 255`；`a > 0` 時 `c' = (c - 255 * (1 - a)) / a`（逐通道、夾在 0–255）；輸出 RGBA，縮放到寬 640px，`webp({ quality: 90 })` 存成 `public/assets/images/logo-metal.webp`。
2. **扁平 SVG path**：同一裁切做金色遮罩（金色→黑、其他→白）存暫存 PNG，以 `potrace.trace(buffer, { threshold: 128, turdSize: 20, optTolerance: 0.4 }, cb)` 取得 SVG，抽出 `<path d="…">` 與 `viewBox`，寫入 `src/components/brand/LogoMark.tsx`：

```tsx
import type { SVGProps } from "react";

/** Flat single-colour logo mark (spec §4.5). Coloured via currentColor (use text-gold). Generated by scripts/make-logo.mts. */
export function LogoMark({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox="<VIEWBOX>" fill="currentColor" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} focusable="false" {...props}>
      {title && <title>{title}</title>}
      <path d="<PATH>" />
    </svg>
  );
}
```

   （`<VIEWBOX>`、`<PATH>` 由腳本填入實際值，**不得**留下角括號佔位字。）
3. **favicon**：以 sharp 渲染同一 path（fill = `color.gold`，自 `../src/theme.ts` import）到 512×512 透明 PNG，四周留 8% 邊距，覆蓋 `src/app/icon.png`。（favicon 用 PNG 是為了讓 `src/` 中不出現色碼：§7.3。）

- [ ] **Step 3：執行並目視確認**

```bash
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/make-logo.mts
```

用 Playwright（或 gstack `/browse`）開一個 scratch HTML（放 scratchpad，不 commit），在 `#05070F` 底上並排顯示：`logo-metal.webp`（高 48、128px）、`LogoMark` 的 SVG（`fill` 設金色，高 28、64px）、`icon.png`（32px）。截圖回報給主循環，**由使用者確認風格**（§11）。若邊緣有白邊或鋸齒，調整 Step 1 的金色判定門檻或 potrace 參數重跑。

- [ ] **Step 4：`Logo.tsx` 改用金屬透明版**

```tsx
import { asset } from "@/lib/asset";

export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return <img src={asset("/assets/images/logo-metal.webp")} height={size} alt="顯藝科技 ShinyLogic" className={className} style={{ width: "auto", height: size }} decoding="async" />;
}
```

（`/present` 的 Header、Footer 用它；去倒影版在深色底上才不會出現白底方塊。）

- [ ] **Step 5：驗證並 commit**

```bash
npm run lint && npm run build
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-colors.mts | grep -E "LogoMark|Logo.tsx|icon" ; echo "(expect no lines)"
git add scripts/make-logo.mts src/components/brand/LogoMark.tsx public/assets/images/logo-metal.webp src/app/icon.png src/components/chrome/Logo.tsx
git commit -m "feat: flat SVG logo mark, transparent metal logo and favicon"
```

---

### Task T6：驗證工具

**規格**：§10 第 1–4、6–9、12、13 條
**模型**：sonnet
**依賴**：T1（token 對照）
**檔案**：Create `scripts/verify/{lib,serve,audit,crawl,behavior,lighthouse,basepath}.mts`；Modify `.gitignore`（加 `/.verify/`）

**為何需要 Playwright（而不是單元測試框架）**：§10 的 13 條中有 9 條是「渲染後的頁面」性質（390px 版面、文字底色、字重、停用 JS、減少動態、鍵盤、語言、basePath 資產、Lighthouse）。純邏輯部分（對比、色碼、單一來源、缺字）已由 `scripts/check-*.mts` 以 Node 腳本＋exit code 涵蓋。因此**不引入 Jest/Vitest**；Playwright 以函式庫方式在 Node 腳本中使用（套件為 `playwright-core`：不使用 `@playwright/test` runner、不下載瀏覽器，以 `channel: "chrome"` 啟動系統 Chrome），符合「最小必要」。

- [ ] **Step 1：`scripts/verify/serve.mts`**

```ts
// Serve ./out like GitHub Pages: optional basePath, dir → dir/index.html, dir without trailing slash → 301.
import { createServer, type Server } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".glb": "model/gltf-binary",
  ".obj": "text/plain", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".wasm": "application/wasm",
};

export function serveOut(opts: { root?: string; basePath?: string; port?: number } = {}): Promise<Server> {
  const root = resolve(opts.root ?? "out");
  const basePath = opts.basePath ?? "";
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let path = decodeURIComponent(url.pathname);
    if (basePath) {
      if (path !== basePath && !path.startsWith(`${basePath}/`)) return void res.writeHead(404).end();
      path = path.slice(basePath.length) || "/";
    }
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) return void res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!url.pathname.endsWith("/")) return void res.writeHead(301, { Location: `${url.pathname}/` }).end();
      file = join(file, "index.html");
    }
    if (!existsSync(file)) return void res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(opts.port ?? 4173, () => ok(server)));
}
```

- [ ] **Step 2：`scripts/verify/lib.mts`**

```ts
import { chromium, type Browser } from "playwright-core";
import { color, hexToRgb } from "../../src/theme.ts";

export const ROUTES = ["/", "/present/", "/careers/"] as const;
export const ORIGIN = "http://localhost:4173";
/** Software WebGL2 for headless Chrome (plan §4 R3). */
export const GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

/** Installed Google Chrome: the user's own locally, the preinstalled one on ubuntu-latest. No browser download (plan §4 D3). */
export const launch = (): Promise<Browser> => chromium.launch({ channel: "chrome", args: GL_ARGS });

export function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? (process.argv[i + 1] ?? fallback) : fallback;
}

/** Computed-style strings → token names, e.g. "rgb(236, 238, 243)" → "text". */
export function tokenTable(): Record<string, string> {
  const table: Record<string, string> = {};
  for (const [name, value] of Object.entries(color)) {
    if (value.startsWith("#")) table[`rgb(${hexToRgb(value).join(", ")})`] = name;
    else table[value] = name; // panel-90 is already "rgba(5, 7, 15, 0.9)"
  }
  return table;
}

/**
 * Allowed token combinations (DESIGN §2, spec §4.1.1): which foreground tokens may sit on which backgrounds at all
 * (gold on 4 backgrounds only, no text-3 on panel-90 …). This does NOT measure contrast — audit's [contrast] does that
 * from the rendered colours.
 */
export const ALLOWED: Record<string, string[]> = {
  text: ["bg", "surface-1", "surface-2", "gold-tint", "panel-90"],
  "text-2": ["bg", "surface-1", "surface-2", "gold-tint", "panel-90"],
  "text-3": ["bg", "surface-1", "surface-2", "gold-tint"],
  gold: ["bg", "surface-1", "surface-2", "gold-tint"],
  cyan: ["bg", "surface-1", "surface-2", "gold-tint"],
  "gold-ink": ["gold"],
};
```

- [ ] **Step 3：`scripts/verify/audit.mts`（§10.1–§10.4）**

對每個 `ROUTES` × 視窗 `[390×844, 1440×900]`：`goto` → `waitForLoadState("networkidle")` →（`/present/` 另外等 `[data-present-enter]:not([disabled])` 後點擊，再稽核一次 HUD 狀態；若找不到該按鈕，記錄 `[skip] present HUD` 而非失敗，直到 T23 完成）→ 全頁截圖存 `.verify/<route>-<width>.png` → 在頁面內執行下列檢查，彙總違規、非零則 `process.exit(1)`：

```ts
// Runs inside the page via page.evaluate(audit, { tokens, allowed, deck }).
function audit({ tokens, allowed, deck }: { tokens: Record<string, string>; allowed: Record<string, string[]>; deck: boolean }) {
  const CJK = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
  const out: string[] = [];
  const label = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${(el.textContent ?? "").trim().slice(0, 30)}"`;
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`[h-scroll] page is ${document.documentElement.scrollWidth}px wide`);

  const isMedia = (el: Element) => /^(CANVAS|IMG|VIDEO)$/.test(el.tagName);
  type RGBA = [number, number, number, number];
  const parse = (c: string): RGBA => {
    const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
    return [r, g, b, a];
  };
  const over = ([r, g, b, a]: RGBA, [br, bg2, bb]: number[]) => [r * a + br * (1 - a), g * a + bg2 * (1 - a), b * a + bb * (1 - a)];
  const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = ([r, g, b]: number[]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const contrast = (x: number[], y: number[]) => { const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const el = node.parentElement;
    if (!el || !node.data.trim() || seen.has(el) || el.closest("svg, [aria-hidden='true'], [inert], script, style")) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0 || r.width === 0 || r.height === 0) continue;

    // §10.3 CJK weight
    if (CJK.test(node.data) && !["400", "700"].includes(cs.fontWeight)) out.push(`[weight ${cs.fontWeight}] ${label(el)}`);
    // §10.1 clipped text
    if ((cs.overflow === "hidden" || cs.textOverflow === "ellipsis") && el.scrollWidth > el.clientWidth + 1) out.push(`[clipped] ${label(el)}`);

    // §10.2 effective background: the first ancestor that paints something. A background-image met before any
    // solid colour means the text sits on an image → violation.
    let bgEl: Element | null = el;
    let bg = "";
    let onImage = false;
    while (bgEl) {
      const bcs = getComputedStyle(bgEl);
      if (bcs.backgroundImage !== "none") { onImage = true; break; }
      if (bcs.backgroundColor !== "rgba(0, 0, 0, 0)" && bcs.backgroundColor !== "transparent") { bg = bcs.backgroundColor; break; }
      bgEl = bgEl.parentElement;
    }
    if (onImage) out.push(`[on-image] ${label(el)}`);

    // §10.2 canvas / img / video under the text: inspect the paint stack at the text's centre.
    // "/" and "/careers/": never allowed. "/present/": allowed only when the text's solid / panel-90 background
    // element is painted above the media.
    const stack = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const mediaIdx = stack.findIndex(isMedia);
    if (mediaIdx > -1) {
      const bgIdx = bgEl ? stack.indexOf(bgEl) : -1;
      const panelAbove = bgIdx > -1 && bgIdx < mediaIdx && bgEl !== document.body && bgEl !== document.documentElement;
      if (!deck || !panelAbove) out.push(`[on-media ${stack[mediaIdx].tagName}] ${label(el)}`);
    }

    if (!onImage) {
      // §10.4 rendered contrast: computed text colour vs effective background colour, WCAG 2.x, truncated to
      // 2 decimals. Translucent backgrounds (panel-90) are composited over white = worst case (spec §4.1.1).
      const back = over(parse(bg || "rgb(255, 255, 255)"), [255, 255, 255]);
      const fore = over(parse(cs.color), back);
      const ratio = Math.floor(contrast(fore, back) * 100) / 100;
      const size = parseFloat(cs.fontSize);
      const min = size >= 24 || (Number(cs.fontWeight) >= 700 && size >= 18.66) ? 3 : 4.5;
      if (ratio < min) out.push(`[contrast ${ratio} < ${min}] ${label(el)}`);

      // DESIGN §2 token rule (combinations only, not ratios).
      const fgToken = tokens[cs.color];
      const bgToken = tokens[bg];
      if (!fgToken) out.push(`[colour ${cs.color}] ${label(el)}`);
      else if (!bgToken) out.push(`[background ${bg}] ${label(el)}`);
      else if (!(allowed[fgToken] ?? []).includes(bgToken)) out.push(`[pair ${fgToken} on ${bgToken}] ${label(el)}`);
    }
  }
  // §10.3 only Noto 400/700 font faces registered
  for (const f of document.fonts) if (/noto/i.test(f.family) && !["400", "700"].includes(f.weight)) out.push(`[font-face] ${f.family} ${f.weight}`);
  return out;
}
```

（`deck` = 目前路由是 `/present/`。標籤：`[on-image]`／`[on-media]` = 文字的實際底是影像或 canvas（§10.2，一律算違規；只有 `/present` 中位於 canvas 之上的 `panel-90`／實色面板例外）；`[contrast]` = 以渲染後的文字色與實際底色算出的對比不足（§10.4，一般 4.5、大字 3）；`[pair]` = 用了 DESIGN §2 不允許的 token 組合（例如金字在 `panel-90` 上）——**只檢查組合、不代表對比數值**；`[colour]`／`[background]` = 未使用 token。覆蓋範圍：`/`、`/present/`（預載與 HUD 兩種狀態）、`/careers/` × 390／1440。）

指令：`node … scripts/verify/audit.mts [--route /]`（預設跑全部路由）。

- [ ] **Step 4：`scripts/verify/crawl.mts`（§10.12）**

1. 以 `serveOut({ basePath: base })` 服務 `out/`。
2. **靜態掃描**：讀 `out/**/*.html`，以正規式抽出 `href="…"`、`src="…"`、`srcset`、`poster` 中以 `${base}/` 開頭的網址，逐一 `fetch`（`redirect: "manual"`），狀態非 200 即記錄。
3. **動態爬取**：Playwright 開每個路由（`waitUntil: "networkidle"`），監聽 `response`（狀態 ≥ 400）與 `requestfailed`。`/present/`：等 `[data-present-enter]` 可點 → 點擊 → 對 7 張 slide 依序：若有 `[data-present-inspect]` 就點開、等 1.5 秒、按 `Escape`；再按 `ArrowRight`、等 3.5 秒。最後 `networkidle`。
4. 有任何非 200 即列出並 `exit 1`，否則印 `✓ crawl <base>: N requests, all 200`。

- [ ] **Step 5：`scripts/verify/behavior.mts`（§10.6、7、8、9 鍵盤、13）**

每項獨立的 Playwright context，各自 `try/catch` 收集結果：

| 檢查 | 作法 | 通過條件 |
|---|---|---|
| §10.7 停用 JS | `newContext({ javaScriptEnabled: false })` 開 `/` | `h1` 文字等於 `HERO.headline.zh`；`#hero-cta a` 至少 1 個且可見；副標 `p` 可見 |
| §10.8 減少動態 | `newContext({ reducedMotion: "reduce", viewport: 1440×900 })` 開 `/`，等 7 秒 | `[data-hero-visual]` 為 `data-mode="static"`，且整個過程沒有任何 `.glb` 請求；`[data-arch]` 的 `data-autoplay="off"`、7 秒前後 `aria-pressed="true"` 的層相同；所有 `[data-arch-flow]` 的 `data-playing="false"`；捲到底後每個 `[data-reveal]` 的 computed `transform` 為 `none`、`opacity` 為 `1` |
| §10.9 鍵盤 | 1440 寬開 `/`，按 Tab 直到焦點在 `[data-arch-layer]`；依序按 `ArrowRight` 6 次 | 每次焦點移到下一層且該層 `aria-pressed="true"`；`Tab` 到 `[data-arch-view="module"]` 按 `Enter` → `data-view="module"`；`Tab` 到第一個 `[data-arch-module]` 按 `Space` → 其 `aria-pressed="true"` |
| §10.13 語言 | 開 `/`，點 `button[data-lang="en"]` | `document.documentElement.lang === "en"`（立即）；`goto /careers/` 後仍為 `en`；`goto /present/` 後仍為 `en` |
| §10.6 兩模式同步 | 開 `/` 讀 `section[data-section]` 的順序與 aria 標題；開 `/present/` 進入後開 `[data-present-index-trigger]`，讀 `[data-present-index] li` 文字 | 兩者順序皆等於 `SECTIONS.map((s) => s.id)`，標題皆含 `s.title.zh`（import `../../src/content/sections.ts`） |
| §7.6 簡報鍵只在 `/present` | `/present/` 進入後按 `PageDown`、`ArrowRight`、`PageUp`；另在 1440 寬開 `/`，等 `[data-hero-visual][data-mode="live"]` 後按 `PageDown` | `/present` 的 `[data-present-counter]` 依序為 `02 / 07`、`03 / 07`、`02 / 07`；`/` 按 `PageDown` 後 `window.scrollY` 增加（瀏覽器預設捲動未被引擎攔截） |

- [ ] **Step 6：`scripts/verify/lighthouse.mts`（§10.7 LCP、§10.9 a11y）**

```ts
// Runs the pinned Lighthouse CLI (mobile is LH's default form factor) 3× per route against the /shiny5 build; medians.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { serveOut } from "./serve.mts";
import { GL_ARGS, ORIGIN, ROUTES } from "./lib.mts";

// Direct file path: the package "exports" map may not expose the CLI to require.resolve.
const cli = join(process.cwd(), "node_modules", "lighthouse", "cli", "index.js");
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const server = await serveOut({ basePath: "/shiny5" });
// chrome-launcher (bundled with Lighthouse) finds the installed Google Chrome; no browser download (plan §4 D3).
const env = process.env;
let failed = false;

for (const route of ROUTES) {
  const a11y: number[] = [];
  const lcp: number[] = [];
  const lcpNodes: string[] = [];
  for (let i = 0; i < 3; i++) {
    const json = execFileSync(process.execPath, [cli, `${ORIGIN}/shiny5${route}`, "--quiet", "--output=json", "--output-path=stdout",
      "--only-categories=accessibility,performance", `--chrome-flags=--headless=new ${GL_ARGS.join(" ")}`], { env, maxBuffer: 64 << 20 }).toString();
    const lhr = JSON.parse(json);
    a11y.push(Math.round(lhr.categories.accessibility.score * 100));
    lcp.push(lhr.audits["largest-contentful-paint"].numericValue);
    const found = JSON.stringify(lhr.audits["largest-contentful-paint-element"]?.details ?? {}).match(/"snippet":"(<[a-z0-9-]+)/);
    lcpNodes.push(found ? found[1] : "?");
  }
  const a = median(a11y);
  const l = Math.round(median(lcp));
  console.log(`${route}  a11y ${a11y.join("/")} → ${a}   LCP ${lcp.map(Math.round).join("/")}ms → ${l}ms   LCP element ${lcpNodes.join(",")}`);
  if (a < 95) failed = true;
  if (route === "/" && (l > 2500 || lcpNodes.some((n) => /^<(img|canvas|video|svg)$/.test(n)))) failed = true;
}
server.close();
process.exit(failed ? 1 : 0);
```

（前置：`npm run build:pages`。）

- [ ] **Step 7：`scripts/verify/basepath.mts`**

依序：`spawnSync("npm", ["run", "build"], { shell: true, stdio: "inherit" })` → 執行 `crawl.mts`（無 basePath）→ `spawnSync("npm", ["run", "build:pages"], { shell: true, stdio: "inherit" })` → `crawl.mts --base /shiny5`。任一失敗即 `exit 1`。

- [ ] **Step 8：對目前的站做一次試跑**

```bash
npm run build
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/audit.mts --route /
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/crawl.mts
```

預期：兩支腳本都能跑完並輸出報告（audit 會因舊樣式大量失敗，這是正確的；crawl 應全部 200）。確認 `.verify/` 有截圖、且被 `.gitignore` 忽略。若 headless 的 canvas 全黑，依 R3 調整 `GL_ARGS`。

- [ ] **Step 9：Commit**

```bash
git add scripts/verify .gitignore
git commit -m "test: Playwright/Lighthouse verification harness for spec §10"
```

---

### Task T7：整合（globals、layout、路由、metadata、npm scripts、CI）

**規格**：§4.2（字型與退役）、§5.5、§7.2、§7.3、§10.10、§10.11、§10.12
**模型**：sonnet
**依賴**：T1、T2、T3、T4、T6
**檔案**：
- Modify：`src/app/globals.css`、`src/app/layout.tsx`、`src/app/page.tsx`、`src/components/OranoExperience.tsx`（語言）、`package.json`（scripts）、`.github/workflows/deploy.yml`
- Create：`src/lib/metadata.ts`、`src/app/present/page.tsx`、`scripts/build-pages.mts`
- Delete：§2.2 列出的 6 個退役字型檔

- [ ] **Step 1：`src/lib/metadata.ts`**

```ts
import type { Metadata } from "next";
import { SITE_NAME } from "@/content/site";

export const SITE_URL = "https://robertoshiu.github.io/shiny5";

/** Per-route title/description/canonical/og (spec §7.2). openGraph is replaced, not merged, by child routes, so it is complete here. */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: "zh_TW", type: "website" },
  };
}
```

- [ ] **Step 2：`src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { HtmlLangSync } from "@/lib/lang";
import { SITE_URL } from "@/lib/metadata";
import "./globals.css";

// Self-hosted CJK subset (spec §4.2.1). Both weights preloaded (user decision 2026-12-12).
const notoSansTC = localFont({
  variable: "--font-noto-tc",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  src: [
    { path: "../fonts/generated/NotoSansTC-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/generated/NotoSansTC-700.woff2", weight: "700", style: "normal" },
  ],
});
// next/font/google downloads at build time and self-hosts; no runtime CDN.
const plexSans = IBM_Plex_Sans({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-plex-sans", display: "swap" });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant" className={`${notoSansTC.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <HtmlLangSync />
        {children}
      </body>
    </html>
  );
}
```

> 若 build 環境無法連到 Google Fonts，改為把 `@fontsource/ibm-plex-sans`、`@fontsource/ibm-plex-mono` 的 latin woff2 複製到 `src/fonts/plex/`，以 `localFont` 載入；先回報主循環再改。

- [ ] **Step 3：`src/app/globals.css`**

把第 1–60 行（`@import` 到 `::-webkit-scrollbar` 區塊）換成：

```css
@import "tailwindcss";
@import "./theme.css";

/* Base (DESIGN.md §2–§6). All tokens come from theme.css, generated from src/theme.ts. */
html,
body {
  margin: 0;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-synthesis-weight: none;
  -webkit-font-smoothing: antialiased;
}

* {
  box-sizing: border-box;
}

:focus-visible {
  outline: 2px solid var(--color-gold);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}

/* /present only: full-screen deck, no page scroll (spec §7.2). Everything else scrolls. */
html:has(.present-root),
html:has(.present-root) body {
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
}

.present-root ::-webkit-scrollbar {
  width: 0;
  height: 0;
}
```

保留 `/* === chrome === */` 到 `/* === end chrome === */` 區塊不動（T22 處理）；**刪除**檔尾 `Hero fonts` 的兩個 `@font-face`（Fraunces、Spline Sans Mono）與 `.font-display` 規則。

- [ ] **Step 4：路由**

`src/app/present/page.tsx`：

```tsx
import type { Metadata } from "next";
import OranoExperience from "@/components/OranoExperience";
import { pageMetadata } from "@/lib/metadata";
import { HERO } from "@/content/hero";
import { SITE_NAME, UI } from "@/content/site";

export const metadata: Metadata = pageMetadata({ path: "/present/", title: `${UI.presentMode.zh} — ${SITE_NAME}`, description: HERO.subtitle.zh });

export default function PresentPage() {
  return (
    <div className="present-root">
      <OranoExperience />
    </div>
  );
}
```

`src/app/page.tsx`（過渡：T8 換成網站本體）：

```tsx
import type { Metadata } from "next";
import OranoExperience from "@/components/OranoExperience";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "顯藝科技 ShinyLogic — 智能晶圓廠 IT/OT 全棧建置",
  description: "顯藝科技 ShinyLogic — 為晶圓廠交付並承擔 IT/OT+AI 全棧的建置、整合與維運責任。完整六層技術堆疊，從設備數據到 AI 決策閉環，100% 歸檔回您。",
});

export default function Home() {
  return (
    <div className="present-root">
      <OranoExperience />
    </div>
  );
}
```

（title／description 逐字沿用原 `layout.tsx`。）

- [ ] **Step 5：`OranoExperience.tsx` 改用共用語言狀態**

刪除 `const [lang, setLang] = useState<"中" | "EN">("中");` 與同步 `document.documentElement.lang` 的 `useEffect`，改為（子元件 prop 型別暫不變，T22 再統一）：

```tsx
import { setLang as storeLang, useLang } from "@/lib/lang";
// …
const lang: "中" | "EN" = useLang() === "en" ? "EN" : "中";
const setLang = useCallback((l: "中" | "EN") => storeLang(l === "EN" ? "en" : "zh"), []);
```

- [ ] **Step 6：刪除退役字型**

```bash
git rm src/fonts/BlenderPro-Medium.woff2 src/fonts/BlenderPro-Thin.woff2 src/fonts/NunitoSans-ExtraLight.woff2 src/fonts/NunitoSans-Light.woff2 src/fonts/fraunces-latin.woff2 src/fonts/spline-sans-mono-latin.woff2 public/fonts/nunito-sans-latin.woff2
```

（元件裡殘留的 `var(--font-blender)` 等字串會落到後備字型；由 T21–T23 清掉。）

- [ ] **Step 7：`package.json` scripts**

```json
  "scripts": {
    "gen:theme": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/gen-theme.mts",
    "gen:fonts": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/subset-fonts.mts",
    "gen": "npm run gen:theme && npm run gen:fonts",
    "predev": "npm run gen",
    "prebuild": "npm run gen",
    "dev": "next dev",
    "build": "next build",
    "build:pages": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/build-pages.mts",
    "start": "next start",
    "lint": "eslint",
    "check:contrast": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-contrast.mts",
    "check:content": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-content.mts",
    "check:colors": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-colors.mts",
    "check:illustrations": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-illustrations.mts",
    "check:fonts": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-fonts.mts",
    "check": "npm run check:contrast && npm run check:content && npm run check:fonts",
    "verify:audit": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/audit.mts",
    "verify:crawl": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/crawl.mts",
    "verify:behavior": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/behavior.mts",
    "verify:lighthouse": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/lighthouse.mts",
    "verify:basepath": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify/basepath.mts"
  },
```

（`check:colors`、`check:illustrations` 先註冊但不在 `check` 中：前者要到 T24 才會清零，後者的腳本由 T10 建立；兩者都在 T24 加入。）

`scripts/build-pages.mts`（跨平台設定環境變數，免裝 cross-env）：

```ts
// Build with the GitHub Pages base path (spec §7.2, §10.9, §10.12).
import { execSync } from "node:child_process";
execSync("npm run build", { stdio: "inherit", env: { ...process.env, NEXT_PUBLIC_BASE_PATH: "/shiny5" } });
```

- [ ] **Step 8：CI（`.github/workflows/deploy.yml` 的 build job）**

在 `Install dependencies` 之後、`Build static export` 之前加：

```yaml
      - name: Design-system and content checks
        run: npm run check
```

在 `Build static export` 之後加：

```yaml
      - name: Generated files are committed (theme.css, font subsets)
        run: git diff --exit-code -- src/app/theme.css src/fonts/generated
```

（`npm run build` 經 `prebuild` 重產兩者；缺字時 `gen:fonts` 以非零結束，build 失敗。）

- [ ] **Step 9：驗證**

```bash
npm run check && npm run lint && npm run build
grep -o '<link rel="canonical" href="[^"]*"' out/index.html out/present/index.html
grep -c 'rel="preload"[^>]*woff2' out/index.html
```

預期：
- 全部通過；`out/present/index.html` 存在。
- canonical 分別為 `https://robertoshiu.github.io/shiny5/` 與 `https://robertoshiu.github.io/shiny5/present/`。**若 Next 把 metadataBase 的 `/shiny5` 路徑丟掉**（得到 `https://robertoshiu.github.io/present/`），改把 `pageMetadata` 的 canonical／og url 寫成完整網址 `${SITE_URL}${path}`，重跑確認。
- preload 至少 2 個 woff2（Noto 400、700）。
- `npm run dev` 開 `/present/`：deck 正常、頁面不能捲動；在 DevTools 確認 `<html>` 有三個 `--font-*` 變數。

- [ ] **Step 10：Commit**

```bash
git add -A src/app src/lib/metadata.ts scripts/build-pages.mts src/components/OranoExperience.tsx package.json .github/workflows/deploy.yml src/fonts public/fonts
git commit -m "feat: wire tokens, Noto/Plex fonts, /present route, per-route metadata and CI drift checks"
```

---

## 第 2 階段：捲動網站

### Task T8：網站骨架、UI 元件、Header／Footer／手機底欄

**規格**：§4.3、§4.4、§5.1、§5.2、§5.7、§7.2、DESIGN §7
**模型**：sonnet
**依賴**：T7、T5
**檔案**：
- Create：`src/lib/motion.ts`、`src/components/ui/{Button,Card,Tag,Chip,Kicker,StatGrid,Reveal}.tsx`、`src/components/site/{SitePage,SectionShell,SiteHeader,SiteFooter,MobileCtaBar,LangToggle}.tsx`、`src/components/site/sections/{Hero,Architecture,Process,Outcomes,Delivery,Technology,Contact}Section.tsx`
- Modify：`src/app/page.tsx`

- [ ] **Step 1：`src/lib/motion.ts`**

```ts
"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type RefObject } from "react";

export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** True while at least `threshold` of the element is in the viewport. */
export function useInView(ref: RefObject<Element | null>, threshold: number): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= threshold), { threshold: [0, threshold] });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}
```

- [ ] **Step 2：UI 元件**

`Button.tsx`（DESIGN §7：主按鈕金底、次要按鈕 `line-strong` 框；同一視窗最多一顆主按鈕）：

```tsx
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary";
const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-gold text-gold-ink",
  secondary: "border border-line-strong text-text hover:border-gold hover:text-gold",
};
export const buttonClass = (variant: ButtonVariant, className?: string) =>
  cn("inline-flex items-center justify-center rounded px-[18px] py-[10px] text-button transition-colors duration-200 ease-out", VARIANT[variant], className);

export function Button({ href, variant, className, children }: { href: string; variant: ButtonVariant; className?: string; children: ReactNode }) {
  if (href.startsWith("mailto:")) return <a href={href} className={buttonClass(variant, className)}>{children}</a>;
  return <Link href={href} className={buttonClass(variant, className)}>{children}</Link>;
}
```

`Card.tsx`：`<div className={cn("rounded border border-line bg-surface-2 p-6", className)}>`。
`Tag.tsx`：`<span className="inline-block rounded border border-gold-line bg-gold-tint px-2 py-[3px] text-caption text-gold">`。
`Chip.tsx`：`<span className="inline-block rounded border border-line px-2 py-[3px] text-caption text-text-2">`。
`Kicker.tsx`：`<p className={cn("font-mono uppercase text-kicker-m md:text-kicker text-text-3", className)}>`（內容只能是英文／數字）。

`StatGrid.tsx`（DESIGN §7 Stat tile；值只來自 `stats.ts`；可被嵌入近觀面板，所以用容器查詢）：

```tsx
import { STATS, type StatId } from "@/content/stats";
import { T } from "@/lib/lang";

export function StatTile({ id }: { id: StatId }) {
  const s = STATS[id];
  return (
    <div className="border-t border-line pt-4">
      <div className="text-stat-m md:text-stat text-gold tabular-nums">{s.value}</div>
      <div className="mt-2 text-small text-text"><T s={s.label} /></div>
      {s.sub && <div className="mt-1 text-caption text-text-3"><T s={s.sub} /></div>}
    </div>
  );
}

export function StatGrid({ ids }: { ids: readonly StatId[] }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-2 gap-6 @3xl:grid-cols-4">
        {ids.map((id) => <StatTile key={id} id={id} />)}
      </div>
    </div>
  );
}
```

`Reveal.tsx`（§4.4：600ms 淡入＋上移 16px、只播一次；已在視窗內者不隱藏；停用 JS 或減少動態時永遠可見）：

```tsx
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/motion";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState(first ? "idle" : "shown");
          io.disconnect();
        } else if (first) {
          setState("hidden");
        }
        first = false;
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <div ref={ref} data-reveal={state} className={cn("transition-[opacity,transform] duration-[600ms] ease-out motion-reduce:transition-none", state === "hidden" && "translate-y-4 opacity-0", className)}>
      {children}
    </div>
  );
}
```

- [ ] **Step 3：骨架元件**

`LangToggle.tsx`（「中」是中文，字重必須 400，不能用 kicker 的 500）：

```tsx
"use client";

import { setLang, useLang, useT } from "@/lib/lang";
import { UI } from "@/content/site";
import { cn } from "@/lib/utils";

export function LangToggle({ className }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const item = (l: "en" | "zh", label: string) => (
    <button type="button" data-lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}
      className={cn("text-small transition-colors duration-200 ease-out", lang === l ? "text-text" : "text-text-2 hover:text-gold")}>
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={t(UI.langGroup)} className={cn("flex items-center gap-2", className)}>
      {item("en", "EN")}<span aria-hidden className="text-text-3">/</span>{item("zh", "中")}
    </div>
  );
}
```

`SectionShell.tsx`（底色依 `order` 交替 `bg`／`surface-1`；`scroll-mt-16` 對應 64px sticky header；區段內距手機 64、桌機 96，D15）：

```tsx
import type { ReactNode } from "react";
import { SECTION_BY_ID, siteKicker, type SectionId } from "@/content/sections";
import { T } from "@/lib/lang";
import { Kicker } from "@/components/ui/Kicker";
import { Reveal } from "@/components/ui/Reveal";

export function SectionShell({ id, children }: { id: Exclude<SectionId, "hero">; children?: ReactNode }) {
  const s = SECTION_BY_ID[id];
  return (
    <section id={id} data-section={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 py-16 md:py-24 ${s.order % 2 === 0 ? "bg-surface-1" : "bg-bg"}`}>
      <div className="mx-auto max-w-content px-6">
        <Kicker>{siteKicker(s)}</Kicker>
        <h2 id={`${id}-title`} className="mt-3 text-h2-m md:text-h2 text-text"><T s={s.title} /></h2>
        {children && <Reveal className="mt-8 md:mt-12">{children}</Reveal>}
      </div>
    </section>
  );
}
```

`SiteHeader.tsx`（§5.2；錨點用 `/#id`，在 `/careers/` 上也能回到首頁區段；手機版依 D11）：

```tsx
import Link from "next/link";
import { LogoMark } from "@/components/brand/LogoMark";
import { Button } from "@/components/ui/Button";
import { HEADER_NAV, SECTION_BY_ID } from "@/content/sections";
import { SITE_NAME, UI } from "@/content/site";
import { T } from "@/lib/lang";
import { LangToggle } from "./LangToggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="mx-auto flex h-16 max-w-content items-center gap-6 px-6">
        <Link href="/" aria-label={SITE_NAME} className="flex items-center gap-3 text-gold">
          <LogoMark className="h-7 w-auto" />
          <span className="text-small font-bold text-text max-md:hidden">{SITE_NAME}</span>
        </Link>
        <nav aria-label={UI.mainNav.zh} className="max-md:hidden">
          <ul className="flex items-center gap-2 text-small text-text-2">
            {HEADER_NAV.map((id, i) => (
              <li key={id} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>·</span>}
                <Link href={`/#${id}`} className="transition-colors duration-200 ease-out hover:text-gold"><T s={SECTION_BY_ID[id].navLabel} /></Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <LangToggle />
          <Link href="/present/" className="text-small text-text-2 transition-colors duration-200 ease-out hover:text-gold max-md:hidden"><T s={UI.presentMode} /></Link>
          <Button href="/#contact" variant="secondary" className="max-md:hidden"><T s={UI.ctaConsult} /></Button>
        </div>
      </div>
    </header>
  );
}
```

（`nav` 的 `aria-label` 用中文固定值即可；若要跟語言切換，改成 client 小元件。）

`MobileCtaBar.tsx`（§5.7：首屏 CTA 捲出視窗後才出現；主按鈕，與首屏主按鈕不會同時在視窗內）：

```tsx
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { UI } from "@/content/site";
import { T } from "@/lib/lang";
import { cn } from "@/lib/utils";

export function MobileCtaBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = document.getElementById("hero-cta");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, []);
  return (
    <div data-mobile-cta data-visible={visible} aria-hidden={!visible} inert={!visible}
      className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-1 p-3 transition-transform duration-200 ease-out motion-reduce:transition-none md:hidden", visible ? "translate-y-0" : "translate-y-full")}>
      <Button href="/#contact" variant="primary" className="w-full"><T s={UI.ctaConsult} /></Button>
    </div>
  );
}
```

`SiteFooter.tsx`（§5.2：招募、語言、簡報模式、版權；手機底部留出底欄高度，避免最後一行被蓋住）：

```tsx
import Link from "next/link";
import { SITE_NAME, UI } from "@/content/site";
import { T } from "@/lib/lang";
import { LangToggle } from "./LangToggle";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface-1 pb-20 md:pb-0">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-6 px-6 py-8 text-small text-text-2">
        <Link href="/careers/" className="hover:text-gold"><T s={UI.careers} /></Link>
        <Link href="/present/" className="hover:text-gold"><T s={UI.presentMode} /></Link>
        <LangToggle />
        <p className="text-caption text-text-3 md:ml-auto">© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
```

`SitePage.tsx`（區段順序只從 `SECTIONS` 來，§6.7）：

```tsx
import type { ComponentType } from "react";
import { SECTIONS, type SectionId } from "@/content/sections";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileCtaBar } from "./MobileCtaBar";
import { HeroSection } from "./sections/HeroSection";
import { ArchitectureSection } from "./sections/ArchitectureSection";
import { ProcessSection } from "./sections/ProcessSection";
import { OutcomesSection } from "./sections/OutcomesSection";
import { DeliverySection } from "./sections/DeliverySection";
import { TechnologySection } from "./sections/TechnologySection";
import { ContactSection } from "./sections/ContactSection";

const SECTION_COMPONENTS: Record<SectionId, ComponentType> = {
  hero: HeroSection, architecture: ArchitectureSection, process: ProcessSection, outcomes: OutcomesSection,
  delivery: DeliverySection, technology: TechnologySection, contact: ContactSection,
};

export function SitePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        {SECTIONS.map(({ id }) => {
          const Section = SECTION_COMPONENTS[id];
          return <Section key={id} />;
        })}
      </main>
      <SiteFooter />
      <MobileCtaBar />
    </>
  );
}
```

區段檔（初始殼）：`ArchitectureSection` 等 6 個都是 `export function XxxSection() { return <SectionShell id="xxx" />; }`。`HeroSection` 初始為：

```tsx
import { HERO } from "@/content/hero";
import { SECTION_BY_ID } from "@/content/sections";
import { T } from "@/lib/lang";

export function HeroSection() {
  return (
    <section id="hero" data-section="hero" aria-label={SECTION_BY_ID.hero.title.zh} className="bg-bg">
      <div className="mx-auto max-w-content px-6 py-16 md:py-24">
        <h1 className="max-w-measure text-display-m md:text-display text-text"><T s={HERO.headline} /></h1>
      </div>
    </section>
  );
}
```

`src/app/page.tsx` 改為渲染 `<SitePage />`（保留 T7 的 metadata，移除 `present-root` 包裝與 OranoExperience import）。

- [ ] **Step 4：驗證**

```bash
npm run check && npm run lint && npm run build
npm run verify:audit -- --route /
```

預期：build 通過；audit 對 `/` 的 390 與 1440 兩種寬度：**無** `[h-scroll]`、`[weight]`、`[contrast]`、`[pair]`、`[on-image]`、`[on-media]`。目視 `.verify/` 截圖：sticky header、7 個區段標題依序出現、底色交替、Footer 在手機不被底欄遮住。`npm run dev` 手動：捲過首屏後底欄出現；點 EN → 標題變英文、`<html lang="en">`。

- [ ] **Step 5：Commit**

```bash
git add src/lib/motion.ts src/components/ui src/components/site src/app/page.tsx
git commit -m "feat: scroll-site skeleton with header, footer, mobile CTA bar and UI primitives"
```

---

### Task T9：區段 1 首屏

**規格**：§5.3-1、§5.4（無載入門檻）、§4.5（首屏用金屬 logo）、§10.7
**模型**：sonnet
**依賴**：T8
**檔案**：Modify `src/components/site/sections/HeroSection.tsx`

- [ ] **Step 1：實作（視覺欄留給 T19）**

```tsx
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Kicker } from "@/components/ui/Kicker";
import { StatGrid } from "@/components/ui/StatGrid";
import { HERO } from "@/content/hero";
import { SECTION_BY_ID, siteKicker } from "@/content/sections";
import { UI } from "@/content/site";
import { STAT_GROUPS } from "@/content/stats";
import { asset } from "@/lib/asset";
import { T } from "@/lib/lang";

export function HeroSection() {
  const s = SECTION_BY_ID.hero;
  return (
    <section id="hero" data-section="hero" aria-label={s.title.zh} className="bg-bg">
      <div className="mx-auto max-w-content px-6 pb-16 pt-12 md:pb-24 md:pt-24">
        <img src={asset("/assets/images/logo-metal.webp")} alt="" aria-hidden width={128} height={48} className="h-12 w-auto" />
        <Kicker className="mt-6">{siteKicker(s)}</Kicker>
        <h1 className="mt-4 max-w-measure text-display-m md:text-display text-text"><T s={HERO.headline} /></h1>
        <p className="mt-6 max-w-measure text-body-m md:text-body text-text-2"><T s={HERO.subtitle} /></p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {HERO.positioning.map((p) => <li key={p.zh}><Chip><T s={p} /></Chip></li>)}
        </ul>
        <div id="hero-cta" className="mt-8 flex flex-wrap gap-3">
          <Button href="/#contact" variant="primary"><T s={UI.ctaConsult} /></Button>
          <Button href="/#architecture" variant="secondary"><T s={UI.ctaArchitecture} /></Button>
        </div>
        <div className="mt-12"><StatGrid ids={STAT_GROUPS.hero} /></div>
      </div>
    </section>
  );
}
```

（logo 寬高屬性依 T5 產出的實際比例填寫，避免版面位移。）

- [ ] **Step 2：驗證**

```bash
npm run check && npm run build && npm run verify:audit -- --route /
npm run verify:behavior   # 只看「停用 JS」一項（其他項目尚未就緒，失敗屬預期）
```

預期：audit 無違規；停用 JS 時 h1、副標、CTA 可讀。手動：390px 寬下文字、chips、兩顆按鈕、2×2 數字都不重疊、無水平捲動；首屏同一視窗內只有一顆金色主按鈕。

- [ ] **Step 3：Commit**

```bash
git add src/components/site/sections/HeroSection.tsx
git commit -m "feat: hero section with headline, positioning, dual CTA and key numbers"
```

---

### Task T10：8 張工藝線稿 SVG

**規格**：§5.6、§11（風格需使用者確認）
**模型**：**opus**（需要視覺判斷與一致的造型語言）
**依賴**：T0（可與第 1 階段同時進行）
**檔案**：
- Create：`src/components/illustrations/process/{Lithography,Etch,Deposition,Diffusion,Implant,Cmp,WetClean,Metrology}.tsx`、`src/components/illustrations/process/index.ts`、`scripts/check-illustrations.mts`
- 不改 `package.json`（T10 可能與 T7 同時進行；npm script 由 T7 註冊、T24 納入 `check`）

**規格（§5.6）**：`viewBox="0 0 120 120"`；只用線條、`fill="none"`；`strokeWidth={1.5}`；`strokeLinecap="round"`、`strokeLinejoin="round"`；`stroke="currentColor"`（實際色由父層 `text-gold` 決定）。

**題材**（同一套視角與筆觸：正側面、等寬線、留白約 12px、每張 6–14 個圖元）：

| 檔案 | 工藝 | 構圖 |
|---|---|---|
| `Lithography` | 光刻 | 上方光源 → 疊放的透鏡橢圓 → 光罩矩形 → 下方晶圓，縱向光線 |
| `Etch` | 蝕刻 | 腔體輪廓；晶圓上方 2–3 條電漿波浪線；晶圓剖面上有溝槽 |
| `Deposition` | 薄膜沉積 | 頂部噴淋頭（一排短線）；下降的點；晶圓上 2 層薄膜線 |
| `Diffusion` | 擴散與熱處理 | 直立爐管；內有晶舟（多條短橫線）；外側 2 條熱波 |
| `Implant` | 離子注入 | 斜向束流（帶箭頭）打到晶圓；晶圓內幾個點表示摻雜 |
| `Cmp` | CMP | 研磨盤（大橢圓）；研磨頭（小圓柱）；漿料滴；旋轉弧形箭頭 |
| `WetClean` | 濕法清洗 | 槽體；液面波浪；直立晶圓卡匣；水滴 |
| `Metrology` | 量測與檢測 | 物鏡（梯形＋圓）；晶圓上的網格與十字準星 |

- [ ] **Step 1：先寫 `scripts/check-illustrations.mts`（此時失敗）**

```ts
// Spec §5.6: every process illustration is stroke-only, 120×120, 1.5 px, round caps/joins, currentColor.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../src/components/illustrations/process/", import.meta.url));
const NAMES = ["Lithography", "Etch", "Deposition", "Diffusion", "Implant", "Cmp", "WetClean", "Metrology"];
const problems: string[] = [];
const files = readdirSync(DIR);
for (const name of NAMES) {
  if (!files.includes(`${name}.tsx`)) { problems.push(`missing ${name}.tsx`); continue; }
  const src = readFileSync(join(DIR, `${name}.tsx`), "utf8");
  if (!src.includes('viewBox="0 0 120 120"')) problems.push(`${name}: viewBox must be 0 0 120 120`);
  if (!src.includes('stroke="currentColor"')) problems.push(`${name}: stroke must be currentColor`);
  if (!/strokeWidth=\{1\.5\}|strokeWidth="1\.5"/.test(src)) problems.push(`${name}: strokeWidth must be 1.5`);
  if (!src.includes('strokeLinecap="round"') || !src.includes('strokeLinejoin="round"')) problems.push(`${name}: round caps and joins`);
  for (const m of src.matchAll(/fill="([^"]*)"/g)) if (m[1] !== "none") problems.push(`${name}: fill="${m[1]}" (line art only)`);
  if (/strokeWidth=\{(?!1\.5\})|strokeWidth="(?!1\.5")/.test(src)) problems.push(`${name}: only one stroke width allowed`);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`✓ illustrations: ${NAMES.length} files follow spec §5.6`);
```

Run：`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-illustrations.mts` → 預期 FAIL（8 個 missing）。

- [ ] **Step 2：元件寫法（每張相同骨架）**

```tsx
import type { SVGProps } from "react";

/** Lithography: light source → lens stack → reticle → wafer (spec §5.6). */
export function Lithography(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false" {...props}>
      {/* line-only primitives: <path>, <line>, <circle>, <ellipse>, <rect>, <polyline> — no fill */}
    </svg>
  );
}
```

`index.ts`：

```ts
import type { ComponentType, SVGProps } from "react";
import type { ProcessId } from "@/content/process";
import { Cmp } from "./Cmp"; import { Deposition } from "./Deposition"; import { Diffusion } from "./Diffusion"; import { Etch } from "./Etch";
import { Implant } from "./Implant"; import { Lithography } from "./Lithography"; import { Metrology } from "./Metrology"; import { WetClean } from "./WetClean";

export const PROCESS_ART: Record<ProcessId, ComponentType<SVGProps<SVGSVGElement>>> = {
  lithography: Lithography, etch: Etch, deposition: Deposition, diffusion: Diffusion,
  implant: Implant, cmp: Cmp, wetClean: WetClean, metrology: Metrology,
};
```

（若 T3 尚未合併，`ProcessId` 先以同樣的字串聯集在本檔宣告，合併後改為 import。）

- [ ] **Step 3：繪製 8 張，上面的檢查腳本通過**

- [ ] **Step 4：產生對照表給使用者確認**

在 scratchpad 寫一個暫時的 HTML，把 8 張 SVG（把 `currentColor` 的容器設為金色，底 `#05070F`）以 64px 與 120px 兩種尺寸排成 2×4，用 Playwright 截圖，交給主循環請使用者確認風格一致（§11）。依回饋修改後再截一次。

- [ ] **Step 5：Commit**

```bash
git add src/components/illustrations scripts/check-illustrations.mts
git commit -m "feat: eight flat gold line illustrations for the process tools"
```

---

### Task T11：區段 3 — 8 大工藝 × AI

**規格**：§5.3-3、§5.6
**模型**：sonnet
**依賴**：T8、T10（**T10 完成前不得派發**：本任務 import T10 的線稿元件；見 §1.2 批次 C′）
**檔案**：Create `src/components/site/process/ProcessGrid.tsx`；Modify `src/components/site/sections/ProcessSection.tsx`

- [ ] **Step 1：`ProcessGrid`（也會嵌入近觀面板，所以用容器查詢）**

```tsx
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { PROCESS_ART } from "@/components/illustrations/process";
import { PROCESSES } from "@/content/process";
import { T } from "@/lib/lang";

export function ProcessGrid() {
  return (
    <div className="@container">
      <ul className="grid gap-6 @xl:grid-cols-2 @5xl:grid-cols-4">
        {PROCESSES.map((p) => {
          const Art = PROCESS_ART[p.id];
          return (
            <li key={p.id}>
              <Card className="flex h-full flex-col gap-4">
                <Art className="h-16 w-16 text-gold" />
                <h3 className="text-h3-m md:text-h3 text-text"><T s={p.title} /></h3>
                <div><Tag><T s={p.tag} /></Tag></div>
                <p className="text-small text-text-2"><T s={p.body} /></p>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
```

`ProcessSection`：`return <SectionShell id="process"><ProcessGrid /></SectionShell>;`

- [ ] **Step 2：驗證**：`npm run check && npm run build && npm run verify:audit -- --route /` 無違規；桌機 4 欄、平板 2 欄、手機 1 欄（截圖確認）。
- [ ] **Step 3：Commit**：`git commit -m "feat: process tools × AI section with line illustrations"`

---

### Task T12：區段 4 — 成果與承諾

**規格**：§5.3-4、§5.7（手機 2 欄）、§10.5
**模型**：sonnet
**依賴**：T8
**檔案**：Modify `src/components/site/sections/OutcomesSection.tsx`

- [ ] **Step 1**：

```tsx
import { SectionShell } from "../SectionShell";
import { StatGrid } from "@/components/ui/StatGrid";
import { STAT_GROUPS } from "@/content/stats";

export function OutcomesSection() {
  return (
    <SectionShell id="outcomes">
      <StatGrid ids={STAT_GROUPS.outcomes} />
    </SectionShell>
  );
}
```

- [ ] **Step 2：驗證**：`npm run check`（`check:content` 通過）、build、audit 無違規；桌機 4×2、手機 2×4。
- [ ] **Step 3：Commit**：`git commit -m "feat: outcomes section rendering the single-source stats"`

---

### Task T13：區段 5 — 交付方法

**規格**：§5.3-5、§11（8 Gate）、DESIGN §6（減少動態）
**模型**：sonnet
**依賴**：T8
**檔案**：Create `src/components/site/delivery/{PhaseTimeline,ReplicationVideo}.tsx`；Modify `src/components/site/sections/DeliverySection.tsx`

- [ ] **Step 1：`PhaseTimeline`（四階段；`compact` 供 T22 卡面用）**

```tsx
import { PHASES } from "@/content/details/delivery";
import { T } from "@/lib/lang";
import { cn } from "@/lib/utils";

/** Four phases only (spec §5.3-5). Labels already read "P1 建廠期 (M1–M6)" etc. — rendered verbatim. */
export function PhaseTimeline({ variant = "section" }: { variant?: "section" | "compact" }) {
  return (
    <ol className={cn("grid gap-4", variant === "section" ? "md:grid-cols-4" : "grid-cols-2")}>
      {PHASES.map((p) => (
        <li key={p.zh} className={cn("border-l border-line-strong pl-4", variant === "section" && "md:border-l-0 md:border-t md:pl-0 md:pt-4")}>
          <p className="text-small font-bold text-text"><T s={p} /></p>
        </li>
      ))}
    </ol>
  );
}
```

- [ ] **Step 2：`DeliverySection`**

結構（由上而下）：
1. `PhaseTimeline`（手機自動直向，§5.7）。
2. **8 Gate**：目前內容不足（D1）。不新增清單、不編 Gate 名稱。治理卡（下一項）中的「8 道 Gate 把關」即為現階段的 8 Gate 呈現。
3. 小標（h3）`GOVERNANCE` 來源節的 heading（「治理與責任」）＋ 4 張 `Card`（`term` 為 h4、樣式 `text-small font-bold text-text`；`tag` 用 `Tag`；`desc` 為 `text-small text-text-2`），桌機 2×2。
4. 小標（h3）「風險與合規」＋ `RISKS` 6 張 `Card`（`title` 為 h4、`body`；`tag` 是英文大寫標籤，用 `Kicker` 呈現），桌機 3×2、平板 2 欄、手機 1 欄。
5. 小標（h3）「跨廠複製藍圖」＋ 左影片右清單（手機上下）。影片放在新檔 `src/components/site/delivery/ReplicationVideo.tsx`：

```tsx
<video src={asset(REPLICATION.figure.src)} poster={asset(REPLICATION.figure.poster!)} muted loop playsInline
  autoPlay={!reduced} controls={reduced} preload="metadata" aria-label={t(REPLICATION.figure.alt)}
  className="w-full rounded border border-line" />
```

   （這段放在 client 小元件 `ReplicationVideo` 裡以取得 `usePrefersReducedMotion`、`useT`；減少動態時不自動播放、改顯示控制列。影片與文字並排，絕不疊在文字下方。）

小標統一 `text-h3-m md:text-h3 text-text`，與上一塊間距 `mt-12 md:mt-16`。

- [ ] **Step 3：驗證**：check、build、audit（`/`，390、1440）無違規；`verify:behavior` 的減少動態項目中影片沒有自動播放（在 `behavior.mts` 加一行：`await page.$eval("[data-section=delivery] video", (v) => (v as HTMLVideoElement).paused)` 應為 `true`）。
- [ ] **Step 4：Commit**：`git commit -m "feat: delivery section with phase timeline, governance, risks and replication video"`

### Task T13-B：8 Gate 清單（BLOCKED）

**狀態**：等 ShinyLogic 提供每道 Gate 的名稱與所屬階段（D1）。**解除阻塞後**：
1. `details/delivery.ts` 加 `export const GATES: { name: I18n; phase: 1 | 2 | 3 | 4 }[]`（照使用者提供的文字逐字輸入）。
2. `DeliverySection` 在時間軸下方加有序清單，每項顯示 `Gate n`（mono）＋名稱＋所屬階段；`PhaseTimeline` 不畫 Gate（§11 預設）。
3. check、build、audit；commit `feat: list the eight delivery gates`。

---

### Task T14：區段 6 — 技術深度

**規格**：§5.3-6、§5.4（遵循標準）、§5.7（手機手風琴）
**模型**：sonnet
**依賴**：T8
**檔案**：Modify `src/components/site/sections/TechnologySection.tsx`

- [ ] **Step 1：實作**

四張規格卡，資料都從 `details/technology.ts` 的具名常數取：

| 卡 | 標題（沿用原 heading） | 內容 |
|---|---|---|
| 算力 | 「Blackwell Ultra 算力底座」 | `COMPUTE`：每項 `term`（`text-text`）＋`desc`（`text-text-2`） |
| 網絡 Fabric | 「高速網絡 Fabric」 | `NETWORK`：`title`、`body`、`tag`（`Tag`） |
| MES FAB300 七模組 | 「高量產 MES 平台（FAB300）」 | `MES_MODULES` 清單 |
| 物理仿真／測試 AI 引擎 | 「物理仿真與測試 AI 引擎」 | `ENGINES`：`term`、`desc`、`tag` |

- **桌機（md+）**：2×2 `Card` 格線，全部展開（`max-md:hidden` 包住）。
- **手機（< md）**：同樣 4 項用原生 `<details>`／`<summary>` 手風琴（`md:hidden` 包住；第一項 `open`）；不需要 JS，`summary` 為 `text-h3-m text-text`，可鍵盤操作。
- **遵循標準徽章列**：小標 `<T s={UI.standards} />`（h3），下方 `<ul className="flex flex-wrap gap-3">`，每個 `STANDARDS[i].term` 一個 `li`，樣式同次要按鈕外框：`rounded border border-line-strong px-3 py-1.5 text-small text-text`。**只顯示標準名稱**（§5.3 的徽章列；說明文字留在 `/present` 近觀），全區不得出現「認證」字樣（T3 已把唯一一處改為「對齊中國網路安全等級保護 2.0 三級」，D8；`grep -rn "認證" src` 應無輸出）。

- [ ] **Step 2：驗證**：check、build、audit 無違規；390px 下手風琴可展開收合、無水平捲動。
- [ ] **Step 3：Commit**：`git commit -m "feat: technology deep-dive section with spec cards and standards row"`

---

### Task T15：區段 7 — 聯絡

**規格**：§5.3-7、§5.4（mailto 預填主旨＋複製 email）
**模型**：sonnet
**依賴**：T8
**檔案**：Create `src/components/site/contact/{InquiryList,CopyEmailButton}.tsx`；Modify `src/components/site/sections/ContactSection.tsx`

- [ ] **Step 1：`CopyEmailButton`**

```tsx
"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CONTACT_EMAIL, UI } from "@/content/site";
import { useT } from "@/lib/lang";

export function CopyEmailButton() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className={buttonClass("secondary")}
      onClick={async () => {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}>
      {t(UI.copyEmail)}
      <span aria-live="polite" className="ml-2 text-text-2">{copied ? t(UI.copied) : ""}</span>
    </button>
  );
}
```

- [ ] **Step 2：`InquiryList`（client；D10 主旨規則）**

```tsx
"use client";

import { Card } from "@/components/ui/Card";
import { INQUIRY_TYPES } from "@/content/details/contact";
import { CONTACT_EMAIL, UI } from "@/content/site";
import { useT } from "@/lib/lang";

/** Inquiry types that address a fab get "類型｜貴廠名稱" as the subject (plan §4 D10). */
const FAB_FACING = new Set(["建置規劃", "技術諮詢", "供應商協調"]);

export function InquiryList() {
  const t = useT();
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {INQUIRY_TYPES.map((it) => {
        const subject = FAB_FACING.has(it.term.zh) ? `${t(it.term)}｜${t(UI.fabName)}` : t(it.term);
        return (
          <li key={it.term.zh}>
            <Card className="flex h-full flex-col gap-3">
              <h4 className="text-h3-m md:text-h3 text-text">{t(it.term)}</h4>
              <p className="text-small text-text-2">{t(it.desc)}</p>
              {it.tag && <p className="text-caption text-text-3">{t(it.tag)}</p>}
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`} className="mt-auto text-small text-gold underline-offset-4 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
```

- [ ] **Step 3：`ContactSection`**

1. 「四步交付流程」：`FLOW` 4 項做成 `<ol>`，桌機 4 欄（每項 `term` 為 h3、`desc` 為 `text-small text-text-2`）。
2. 「諮詢類型說明」：`<InquiryList />`。
3. 「直接聯絡」卡（`Card`）：`DIRECT_CONTACT` 以 `<dl>` 呈現（`dt` = `label`、`dd` = `detail`；email 的 `dd` 是 `mailto:` 連結），下方 `<CopyEmailButton />`。

本區**不放主按鈕**（手機底欄已是主按鈕）。小標文字沿用 `details/contact.ts` 三節的 heading。

- [ ] **Step 4：驗證**：check、build、audit；`out/index.html` 中 `mailto:` 連結的主旨解碼後符合 D10；點「複製 email」後剪貼簿內容正確（Playwright `context.grantPermissions(["clipboard-read","clipboard-write"])` 後讀取）。
- [ ] **Step 5：Commit**：`git commit -m "feat: contact section with prefilled mailto links and copy-email button"`

---

### Task T16：`/careers/` 招募頁

**規格**：§5.3（careers 全部內容）、§7.2（路由、metadata、可捲動）
**模型**：sonnet
**依賴**：T8
**檔案**：Create `src/app/careers/page.tsx`、`src/components/site/CareersPage.tsx`

- [ ] **Step 1：路由**

```tsx
import type { Metadata } from "next";
import { CareersPage } from "@/components/site/CareersPage";
import { slideDetail as careers } from "@/content/details/careers";
import { SITE_NAME, UI } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ path: "/careers/", title: `${UI.careers.zh} — ${SITE_NAME}`, description: careers.lede!.zh });

export default function Page() {
  return <CareersPage />;
}
```

- [ ] **Step 2：`CareersPage`**：`SiteHeader` ＋ `<main>`：
  - 頁首：`h1` = `UI.careers`、lede（`text-body text-text-2`）。
  - 依 `careers.sections` 順序渲染 4 節：kicker（原值）＋ h2（heading）＋內容：`cards` → `Card` 格線（桌機 2 欄）、`defs` → 定義清單、`stats` → `<StatGrid ids={block.ids} />`、figure → `<img>` 放在該節文字**上方**、寬度 100%、`rounded border border-line`（不得作為文字背景）。
  - 頁尾 CTA：`mailto:${CONTACT_EMAIL}?subject=招募`（次要按鈕樣式，文字為 email）。
  - `SiteFooter`。**不要** `MobileCtaBar`（它依賴 `#hero-cta`）。
- [ ] **Step 3：驗證**：build 後 `out/careers/index.html` 存在、canonical 為 `/shiny5/careers/`；`npm run verify:audit -- --route /careers/` 無違規；頁面可捲動。
- [ ] **Step 4：Commit**：`git commit -m "feat: standalone careers page"`

---

## 第 3 階段：互動六層架構圖

### Task T17：互動架構圖＋區段 2

**規格**：§6.1–§6.6、§5.7、§10.8、§10.9、DESIGN §6、§8
**模型**：**opus**
**依賴**：T8
**檔案**：Create `src/components/architecture/{ArchitectureDiagram.tsx,useArchitectureState.ts,architecture.css}`；Modify `src/components/site/sections/ArchitectureSection.tsx`

**行為規格（逐條驗收）**

| # | 要求 | 來源 |
|---|---|---|
| A1 | L1→L4 由左至右，之間 3 個**青色**數據流箭頭；金色回饋線由 L4 回到 L1，標「決策閉環：Agentic RAG 回饋製程配方」（`UI.feedbackLoop`）；L5 橫跨在上方；L6 以**虛線框**橫跨在下方 | §6.1 |
| A2 | 兩種視角按鈕 `aria-pressed`：「依架構層」（預設）／「依交付模組」 | §6.2、§6.6 |
| A3 | 架構層視角：選取一層 → 細節面板顯示 `name`、`tag`（承諾）、`pain`（痛點）、`approach`（做法）、`components`（元件 chips） | §6.2 |
| A4 | 模組視角：6 個 chip；選取後高亮 `module.layers` 的各層，細節顯示 `name`、`tag`、`body`、「橫跨 L2 · L3」 | §6.2、§6.3 |
| A5 | 在模組視角點選任一層 → 切回架構層視角並選取該層 | §6.2 |
| A6 | 數據流動畫只在根元素可見度 ≥ 50% 時播放 | §6.4 |
| A7 | 未互動時每 6 秒自動切到下一層，L1→L6 循環；根元素內第一次 pointerdown／keydown 後永久停止 | §6.4 |
| A8 | 減少動態：無數據流動畫、無自動切換 | §6.4、§10.8 |
| A9 | 每層是真正的 `<button>`；Tab 可聚焦；Enter／Space 啟動；方向鍵在層之間移動（順序 L5、L1、L2、L3、L4、L6，與手機堆疊順序相同） | §6.6 |
| A10 | 窄容器（< 48rem）：直向堆疊 L5、L1…L4、L6；選取的層在其**正下方原地展開**細節（一次一層，`aria-expanded`）；模組 chips 為可橫向捲動的一列（只有這一列內部捲動，頁面不得水平捲動） | §6.5 |
| A11 | 所有文字為 HTML（SVG 只畫箭頭與線） | §6.6 |
| A12 | 會被嵌入 `/present` 近觀面板（寬約 640px）：版面切換用 `@container`，不用視窗斷點 | §7.4 |

- [ ] **Step 1：`useArchitectureState.ts`**

```ts
"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import type { LayerId, ModuleId } from "@/content/architecture";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";

/** Visual / Tab / arrow-key order (spec §6.5 stacking order). */
export const LAYER_ORDER: readonly LayerId[] = ["L5", "L1", "L2", "L3", "L4", "L6"];
/** Auto-advance order (spec §6.4). */
const AUTO_ORDER: readonly LayerId[] = ["L1", "L2", "L3", "L4", "L5", "L6"];
const AUTO_MS = 6000;

export function useArchitectureState(rootRef: RefObject<HTMLElement | null>) {
  const reduced = usePrefersReducedMotion();
  const visible = useInView(rootRef, 0.5);
  const [view, setView] = useState<"layer" | "module">("layer");
  const [layer, setLayer] = useState<LayerId>("L1");
  const [module, setModule] = useState<ModuleId>("compute");
  const [interacted, setInteracted] = useState(false);

  const autoplay = !interacted && !reduced && visible && view === "layer";
  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => setLayer((l) => AUTO_ORDER[(AUTO_ORDER.indexOf(l) + 1) % AUTO_ORDER.length]), AUTO_MS);
    return () => clearInterval(id);
  }, [autoplay]);

  /** Spec §6.2: picking a layer while in module view switches back to layer view. */
  const selectLayer = useCallback((id: LayerId) => {
    setView("layer");
    setLayer(id);
  }, []);

  return {
    view, setView, layer, selectLayer, module, setModule,
    autoplay,
    flowing: visible && !reduced,
    /** Call from onPointerDownCapture / onKeyDownCapture on the root. */
    markInteracted: () => setInteracted(true),
    interacted,
  };
}
```

- [ ] **Step 2：`architecture.css`**（由元件 import；只用 token 變數）

```css
@keyframes arch-flow {
  to {
    stroke-dashoffset: -24;
  }
}
.arch-flow path {
  stroke: var(--color-cyan);
  stroke-dasharray: 6 6;
}
.arch-flow[data-playing="true"] path {
  animation: arch-flow 1.2s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .arch-flow path {
    animation: none !important;
  }
}
```

- [ ] **Step 3：`ArchitectureDiagram.tsx` 結構**

```tsx
"use client";

import { useRef } from "react";
import "./architecture.css";
import { LAYER_BY_ID, LAYERS, MODULES, type LayerId } from "@/content/architecture";
import { UI } from "@/content/site";
import { useT } from "@/lib/lang";
import { cn } from "@/lib/utils";
import { LAYER_ORDER, useArchitectureState } from "./useArchitectureState";

export function ArchitectureDiagram() {
  const rootRef = useRef<HTMLDivElement>(null);
  const s = useArchitectureState(rootRef);
  const t = useT();
  const highlighted = new Set<LayerId>(s.view === "module" ? MODULES.find((m) => m.id === s.module)!.layers : [s.layer]);

  const onLayerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, id: LayerId) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = LAYER_ORDER[(LAYER_ORDER.indexOf(id) + step + LAYER_ORDER.length) % LAYER_ORDER.length];
    s.selectLayer(next);
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-arch-layer="${next}"]`)?.focus();
  };

  return (
    <div ref={rootRef} data-arch data-view={s.view} data-autoplay={s.autoplay ? "on" : "off"}
      onPointerDownCapture={s.markInteracted} onKeyDownCapture={s.markInteracted}
      className="@container rounded border border-line bg-surface-1 p-4 @3xl:p-8">
      {/* 1. View toggle: two buttons with aria-pressed + data-arch-view */}
      {/* 2. Module chips row (module view): buttons with aria-pressed + data-arch-module; overflow-x-auto flex-nowrap on narrow containers */}
      {/* 3. Wide layout (@3xl): CSS grid
             row 1: L5 spanning 4 columns
             row 2: L1 L2 L3 L4, each gap holding an <svg class="arch-flow" data-arch-flow data-playing={String(s.flowing)}> arrow
             row 3: <svg> gold feedback path from under L4 back to under L1 + HTML label t(UI.feedbackLoop) (text-small text-gold)
             row 4: L6 spanning 4 columns, border-dashed
           Narrow layout (default): vertical list in LAYER_ORDER; after L1/L2/L3 a short vertical cyan arrow;
             after L4 the feedback label; the selected layer expands its detail inline (aria-expanded + aria-controls). */}
      {/* 4. Detail panel (wide layout only; narrow layout renders it inline): data-arch-detail, aria-live={s.interacted ? "polite" : "off"} */}
    </div>
  );
}
```

每個層按鈕：

```tsx
<button type="button" data-arch-layer={l.id} aria-pressed={highlighted.has(l.id)}
  onClick={() => s.selectLayer(l.id)} onKeyDown={(e) => onLayerKeyDown(e, l.id)}
  className={cn("w-full rounded border p-4 text-left transition-colors duration-200 ease-out",
    highlighted.has(l.id) ? "border-gold bg-gold-tint" : "border-line bg-surface-2 hover:border-line-strong",
    l.id === "L6" && "border-dashed")}>
  <span className="block text-small font-bold text-text">{t(l.name)}</span>
  <span className="mt-1 block text-caption text-text-2">{t(l.short)}</span>
</button>
```

（選取態：`gold-tint` 底＋`gold` 框；文字仍為 `text`／`text-2`，對比見 §4.1.1。）

細節面板內容：
- 架構層：`h3` 名稱＋`Tag`（承諾 `tag`）；兩欄（窄容器一欄）「痛點」「做法」（小標 `text-caption text-text-3`、內文 `text-small text-text-2`）；「元件」＋ `Chip` 列。
- 模組：`h3` 名稱＋`Tag`；`body`；「橫跨」＋ `module.layers` 以「 · 」連接（例「橫跨 L2 · L3」）。

`ArchitectureSection`：`return <SectionShell id="architecture"><ArchitectureDiagram /></SectionShell>;`

- [ ] **Step 4：驗證**

```bash
npm run check && npm run build
npm run verify:audit -- --route /
npm run verify:behavior
```

預期：audit 無違規（青色只用於線條，文字無青色）；behavior 的 §10.8（減少動態）、§10.9（鍵盤）兩項通過。手動逐條勾 A1–A12：
- 1440 寬：滑到區段，箭頭流動；等 13 秒，選取層 L1→L2→L3；點一下任何地方（區段內）後不再自動切換。
- 切到模組視角點「高速網絡 Fabric」→ L3、L6 高亮、顯示「橫跨 L3 · L6」；再點 L1 → 回到架構層視角、L1 選取。
- 390 寬：直向堆疊、原地展開、chips 列可橫向捲動、頁面不可水平捲動。
- 把區段捲出視窗：數據流 `data-playing="false"`。

- [ ] **Step 5：Commit**：`git commit -m "feat: interactive six-layer architecture diagram"`

---

## 第 4 階段：簡報模式與引擎改造

### Task T18：引擎改造

**規格**：§7.5（線框金色、降低密度）、§7.6（鍵盤只在 `/present`）、§8 第 1–7 項
**模型**：**opus**
**依賴**：T7（可與第 2、3 階段並行）
**檔案**：
- Modify：`src/experience/{config,Experience,Sizes,Time,Camera,Renderer,Navigation}.ts`、`src/experience/world/{World,Terrain,Particles}.ts`、`src/experience/world/scenes/BaseScene.ts`、`src/experience/materials/{revealLineMaterial,terrainMaterial,particlesMaterial}.ts`、`src/experience/shaders/revealLine.vert.ts`、`src/experience/postprocessing/Postprocessing.ts`、`src/components/ExperienceCanvas.tsx`、`src/components/OranoExperience.tsx`、`src/components/chrome/CircularMenu.tsx`（只改資料來源）
- Delete：`src/experience/postprocessing/{RGBOffsetMaterial,GlitchMaterial,postShaders}.ts`

- [ ] **Step 1：`config.ts` 拆分（§8-2）**

保留 `Vec3`、`CameraState`、`ModelConfig`（拓樸線仍使用；`color` 改由呼叫端傳入 token 值）、`TERRAIN`（去掉 `color`、`focusColor`）、`WORLD`（去掉 `clearColor`）、`AUDIO`、`CONTAINER`、`CAMERA`、`CAMERA_PORTRAIT`。**刪除** `COLORS`、`POST`、`SlideConfig`、`SLIDES`、`HEADER_LABEL*`、`MENU_LABEL*`（內容已在 `src/content/site.ts`，T3）。`EquipmentConfig` 改寫並新增：

```ts
import type { DeckModel } from "@/content/sections";

export interface EquipmentConfig {
  file: DeckModel;
  /** EdgesGeometry feature-edge threshold in degrees (higher = fewer, cleaner lines). */
  thresholdAngle: number;
  targetSize?: number;
  rotationY?: number;
  /** Line opacity via uOpacity (spec §8-4). Default 1. */
  opacity?: number;
}

/** Scene settings stay in the engine; titles/descriptions live in src/content (spec §8-2). */
export interface SceneConfig {
  equipment: EquipmentConfig;
  container: { position: Vec3; rotation: Vec3; scale: number };
  camera: { unfocus: CameraState; focus: CameraState };
  cameraPortrait?: { unfocus: CameraState; focus: CameraState };
}

export interface ExperienceOptions {
  /** One scene row per entry, in order. */
  scenes: readonly SceneConfig[];
  /** Bind Arrow / PageUp / PageDown / F / Esc on window — /present only (spec §7.6). */
  keyboard: boolean;
  /** Use the SMAA composer (dpr ≤ 1). false = direct render. */
  postFx: boolean;
  /** "viewport" = window size; "element" = the canvas's parent element (hero, spec §8-1). */
  sizing: "viewport" | "element";
}

const deckScene = (file: DeckModel, thresholdAngle: number, extra: Partial<EquipmentConfig> = {}): SceneConfig => ({
  equipment: { file, thresholdAngle, opacity: 0.6, ...extra },
  container: CONTAINER,
  camera: CAMERA,
  cameraPortrait: CAMERA_PORTRAIT,
});

// Starting values: old thresholdAngle + 10°, opacity 0.6 (spec §7.5 lower density). Tune by screenshot, Step 9.
export const SCENES: Record<DeckModel, SceneConfig> = {
  cluster_tool: deckScene("cluster_tool", 45),
  litho_scanner: deckScene("litho_scanner", 54),
  thinfilm_cvd: deckScene("thinfilm_cvd", 48),
  diffusion_furnace: deckScene("diffusion_furnace", 38),
  wafer_processor: deckScene("wafer_processor", 62),
  robot_arm: deckScene("robot_arm", 50),
  vacuum_chamber: deckScene("vacuum_chamber", 70, { targetSize: 12 }),
};

/** Hero (scroll site, spec §5.3-1): the cluster tool alone. T19 tunes `camera` for the square hero box. */
export const HERO_SCENE: SceneConfig = { ...SCENES.cluster_tool, cameraPortrait: undefined };

/** Terrain focus point for scene row i (was SLIDES[i].rgbFocal). */
export const focalFor = (row: number): Vec3 => [0, 2, row * WORLD.distanceBetween - 5];
```

- [ ] **Step 2：`Experience.ts`（§8-1、§8-7）**

- 建構子改為 `constructor(canvas: HTMLCanvasElement, options: ExperienceOptions)`，存 `this.options`。
- `this.sizes = new Sizes(options.sizing === "element" ? canvas.parentElement : null);`
- `this.navigation = new Navigation(this, options.keyboard);`
- 新增：

```ts
  /** Fired on Esc while the detail panel or the index overlay is open (/present wires it to close them). */
  onEscape: (() => void) | null = null;

  /** Stop the requestAnimationFrame loop entirely (hero off-screen, spec §8-7). */
  pause(): void {
    this.time.stop();
  }

  resume(): void {
    this.time.start();
  }

  get running(): boolean {
    return this.time.running;
  }
```

`renderPaused` 保留（`/present` 預載畫面使用）。

- [ ] **Step 3：`Time.ts`（rAF 真的停止）**

現有欄位 `start: number` 與新方法 `start()` 同名，先把欄位改名為 `startedAt`：

```ts
export default class Time extends EventEmitter {
  startedAt: number;
  current: number;
  elapsed: number;
  delta: number;
  running = false;

  private rafId = 0;

  constructor() {
    super();
    this.startedAt = Date.now();
    this.current = this.startedAt;
    this.elapsed = 0;
    this.delta = 16;
    this.start();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.current = Date.now();
    this.rafId = window.requestAnimationFrame(() => this.tick());
  }

  stop(): void {
    this.running = false;
    window.cancelAnimationFrame(this.rafId);
  }

  private tick(): void {
    if (!this.running) return;
    const currentTime = Date.now();
    this.delta = currentTime - this.current;
    this.current = currentTime;
    this.elapsed = this.current - this.startedAt;
    this.emit("tick");
    this.rafId = window.requestAnimationFrame(() => this.tick());
  }

  destroy(): void {
    this.stop();
    this.removeAll();
  }
}
```

- [ ] **Step 4：`Sizes.ts`（element 模式）**

建構子收 `target: HTMLElement | null`。`target` 存在時以 `target.clientWidth/clientHeight` 為尺寸、用 `ResizeObserver` 監聽；否則維持 `window` 與 `resize` 事件。`destroy()` 斷開 observer 或移除 listener。

- [ ] **Step 5：`Camera.ts`**

- 狀態改以索引存取：`setState(index: number, kind: "unfocus" | "focus", duration = 3, ease = "power2.inOut")`，從 `experience.options.scenes[index]` 取 `camera`／`cameraPortrait`；`currentStateName` 換成 `{ index, kind }`。
- `handleMouseMove`：`sizing === "element"` 時以 `canvas.getBoundingClientRect()` 換算游標（相對於元素），否則沿用視窗換算。

- [ ] **Step 6：`Navigation.ts`（§8-6）**

```ts
  constructor(experience: Experience, keyboard: boolean) {
    this.experience = experience;
    this.keyboard = keyboard;
    if (keyboard) window.addEventListener("keydown", this.handleKeyDown);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const blocked = this.focused || this.menuOpen;
    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        if (!blocked) { e.preventDefault(); this.next(); }
        break;
      case "ArrowLeft":
      case "PageUp":
        if (!blocked) { e.preventDefault(); this.prev(); }
        break;
      case "f":
      case "F":
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen();
        break;
      case "Escape":
        if (blocked) this.experience.onEscape?.();
        break;
    }
  };
```

`goTo`：上限改 `experience.options.scenes.length - 1`；`camera.setState(clamped, "unfocus", 3)`；**刪除** `renderer.post.setFocal(...)`、`renderer.post.playTransitionGlitch()`。`enterFocus`／`exitFocus`／`closeMenu` 改用索引版 `setState`；`openMenu`／`closeMenu` 刪除 `showMenuGlitch`／`hideMenuGlitch`，保留鏡頭後拉。`destroy()` 只在 `keyboard` 時移除 listener。

- [ ] **Step 7：渲染與材質（§8-3、§8-4、§8-5、§7.5）**

- `revealLine.vert.ts`：加 `uniform float uOpacity;`，`vAlpha = focusDistance * alphaFluctuation * uOpacity;`。
- `revealLineMaterial.ts`：簽名 `createRevealLineMaterial(color, revealPosition, opacity = 1)`，uniforms 加 `uOpacity: { value: opacity }`。
- `Postprocessing.ts`：只留 `RenderPass`＋（`devicePixelRatio <= 1` 時）`SMAAPass`；刪除 rgbOffset／menuGlitch／transitionGlitch／focal 相關程式與 import；刪三個 postprocessing 檔。
- `Renderer.ts`：`setClearColor(color.bg, 1)`（`import { color } from "@/theme"`，§8-5）；`this.post = options.postFx ? new Postprocessing(...) : null`；`update()`：有 `post` 用 composer，否則 `this.instance.render(scene, camera.instance)`；`resize`／`destroy` 對應處理。
- `BaseScene.ts`：建構子 `(scene, config: SceneConfig, row: number)`；`zOffset = row * WORLD.distanceBetween`；`Terrain` 的 `focusPosition: focalFor(row)`；拓樸線色 `color.line`；設備線色 `color.gold`、透明度 `config.equipment.opacity ?? 1`；`ModelConfig.color` 的呼叫端改傳 token。
- `World.ts`：`this.scenes = experience.options.scenes.map((cfg, row) => new BaseScene(scene, cfg, row));`（首屏 1 個場景＝1 個地形，§8-7）。
- `terrainMaterial.ts`：`uColor` 用 `color.line`、`uFocusColor` 用 `color.gold`；`particlesMaterial.ts`：`uColor` 用 `color.gold`。

- [ ] **Step 8：呼叫端**

`ExperienceCanvas.tsx`：加 `options: ExperienceOptions` prop，`new Experience(canvas, options)`。

`OranoExperience.tsx`：

```tsx
import { SCENES, type ExperienceOptions } from "@/experience/config";
import { SECTIONS, deckKicker } from "@/content/sections";
import { UI } from "@/content/site";

const DECK_OPTIONS: ExperienceOptions = {
  scenes: SECTIONS.map((s) => SCENES[s.deckModel]),
  keyboard: true,
  postFx: true,
  sizing: "viewport",
};
const TOTAL = SECTIONS.length;
```

- `<ExperienceCanvas options={DECK_OPTIONS} onReady={handleReady} />`。
- `const section = SECTIONS[slideIndex];` 取代 `SLIDES[slideIndex]`。過渡期（T22 前）：`<GlitchTitle key={slideIndex} title={section.kicker} />`、`<Description text={lang === "中" ? section.title.zh : section.title.en || section.title.zh} kicker={deckKicker(section)} />`。
- Header 的 `headerLabel`／`menuLabel` 改用 `UI.presentTagline`／`UI.presentMenuLabel`（依目前 `lang` 取 zh／en）。
- `exp.onEscape` 本任務不指派（T22 接線）；在此之前 Esc 由 InspectPanel 自己的監聽處理。

`CircularMenu.tsx`：`SLIDES` 改 `SECTIONS`；顯示 `section.kicker`、序號 `section.order`；`onSelect(section.order - 1)`（T22 會刪除此檔）。

- [ ] **Step 9：驗證**

```bash
npm run check && npm run lint && npm run build
grep -rn "SLIDES\|COLORS\|POST\b\|rgbFocal\|0x05070f" src ; echo "(expect no lines)"
```

`npm run dev` 開 `/present/`：
- 7 張投影片皆可進入，模型依 `SECTIONS` 順序（cluster_tool … vacuum_chamber）出現，線框為金色，沒有 RGB 色偏、沒有換頁 glitch。
- `ArrowRight`/`PageDown` 下一張、`ArrowLeft`/`PageUp` 上一張、`F` 切全螢幕；近觀開啟時方向鍵不換頁。
- 每張截圖（1440×900），與 `docs/design-references/slide-0*-1440.png` 比較：線條明顯變少、輪廓仍清楚、模型不落在右側文字區；不清楚就調 `thresholdAngle`／`opacity`，回報最終值。
- 開 `/`：沒有任何 `keydown` 綁定（`/` 尚未載入引擎）。

- [ ] **Step 10：Commit**

```bash
git add -A src/experience src/components/ExperienceCanvas.tsx src/components/OranoExperience.tsx src/components/chrome/CircularMenu.tsx
git commit -m "refactor(engine): options object, scene/content split, no glitch passes, uOpacity, theme colours, scoped keyboard"
```

---

### Task T19：首屏即時 3D 與靜態後備

**規格**：§5.3-1、§5.4（條件式靜態圖）、§8-7、§10.7、§10.8
**模型**：**opus**
**依賴**：T18、T9
**檔案**：Create `src/components/site/hero/HeroVisual.tsx`；Modify `src/components/site/sections/HeroSection.tsx`、`src/experience/config.ts`（只改 `HERO_SCENE.camera`）

- [ ] **Step 1：`HeroVisual.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type Experience from "@/experience/Experience";
import { HERO_SCENE } from "@/experience/config";
import { asset } from "@/lib/asset";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const hasWebGL2 = () => !!document.createElement("canvas").getContext("webgl2");

/**
 * Static WebP by default (SSR, no-JS, < 768 px, no WebGL2, reduced motion — spec §5.4).
 * Otherwise lazy-loads the engine (separate chunk) with one scene, no keyboard, no post-fx,
 * element sizing, and stops its rAF loop while the hero is off-screen (spec §8-7).
 */
export function HeroVisual() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const [mode, setMode] = useState<"static" | "live">("static");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced || !wide || !hasWebGL2()) return;
    let exp: Experience | null = null;
    let io: IntersectionObserver | null = null;
    let cancelled = false;
    void import("@/experience/Experience").then(({ default: Engine }) => {
      if (cancelled || !canvasRef.current || !boxRef.current) return;
      exp = new Engine(canvasRef.current, { scenes: [HERO_SCENE], keyboard: false, postFx: false, sizing: "element" });
      exp.onLoaded = () => setMode("live");
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) exp?.resume();
        else exp?.pause();
        setRunning(e.isIntersecting);
      });
      io.observe(boxRef.current);
    });
    return () => {
      cancelled = true;
      io?.disconnect();
      exp?.destroy();
      setMode("static");
    };
  }, [reduced, wide]);

  return (
    <div ref={boxRef} data-hero-visual data-mode={mode} data-running={running} className="relative mx-auto aspect-square w-full max-w-[560px] bg-bg">
      <img data-hero-still src={asset("/assets/images/hero-still.webp")} alt="" aria-hidden width={800} height={800}
        className={cn("absolute inset-0 h-full w-full object-contain transition-opacity duration-[600ms]", mode === "live" && "opacity-0")} />
      <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 h-full w-full transition-opacity duration-[600ms]", mode === "live" ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
```

（cleanup 中的 `setMode("static")` 若觸發 `react-hooks/set-state-in-effect` lint，改為在 effect 一開頭不重設、由 `wide`／`reduced` 改變時的條件渲染判斷 `mode === "live" && wide && !reduced`。以 lint 結果為準。）

- [ ] **Step 2：`HeroSection` 改兩欄**

外層容器加 `md:grid md:grid-cols-12 md:items-center md:gap-12`；原文字欄包在 `md:col-span-7`；新增 `<div className="mt-12 md:col-span-5 md:mt-0"><HeroVisual /></div>`。手機（< 768）視覺在文字與數字**之後**（降低靜態圖成為 LCP 的機率，R1）。

- [ ] **Step 3：調整 `HERO_SCENE.camera`**

讓 cluster_tool 置中、完整入鏡於正方形框（建議從 `CAMERA.unfocus` 出發，把 `pos` 拉近、`rot.y` 調到看得到兩面）；`focus` 設為與 `unfocus` 相同（首屏不進入近觀）。以 1440×900 截圖確認，回報最終值。

> 這時 `hero-still.webp` 還不存在（T20 產生），靜態圖會 404。這是 T19 與 T20 之間預期的中間狀態。

- [ ] **Step 4：驗證**

- 1440 寬開 `/`：`data-mode` 由 `static` 變 `live`，模型線條逐漸畫出；捲到區段 3 之後，`data-running="false"`；以 DevTools Performance 錄 3 秒確認離開首屏後沒有 rAF 呼叫。
- 390 寬、或以 `reducedMotion: "reduce"` 開啟：`data-mode="static"`，network 面板**沒有**載入 three／GLB 的 chunk。
- `npm run build` 後在 `out/_next/static/chunks/` 中確認 three 不在 `/` 的初始 chunk（初始載入的 JS 不含 `WebGLRenderer` 字串；它應在 lazy chunk）。
- `npm run verify:behavior` 的停用 JS、減少動態兩項通過（減少動態項中的架構圖子項已由 T17 完成）。

- [ ] **Step 5：Commit**：`git commit -m "feat: lazy live 3D hero with static fallback and off-screen pause"`

---

### Task T20：首屏靜態圖渲染腳本

**規格**：§5.4（由腳本以引擎渲染首屏模型一次，輸出 WebP 並 commit）、§11
**模型**：sonnet
**依賴**：T19、T6
**檔案**：Create `scripts/render-hero-still.mts`、`public/assets/images/hero-still.webp`；Modify `package.json`（加 `"render:hero-still"` script；見 §1.3 所有權）

- [ ] **Step 1：腳本**

```ts
// Renders the live hero once and saves it as the static fallback (spec §5.4). Re-run when the model or camera changes.
// Precondition: `npm run build` (no basePath).
import sharp from "sharp";
import { serveOut } from "./verify/serve.mts";
import { launch } from "./verify/lib.mts";

const server = await serveOut({ port: 4180 });
const browser = await launch(); // system Chrome (channel "chrome"), software WebGL args
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
await page.goto("http://localhost:4180/");
await page.waitForSelector('[data-hero-visual][data-mode="live"]', { timeout: 90_000 });
await page.waitForTimeout(3500); // reveal tween: 1.8 s + 0.12 s per model entry
const png = await page.locator("[data-hero-visual] canvas").screenshot();
await sharp(png).resize(800, 800, { fit: "contain" }).webp({ quality: 85 }).toFile("public/assets/images/hero-still.webp");
await browser.close();
server.close();
console.log("✓ public/assets/images/hero-still.webp");
```

`package.json` 加：`"render:hero-still": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/render-hero-still.mts"`。

- [ ] **Step 2：執行**：`npm run build && npm run render:hero-still`。若畫面全黑，依 R3 處理（`GL_ARGS` 或 `headless: false`）。檔案應 < 150 KB。
- [ ] **Step 3：確認**：390 寬開 `/` 看靜態圖、1440 寬看 live → static 交接無跳動（構圖一致）。截圖交主循環**請使用者確認**。
- [ ] **Step 4：Commit**：`git commit -m "feat: render the static hero fallback from the live engine"`

---

### Task T21：近觀面板改樣式＋元件嵌入

**規格**：§6.7（`kind: 'component'`）、§7.4（近觀內容）、§7.5（`panel-90`）、§4.1.1
**模型**：sonnet
**依賴**：T17、T11、T8
**檔案**：Modify `src/components/chrome/InspectPanel.tsx`、`src/content/details/architecture.ts`、`src/content/details/process.ts`

- [ ] **Step 1：內容改用元件**

`details/architecture.ts`：`sections` 改為單一節 `{ heading: { zh: "六層架構", en: "Six-Layer Architecture" }, block: { kind: "component", id: "architecture" } }`（heading 取自 `SECTION_BY_ID.architecture.title`，以 import 引用，不重打字串）；figure 與兩個舊節移除（內容已在圖中）。
`details/process.ts`：block 改 `{ kind: "component", id: "process" }`，保留 heading／kicker／figure。

- [ ] **Step 2：`InspectPanel` 重寫樣式（行為不變）**

- 外框：`fixed inset-y-0 left-0 z-40 w-full overflow-y-auto border-r border-line bg-panel-90 md:w-[min(640px,62vw)]`；移除 `backdropFilter`。
- 頂部列：`sticky top-0 bg-bg`（實色）含 lede（`text-small text-text-2`）與關閉鈕（`aria-label`、`border-line-strong`）。
- 每節 accordion 觸發鈕：heading `text-h3-m text-text font-bold`；kicker 用 `font-mono text-kicker-m`，**顏色 `text-text-2`**（`text-3` 不得在 `panel-90` 上，§4.1.1）。
- `BlockRenderer`：
  - `stats` → `<div className="rounded bg-surface-2 p-4"><StatGrid ids={block.ids} /></div>`（金色數字放在實色底上）。
  - `defs`／`cards`／`list`／`table`：文字用 `text-text`／`text-text-2`；`tag` 用 `Tag` 元件（`gold-tint` 底上的金字，允許）；清單圓點改 `bg-gold` 小方塊即可（非文字）。
  - `component` → `architecture`: `<ArchitectureDiagram />`；`process`: `<ProcessGrid />`（兩者都有自己的實色底，可放在 `panel-90` 上）。
- figure：`rounded border border-line`；影片在減少動態時不自動播放。
- **刪除**面板自己的 `keydown` Escape 監聽（改由引擎 `onEscape`，T22 接線）。
- 所有 `var(--font-blender)`、`var(--font-nunito)` 與色碼字面值全部移除（字族繼承 `font-sans`）。

- [ ] **Step 3：驗證**

```bash
npm run check && npm run build
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/check-colors.mts | grep InspectPanel ; echo "(expect no lines)"
npm run verify:audit -- --route /present/
```

手動：`/present` 第 2 張開近觀 → 架構圖可操作（Tab、方向鍵、模組視角）；第 3 張 → 工藝卡含線稿；第 4 張 → 8 個數字；390 寬面板全寬、無水平捲動。（Esc 關閉在 T22 前暫時無作用，屬預期。）

- [ ] **Step 4：Commit**：`git commit -m "feat: restyle inspect panel and embed the architecture diagram and process grid"`

---

### Task T22：簡報 HUD、卡面、索引覆蓋層、簡報功能

**規格**：§7.4（卡面）、§7.5（中文標題＋mono kicker、`07 / 07`、索引覆蓋層、退役 glitch／圓形選單／裝飾 HUD）、§7.6（鍵盤、閒置隱藏、聲音預設關閉）
**模型**：sonnet
**依賴**：T18、T21、T23、T13、T15
**檔案**：
- Create：`src/components/chrome/{SlideFace,DeckIndex}.tsx`、`src/components/chrome/useIdle.ts`
- Modify：`src/components/OranoExperience.tsx`、`src/components/chrome/{Header,Footer,Counter,EnterButton,NavArrows}.tsx`、`src/app/globals.css`（chrome 區塊）
- Delete：`src/components/chrome/{GlitchTitle,CircularMenu,Description}.tsx`

- [ ] **Step 1：`useIdle.ts`（3 秒無操作）**

```ts
"use client";

import { useEffect, useState } from "react";

export function useIdle(ms = 3000): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), ms);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), ms);
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
    };
  }, [ms]);
  return idle;
}
```

- [ ] **Step 2：`SlideFace.tsx`（§7.4 卡面；含金色的內容一律在實色 `bg-surface-1` 卡上）**

```tsx
"use client";

import { StatGrid } from "@/components/ui/StatGrid";
import { PhaseTimeline } from "@/components/site/delivery/PhaseTimeline";
import { ARCHITECTURE_SUMMARY } from "@/content/architecture";
import { DIRECT_CONTACT } from "@/content/details/contact";
import { slideDetail as technology } from "@/content/details/technology";
import { HERO } from "@/content/hero";
import { PROCESSES } from "@/content/process";
import { deckKicker, type Section } from "@/content/sections";
import { STAT_GROUPS } from "@/content/stats";
import { useT } from "@/lib/lang";

export function SlideFace({ section }: { section: Section }) {
  const t = useT();
  const body = (() => {
    switch (section.id) {
      case "hero":
        return (<><p className="text-h3-m md:text-h3 text-text">{t(HERO.headline)}</p><div className="mt-6"><StatGrid ids={STAT_GROUPS.hero} /></div></>);
      case "architecture":
        return <p className="text-body-m md:text-body text-text-2">{t(ARCHITECTURE_SUMMARY)}</p>;
      case "process":
        return <ul className="grid grid-cols-2 gap-2 text-small text-text">{PROCESSES.map((p) => <li key={p.id}>{t(p.title)}</li>)}</ul>;
      case "outcomes":
        return <StatGrid ids={STAT_GROUPS.outcomesFace} />;
      case "delivery":
        return <PhaseTimeline variant="compact" />;
      case "technology":
        return <p className="text-body-m md:text-body text-text-2">{t(technology.lede!)}</p>;
      case "contact":
        return (<dl className="grid gap-2 text-small">{DIRECT_CONTACT.slice(0, 2).map((c) => (<div key={c.label.zh}><dt className="text-text-3">{t(c.label)}</dt><dd className="text-text">{t(c.detail)}</dd></div>))}</dl>);
    }
  })();
  return (
    <div className="rounded border border-line bg-surface-1 p-6">
      <p className="font-mono text-kicker-m md:text-kicker text-text-3">{deckKicker(section)}</p>
      <h2 data-present-title className="mt-2 text-h2-m md:text-h2 text-text">{t(section.title)}</h2>
      <div className="mt-6">{body}</div>
    </div>
  );
}
```

- [ ] **Step 3：`DeckIndex.tsx`（取代圓形選單；實色全螢幕覆蓋層）**

`<div data-present-index role="dialog" aria-modal="true" aria-label={t(UI.presentMenuLabel)} className="fixed inset-0 z-40 overflow-y-auto bg-bg">`，內含 `<ol>`：每項為按鈕「`{pad(order)}` ＋ 中文/英文標題」（序號 `font-mono text-gold`、標題 `text-h2-m md:text-h2 text-text`），點擊 `onSelect(order - 1)`；右上關閉鈕。開啟時把焦點移到第一項。

- [ ] **Step 4：其他 chrome 元件**

- `Counter.tsx`：輸出 `` `${pad(current + 1)} / ${pad(total)}` ``（§7.5：`07 / 07`），`data-present-counter`，外層 `rounded bg-panel-90 px-3 py-2 font-mono text-kicker text-text-2`；刪除 hachure。
- `Header.tsx`：左上 tagline 放進 `bg-panel-90` 小面板（`text-small text-text`）；右上按鈕 `data-present-index-trigger`（`UI.presentMenuLabel`＋三橫線 icon，icon 用 `currentColor`）；刪除黃色短條與 `fill="white"`。
- `Footer.tsx`：語言切換改用 `@/components/site/LangToggle`；聲音波形用 `bg-gold`／`bg-line-strong`；「Return to ShinyLogic」與 logo 字樣放進 `bg-panel-90` 面板；`Logo` 已是金屬透明版（T5）。**使用者 2026-12-13 決定**：HUD 的「Return to ShinyLogic」（logo＋文字）改為連到網站首頁 `/`（含 basePath），不再回到 deck 的 landing 畫面。
- `EnterButton.tsx`：`buttonClass("primary")`，`data-present-inspect`；**第 1 張（hero）沒有近觀時不渲染**（§7.4「—」）。
- `NavArrows.tsx`：icon 改 `currentColor`、`text-text`，按鈕底 `bg-panel-90`。
- `globals.css` chrome 區塊：刪除 `chrome-hachure`、`chrome-letter-reveal`、`chrome-rgb-red-reveal`、`chrome-rgb-green-reveal`、`chrome-loader-glow`；保留 `chrome-bar-wave`、`chrome-loader-sweep`。
- 刪除 `GlitchTitle.tsx`、`CircularMenu.tsx`、`Description.tsx`。

- [ ] **Step 5：`OranoExperience.tsx` 接線**

- HUD 區塊改為：`<div className="fixed bottom-24 left-6 right-6 z-10 md:bottom-auto md:left-auto md:right-12 md:top-28 md:w-[440px]">` 內放 `<SlideFace section={section} />` 與 `EnterButton`（近觀開啟時卡面淡出，沿用原 `focused` 邏輯）。
- `menuOpen` 時渲染 `<DeckIndex onSelect={handleSelectSlide} onClose={closeMenu} />`。
- `handleReady` 中：`exp.onEscape = () => { if (focusedRef.current) handleToggleFocus(); else closeMenu(); };`（用 ref 讀最新的 `focused`，避免閉包取到舊值）。
- **聲音預設關閉**（§7.6）：`handleEnterExperience` 移除 `setSoundOn(true)`。
- **閒置隱藏**：`const idle = useIdle(3000) && phase === "slider";`；根 `div` 加 `className={idle ? "cursor-none" : undefined}`；HUD、Header、Footer、NavArrows、Counter 的外層加 `transition-opacity duration-200 ${idle ? "pointer-events-none opacity-0" : "opacity-100"}`（近觀面板開啟時不隱藏面板本身）。
- 子元件的 `lang` prop 全部移除，改在子元件內用 `useT()`／`useLang()`；刪除 T7 留下的 `"中" | "EN"` 轉接程式。

- [ ] **Step 6：驗證**

```bash
npm run check && npm run lint && npm run build
npm run verify:audit -- --route /present/
npm run verify:behavior
```

預期：audit 的 HUD 狀態無 `[contrast]`、`[pair]`、`[on-media]`（文字都在 `panel-90` 或實色卡上）；behavior 的 §10.6（兩模式同步）、§7.6 簡報鍵、§10.13 語言通過。手動：
- 計數顯示 `01 / 07`…`07 / 07`；標題為中文、上方 mono kicker `03 // RESOLVE` 等。
- 索引覆蓋層列出 7 項（編號＋中文標題），可點選跳頁；Esc 關閉；近觀開啟時 Esc 關閉近觀。
- 3 秒不動：游標與 HUD 隱藏；動滑鼠立即出現。
- 進入後聲音為關閉狀態，可手動開啟。
- 390 寬：卡面、計數、箭頭不重疊、無水平捲動。
- 頁面上不再出現 `X:0720`、`SYS-v5`（T23 處理預載畫面那兩個）、glitch 標題、圓形選單。

- [ ] **Step 7：Commit**：`git commit -m "feat: presentation HUD with slide faces, index overlay, idle hide and present-only keys"`

---

### Task T23：預載畫面改樣式

**規格**：§7.5（退役裝飾 HUD）、§7.6（預載畫面保留、進度條金色）、§4.1.1、§4.1.3
**模型**：sonnet
**依賴**：T18（之後才輪到 T22；可與 T19、T21 並行）
**檔案**：Modify `src/components/chrome/HeroLanding.tsx`、`src/components/hero/HeroParticles.tsx`、`src/components/hero/heroParticlesEngine.ts`、`src/components/OranoExperience.tsx`（只刪 `<HeroLanding>` 的 `lang`、`onLangChange` 兩個 prop）

- [ ] **Step 1：`HeroLanding.tsx`**

- 容器底色 `bg-bg`（取代 `#14100D`）。影片與粒子維持全幅背景。
- 中央內容（kicker、h1、數字、進度條、CTA）放進 `rounded bg-panel-90 p-8` 面板（`/present` 允許 `panel-90`，§4.1.1）；**刪除** radial-gradient 遮罩。
- kicker：沿用原文 `INTELLIGENT WAFER FAB // SYSTEMS INTEGRATOR`，`font-mono text-kicker text-text-2`。
- h1：`HERO.headline`（`@/content/hero`），`text-display-m md:text-display text-text`（取代 Fraunces）。
- chips 已在 T3 刪除（數字不得在 `stats.ts` 以外定義，§10.5），不要加回。
- 進度條：軌道 `bg-line`、填色 `bg-gold`（§7.6）；文字 `LOADING n%` 為 `font-mono text-caption text-text-2`。
- CTA「進入體驗 →」：`buttonClass("primary")`、`data-present-enter`、`disabled` 時 `opacity-50`。
- 刪除提示行「點擊進入 · 開啟聲音體驗」（聲音已預設關閉，原句不再為真；只刪不改寫）。
- 刪除左下 `X:0720 Y:0450 [REC]` 與右下 `顯藝科技 SHINYLOGIC // SYS-v5`（§7.5）。
- 右上語言切換改用 `@/components/site/LangToggle`，外包 `bg-panel-90` 小面板。
- 移除 `monoFont`、`lang`／`onLangChange` props（語言改讀 `useLang`）；`OranoExperience` 的 `<HeroLanding …>` 刪掉這兩個 prop（T23 排在 T18 之後、T22 之前，不會與其他任務同時改這個檔）。

- [ ] **Step 2：粒子只用金色**

`heroParticlesEngine.ts`：

```ts
import { color, hexToRgb, withAlpha } from "@/theme";

const [gr, gg, gb] = hexToRgb(color.gold).map((c) => (c / 255).toFixed(3));
// in FRAG: replace the three const lines with
//   const vec3 GOLD  = vec3(${gr}, ${gg}, ${gb});
//   const vec3 WHITE = vec3(1.00, 0.96, 0.86);
// and `vec3 base = mix(GOLD, CLAY, v_ring);` with `vec3 base = GOLD;`
```

（FRAG 改為以 template literal 組字串。）Canvas 2D 後備：`ctx.fillStyle = color.bg`；兩處 `` `rgba(233,196,106,${a})` `` 改 `withAlpha(color.gold, a)`；`rgba(224,122,95,…)`（退役珊瑚橘）那一支改為同樣的 `withAlpha(color.gold, a)`。刪除含色碼的註解（`#14100D`、`#E9C46A`、`#E07A5F`）。`HeroParticles.tsx` 刪除註解中的 `#14100D`。

- [ ] **Step 3：驗證**：check、build；`check:colors` 輸出不再含 `HeroLanding`、`hero/`；`grep -rin "e07a5f\|14100d\|clay" src` 無輸出；`verify:audit --route /present/` 的預載狀態無違規；目視：粒子環全金色、進度條金色。
- [ ] **Step 4：Commit**：`git commit -m "feat: gold-only preload screen on solid panels, retire decorative HUD"`

---

### Task T24：色碼清零並接進 CI

**規格**：§7.3、§10.11
**模型**：sonnet
**依賴**：T8–T23 全部合併
**檔案**：依 `check:colors` 的輸出逐一修改；Delete `src/components/chrome/Loader.tsx`；Modify `package.json`（CI 已跑 `npm run check`，不需改 workflow）

- [ ] **Step 1**：`npm run check:colors`，列出剩餘違規。
- [ ] **Step 2**：刪除 `src/components/chrome/Loader.tsx`（先 `grep -rn "Loader" src` 確認沒有 import；理由見 §2.2）。其餘違規改用 token class 或 `@/theme`；`0x…`、註解中的色碼一併處理。若出現本計畫未預期的檔案，回報主循環。
- [ ] **Step 3**：`npm run check:colors` → `✓ colours …`。
- [ ] **Step 4**：`package.json` 的 `check` 改為 `npm run check:contrast && npm run check:content && npm run check:fonts && npm run check:illustrations && npm run check:colors`。CI 已執行 `npm run check`，無需改 workflow。
- [ ] **Step 5**：`npm run check && npm run lint && npm run build` 全通過。
- [ ] **Step 6：Commit**：`git commit -m "chore: zero colour literals outside theme.ts and enforce it in CI"`

---

## 第 5 階段：驗收

### Task T25：§10 十三項全部驗收

**模型**：sonnet 執行；修正依性質派發（樣式／文案 → sonnet，引擎或架構圖 → opus）；最後依 `CLAUDE.md` 以 Codex（`/codex:review`）做一般審查、（`/codex:adversarial-review`）做對抗審查。
**依賴**：T24、T20（T13-B 若已解除阻塞也一併納入）

- [ ] **Step 1：全新建置兩種版本並跑全部檢查**

```bash
npm ci
npm run check && npm run lint
npm run verify:basepath            # §10.12：無 basePath 與 /shiny5 兩次建置＋爬取
npm run build
npm run verify:audit  # §10.1–§10.4（三路由 × 390/1440）
npm run verify:behavior
npm run build:pages
npm run verify:lighthouse          # §10.7 LCP、§10.9 a11y
git status --porcelain src/app/theme.css src/fonts/generated   # §10.10、§10.11 漂移：應無輸出
```

- [ ] **Step 2：逐條核對（全部要有證據：指令輸出或截圖路徑）**

| §10 | 驗收內容 | 證據 |
|---|---|---|
| 1 | 390px 三路由無重疊、無水平捲動、無裁切 | `verify:audit` 無 `[h-scroll]`／`[clipped]`；人工檢視 `.verify/*-390.png`（含 `/present` 進入後、近觀開啟狀態） |
| 2 | 文字底色為實色 token 或 `panel-90`；3D／影像不在文字下方 | `verify:audit`（三路由 × 390／1440）無 `[on-image]`、`[on-media]`、`[background]` |
| 3 | 中文只有 400／700；只載入 Noto 400、700 | `verify:audit` 無 `[weight]`／`[font-face]`；`grep -n "NotoSansTC-" src/app/layout.tsx` 只有兩個 |
| 4 | 對比符合 §4.1.1；金字只在 4 種底上 | 渲染對比：`verify:audit`（`/`、`/present/`、`/careers/` × 390／1440）無 `[contrast]`；token 數值：`npm run check:contrast` ✓；允許的組合：`verify:audit` 無 `[pair]` |
| 5 | stats／六層單一來源 | `npm run check:content` ✓；`grep -rn "L1 輸入層" src` 只有 `architecture.ts` |
| 6 | 兩模式標題與順序來自 `sections.ts` | `verify:behavior` 同步項通過 |
| 7 | 停用 JS 可讀；行動版 LCP 為文字且 ≤ 2.5s | `verify:behavior` 停用 JS 項；`verify:lighthouse` 的 `/` LCP 中位數與 LCP 元素 |
| 8 | 減少動態：無數據流、無自動切換、無位移、首屏靜態圖 | `verify:behavior` 減少動態項 |
| 9 | Lighthouse a11y 三路由 ≥ 95（mobile、3 次中位數、`/shiny5`）；架構圖可完全鍵盤操作 | `verify:lighthouse` 輸出；`verify:behavior` 鍵盤項 |
| 10 | woff2 每字重 ≤ 200 KB（通過／失敗門檻）；缺字即失敗；重產後無 diff | `npm run check:fonts` ✓（任一字重 > 200 KB 即失敗；`gen:fonts` 同樣會讓 build 失敗）；T2 Step 3 的缺字失敗測試紀錄；Step 1 最後一行無輸出 |
| 11 | `src/` 無色碼字面值、退役色不存在、`theme.css` 無漂移 | `npm run check:colors` ✓；Step 1 最後一行無輸出 |
| 12 | 兩種 basePath 下每個路由與資產皆 200 | `verify:basepath` ✓ |
| 13 | 切換後 `<html lang>` 立即更新、跨路由保留 | `verify:behavior` 語言項 |
| 手機選單（D11，2026-12-13） | 390px 開啟選單無重疊、無水平捲動；鍵盤可操作（Tab 焦點限制在選單內、Esc 關閉、焦點回到選單按鈕）；點錨點關閉並捲至區段 | 開啟狀態截圖；人工或 Playwright 鍵盤檢查 |
| 架構圖動態控制（2026-12-13） | 開啟任一層詳情後不再自動切換（390 與 1440）；暫停／播放按鈕可見、可用鍵盤操作，aria-label 隨語言切換；減少動態下無動畫、不顯示按鈕 | `verify:behavior` |

- [ ] **Step 3：修正迴圈**：任何一條失敗 → 依 `superpowers:systematic-debugging` 找根因 → 派發修正 → 重跑該條與 Step 1 全部。LCP 不達標時依 R1 的順序嘗試；仍不達標則停下，請使用者決定。
- [ ] **Step 4：使用者確認點彙整**：logo（T5）、8 張線稿（T10）、首屏靜態圖（T20）、§4 中仍為〔預設〕的 D4–D7、D9–D15（D1 阻塞；D2、D3、D8、D16 已決定）。D4–D7、D9–D15 已於 2026-12-13 由使用者接受。全部確認後才進入合併。
- [ ] **Step 5：Codex 審查**：主循環以 `/codex:review` 審 `master...redesign` 全部差異，以 `/codex:adversarial-review` 做對抗審查；採納的修正回到 Step 3。
- [ ] **Step 6：交付**：主循環依 `superpowers:finishing-a-development-branch` 決定合併方式（§7.1：合併回 `master` 後由現有 GitHub Actions 部署）。

---

## 附錄 A：規格對應矩陣（自我檢查用）

| 規格 | 任務 |
|---|---|
| §4.1 色彩 token、§4.1.1 對比、§4.1.2 text-3 | T1（D14） |
| §4.1.3 退役色 | T1（規則）、T18、T21–T24（清除） |
| §4.2 字型與退役、§4.2.1 子集化 | T2、T7 |
| §4.3 字級 | T1、T8 |
| §4.4 間距、圓角、動態 | T1、T8（Reveal）、T17 |
| §4.5 Logo | T5、T8（header）、T9（首屏金屬版）、T22（簡報） |
| §5.1、§5.2 Header／Footer | T8 |
| §5.3 區段 1–7、careers | T9、T17、T11、T12、T13（＋T13-B）、T14、T15、T16 |
| §5.4 無載入門檻、靜態圖、遵循標準、email | T9、T19、T20、T14、T15 |
| §5.5 中英切換 | T4、T8、T22 |
| §5.6 工藝線稿 | T10、T11 |
| §5.7 手機版重排 | T8、T11–T17 |
| §6 互動架構圖 | T17、T21（嵌入） |
| §6.7 內容模型、`kind: 'component'` | T3、T21 |
| §7.2 路由、overflow、metadata、連結寫法 | T7、T16 |
| §7.3 單一來源 token、lint 規則 | T1、T7、T24 |
| §7.4 deck | T3（sections）、T18（scenes）、T22（卡面） |
| §7.5 視覺調整 | T18（線框金色、密度）、T21、T22、T23 |
| §7.6 簡報功能 | T18（鍵盤）、T22（閒置、聲音、Esc）、T23（預載金色） |
| §8 引擎改造 1–7 | T18（全部）、T19（首屏模式使用） |
| §10 驗收 1–13 | T6（工具）、T25（執行） |
| §11 風險與未決 | §4 D1–D15、R1–R3；T13-B |

## 附錄 B：執行方式建議

建議用 `superpowers:subagent-driven-development`：主循環依 §1.2 的批次派發，每個任務一個新的子代理（模型依任務表），並行批次用 `isolation: "worktree"`；每個任務完成後先跑該任務的驗證步驟、再由主循環檢查差異並 commit（haiku），最後合併到 `redesign`。
