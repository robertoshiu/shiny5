# DESIGN.md: 顯藝科技 ShinyLogic 設計系統

> Established 2026-12-12; changes need the user's explicit approval.
>
> 完整背景與決策理由見設計規格：[`docs/superpowers/specs/2026-12-12-shiny5-redesign-design.md`](docs/superpowers/specs/2026-12-12-shiny5-redesign-design.md)
>
> 本檔是 QA 對照用的速查。
> - 任何視覺或 UI 決定前先讀本檔；不符本檔的程式碼在 QA 時須標出。
> - 所有 token 的程式單一來源是 `src/theme.ts`，`src/app/theme.css` 由 `scripts/gen-theme.ts` 產生，不可手改。

## 1. 美學方向

工程規格感的深色科技站：

- **底子**：藍黑底、單一品牌金、精準的細線與等寬標籤。
- **3D**：金色線框設備只在首屏與簡報模式出現。
- **內容**：其餘內容平鋪、可讀，像一份寫得很好的技術規格書。

信任感來自清楚與技術深度，不靠特效。克制優先：一個強調色、不加陰影、不用 glitch。

## 2. 色彩 token

| Token | 值 | 允許用途 | 不可用於 |
|---|---|---|---|
| `bg` | `#05070F` | 頁面底色、3D 場景底 | — |
| `surface-1` | `#0C0F18` | 區段底、控制項底 | — |
| `surface-2` | `#131826` | 卡片、stat tile | — |
| `panel-90` | `rgba(5, 7, 15, 0.9)` | 疊在 3D canvas 上方的文字面板（`/present`） | `/` 與 `/careers` 的一般區段 |
| `line` | `#222838` | 1px 分隔線、卡片框 | 文字 |
| `line-strong` | `#3A4256` | 次要按鈕外框、強調分隔 | 文字 |
| `text` | `#ECEEF3` | 標題、主文字 | — |
| `text-2` | `#A7ADBB` | 內文說明、次要文字 | — |
| `text-3` | `#7D8497` | 註腳、kicker、metadata | 內文段落、`panel-90` 上 |
| `gold` | `#E9C46A` | 主按鈕底、數字、選取狀態、3D 線框、工藝線稿、連結 hover | 大面積底色、長段文字 |
| `gold-ink` | `#1C1606` | 金色底上的文字 | — |
| `gold-tint` | `#1A1710` | 金色選取狀態的底 | — |
| `gold-line` | `#4A3F1E` | 金色 tag 的外框 | 文字 |
| `cyan` | `#6CC5D9` | **僅限**架構圖、數據流、即時狀態指示 | 按鈕、標題、裝飾 |

**一個畫面只有一個強調色（金）**；青色只表示「數據 / 訊號」。

### 文字與底色

- 文字的直接底色只能是 `bg`、`surface-1`、`surface-2`、`gold-tint`，或 `panel-90`。
- 3D 與影像放在文字旁邊或上方，**絕不在文字下方**。
- **金色文字**只允許在以下四種底上：

  | 底 | 對比 |
  |---|---|
  | `bg` | 12.04 |
  | `surface-1` | 11.45 |
  | `surface-2` | 10.59 |
  | `gold-tint` | 10.70 |

- `panel-90` 上只允許 `text`（最壞 14.01）與 `text-2`（最壞 7.23）。
- **對比計算方法**：
  - WCAG 2.x 相對亮度；
  - 結果截斷至小數兩位，不做進位；
  - `panel-90` 以疊在純白上的最壞情況計算。
  - 完整對照表見規格 §4.1.1。

## 3. 字型

| 角色 | 字型 | 字重 |
|---|---|---|
| 中文 | Noto Sans TC（台灣字形，自架子集） | **400 / 700** |
| 西文、數字 | IBM Plex Sans | 400 / 500 / 600 |
| kicker、規格、標籤 | IBM Plex Mono | 400 / 500 |

**字重規則**：

- **中文**：
  - 標題與強調用 700。
  - 內文、標籤、按鈕用 400。
- **含中文的元素只能設 400 或 700**，不得設 500 或 600。
- **IBM Plex Sans**：
  - 600 只用於 stat 數字。
  - 500 只用於確定不含中文的純西文字串。
- 全站 `font-synthesis-weight: none`。

**字型堆疊與載入**：

- 內文與標題堆疊：`"IBM Plex Sans", "Noto Sans TC", system-ui, sans-serif`
- Mono 堆疊：`"IBM Plex Mono", monospace`
- 中文字型由 `subset-font` 在建置時子集化，自架，不從外部 CDN 載入。
- 400 與 700 兩個字重都預載。
- 每字重 ≤ 200 KB。

### 字級

| 樣式 | 桌機 | 手機 | 字重 | 行高 | 其他 |
|---|---|---|---|---|---|
| display | 56px | 32px | 700 | 1.3 | 字距 0.02em |
| h2 | 36px | 26px | 700 | 1.35 | |
| h3 | 22px | 20px | 700 | 1.4 | |
| body | 17px | 16px | 400 | 1.8 | |
| small | 14px | 14px | 400 | 1.7 | |
| caption | 12px | 12px | 400 | 1.6 | 色 `text-3` |
| kicker | 12px | 11px | 500 | 1.4 | IBM Plex Mono、大寫；字距桌機 0.14em、手機 0.12em |
| stat 數字 | 30–40px | 28px | 600 | 1.1 | IBM Plex Sans、色 `gold`、等寬數字；中文單位以 Noto 700 顯示 |
| 按鈕 | 15px | 15px | 400 | 1 | |

- 中文單行長度 ≤ 36em。
- kicker 格式：`// 02 · BY THE NUMBERS`、`03 // RESOLVE`。

## 4. 間距與版面

- 間距階：4px 基準，只用 `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96`。
- 區段上下內距：桌機 96–128px，手機 64px。
- 內容最大寬度 1200px。
- 斷點：手機 < 768px、平板 768–1199px、桌機 ≥ 1200px；最小支援寬度 390px。
- `overflow: hidden` 只用在 `/present/`；`/` 與 `/careers/` 必須可捲動。

## 5. 圓角、線條、層次

- 圓角一律 **4px**（按鈕、卡片、tag、輸入框）。
- 線條 1px `line`。
- **不使用陰影**。層次只靠 `bg → surface-1 → surface-2` 三階底色。

## 6. 動態

- UI 回饋（hover、按下、展開）：150–200ms ease-out。
- 區段進場：600ms 淡入 + 上移 16px，只播一次。
- 不使用彈跳 / overshoot。
- 所有動態尊重 `prefers-reduced-motion: reduce`：關閉位移、數據流動畫、自動切換，首屏改用靜態圖。
- **架構圖**：
  - 數據流只在可見時播放；
  - 未互動時每 6 秒自動切層，首次互動後停止。

## 7. 元件規則

| 元件 | 規格 |
|---|---|
| 主按鈕 | 底 `gold`、字 `gold-ink`、15px / 400、內距 10×18px、圓角 4px。同一視窗內最多一顆；Header 的「預約技術諮詢」用次要樣式；手機固定底欄在首屏 CTA 捲出視窗後才出現 |
| 次要按鈕 | 透明底、1px `line-strong` 外框、字 `text`、15px / 400 |
| 卡片 | 底 `surface-2`、1px `line` 框、圓角 4px、內距 24px |
| Stat tile | 上方 1px `line`；數字 `gold` 600 Plex Sans（值只取自 `src/content/stats.ts`）；標籤 14px / 400 `text`；說明 12px `text-3` |
| Tag | 底 `gold-tint`、字 `gold`、1px `gold-line` 框、12px / 400、內距 3×8px |
| Chip（元件 / 規格） | 透明底、1px `line` 框、12px / 400 `text-2` |
| Kicker | 見字級表；色 `text-3`；品牌強調處可用 `gold`（限四種允許底色） |
| 標準徽章 | 同次要按鈕外框樣式；文案只寫「遵循 / 對齊」，不寫「認證」 |
| 工藝線稿 | 扁平 SVG、`viewBox="0 0 120 120"`、只用線條不填色、線寬 1.5、圓頭端點、`currentColor`（= `gold`） |
| Logo | 扁平單色金 SVG（`currentColor`）用於 header、小尺寸與 favicon；去倒影的 3D 金屬透明圖只用於首屏與簡報模式 |

## 8. 3D 使用規則

- **3D 只出現在兩處**：
  - 捲動網站首屏；
  - 簡報模式 `/present/`。
- **首屏的 3D**：
  - 延遲載入；1 個場景，無鍵盤綁定、無後製。
  - 離開視窗時停止 rAF。
  - 以下任一情況改用靜態 WebP：寬度 < 768px、無 WebGL2、`prefers-reduced-motion`。
- **線框**：線框色 `gold`；以 `thresholdAngle` 與 `uOpacity` 控制密度，模型輪廓清楚但不與文字區重疊。
- **文字面板**：一律用 `panel-90` 或實色 surface，不直接疊在 3D 上。
- **不使用的後製**：RGB 偏移與 glitch。
- **WebGL 色彩**：一律 import `src/theme.ts`。
- **架構圖、數據圖、工藝插圖**：一律用 2D（SVG + HTML），不用 WebGL，也不從 GLB 渲染。
- **簡報模式**：聲音預設關閉；換頁鍵只在 `/present/` 綁定。

## 9. 無障礙與語言

- 一般文字對比 ≥ 4.5:1，大字 ≥ 3:1（方法見 §2）。
- 互動元素皆可鍵盤操作，焦點樣式 2px `gold` outline。
- 圖表文字為 HTML 文字，不做成圖片。
- **Lighthouse Accessibility ≥ 95**：
  - 版本固定的 CLI；
  - mobile preset；
  - 3 次取中位數。
- **語言**：
  - 靜態 HTML 為中文。
  - 語言切換存 `localStorage`、跨路由保留，並同步更新 `<html lang>`（`zh-Hant` / `en`）。

## 10. 禁止事項

- **色彩**：
  - 不使用 `#FFE600`（螢光黃）、`#E07A5F`（珊瑚橘）、`#14100D`、glitch 紅 `#FF0000` / 綠 `#0AFF15`，以及 RGB 色偏 glitch 效果。
  - 不在 `src/` 中硬寫 hex 或 `rgb()` / `rgba()`。一律取自 `src/theme.ts`（lint 會擋）。
- **字型**：
  - 中文不使用 400、700 以外的字重。
  - 不再使用 Blender Pro、Nunito Sans、Fraunces、Spline Sans Mono。
- **版面與 3D**：
  - 文字不放在 3D canvas 或影像上方；不使用半透明遮罩代替實色底（`panel-90` 除外）。
  - 不在 `/present/` 以外設定 `body { overflow: hidden }`。
- **內容**：
  - 不把「遵循的標準」標成「認證」。
  - 數字不在 `src/content/stats.ts` 以外重複定義；六層定義不在 `src/content/architecture.ts` 以外重複。
- **效果**：不加陰影、漸層裝飾、霓虹光暈。
