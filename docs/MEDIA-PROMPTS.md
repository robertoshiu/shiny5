# MEDIA-PROMPTS — 顯藝科技 ShinyLogic 沉浸式官網媒體資產需求與生成提示詞

## 0. 文件用途

本站目前**沒有任何照片或影片資產**，視覺完全由 WebGL 線框 3D、程序化網格與地形紋理構成。這份文件是補齊二維媒體素材的**採購／生成清單**：列出七個 slide 頁與共用場域各自需要哪些照片、資訊圖與影片，並為每一項提供可直接複製貼上的英文生成提示詞（Midjourney v6.1 / FLUX 1.1 pro；影片 Runway Gen-4 / Kling 2.x / Veo 3）。

讀者不需要看過任何程式碼即可使用本文件。設計師、外包攝影師、AI 生成操作者、前端工程師皆為目標讀者。

**核心約束**：所有素材必須看起來像是同一台相機、同一次調色、同一座晶圓廠拍出來的。單一素材漂亮但風格不合，比沒有素材更傷。因此每一則圖片提示詞都必須在尾端附加 §1.1 的 STYLE BLOCK，每一則影片提示詞都必須附加 §1.3 的 MOTION BLOCK。

---

## 1. 品牌視覺一致性總則

### 1.0 視覺語言摘要

| 項目 | 值 |
|---|---|
| 底色 | 深海軍藍近黑 `#05070f` |
| 品牌強調色 | 品牌黃 `#ffe600`（唯一飽和色，用量克制） |
| 線條／文字白 | `#ffffff`；灰階 `#cfcfcf` / `#8e8e8e` / `#6b6b6b` |
| 灰階結構色 | `#2e2e2e` / `#242424` / `#1f1f1f`（地形與網格底） |
| Glitch 色差 | 綠 `#0aff15`、紅 `#ff0000`（僅限轉場與 loader，不入照片） |
| 掃描藍／紅 | `#519bff` / `#ff2900`（資訊圖次要標記用） |
| 標題字 | Blender Pro Thin (100)，大字距 uppercase |
| 正文字 | Nunito Sans Light (300) / ExtraLight (200) |
| 氣質關鍵詞 | 精密、冷冽、工程感、潔淨室科幻、克制、非炫技 |

**照片素材的角色**：作為 WebGL 場景之下／之後的「真實層」。照片永遠是暗底、低飽和、單一黃色光源提示，讓白色線框 HUD 疊在上面仍然清晰可讀。任何會與 `#ffe600` 打架的暖橘、青橙電影調（teal & orange）一律不採用。

---

### 1.1 STYLE BLOCK（圖片用，必附加於每則圖片提示詞尾端）

複製以下整段接在主體描述之後（含前導逗號）：

```
, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k, --style raw --v 6.1
```

FLUX 使用者：移除 `--style raw --v 6.1`，其餘照抄；FLUX 對自然語言長句反應更好，可將 `--ar` 改為在介面設定長寬比。

**三處必須逐素材調整的參數**：
1. `--ar`：見各素材規格欄。
2. `negative space reserved in upper third`：若該素材是右側欄配圖，改為 `reserved on the left third`。
3. 黃色光源的強度描述：hero 級素材可用 `single restrained brand-yellow accent light`，細節特寫可加強為 `dominant sodium-yellow lithography bay illumination #ffe600`。

---

### 1.2 GRAPHIC BLOCK（資訊圖／圖表用）

> **重要作業原則**：資訊圖中的**所有文字與數字一律以 SVG／Figma 手工排版疊加**，不要交給生成模型。AI 生成模型產出的文字必然是亂碼，把 `MAPE 0.035%` 畫成 `MAPF 0.O35%` 會直接摧毀技術可信度。生成模型在此的角色是產出**底層視覺版（plate）**：網格、發光線條、腔體剖面輪廓、熱圖色帶、粒子場。文字層由前端或設計師疊上。

底層版生成時附加：

```
, technical schematic aesthetic, pure #05070f background, thin 1px white line-art wireframe, additive glow on line intersections, faint 40px grid and contour topography underlay in #1f1f1f, brand-yellow #ffe600 used only for the active/highlighted path, isometric or orthographic projection, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate, --style raw --v 6.1
```

自製向量圖時遵守：線寬 1px（retina 2px）、發光用 `mix-blend-mode: screen` 或加法混合、黃色只標「當前／關鍵路徑」、灰階負責其餘一切、字級遵循 Blender Pro Thin 標題 + Nunito Sans Light 註解。

---

### 1.3 MOTION BLOCK（影片用，必附加於每則影片提示詞尾端）

```
, cinematic slow deliberate camera movement, no handheld shake, locked tripod or precision motorized slider only, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, no people walking into frame abruptly, calm engineered atmosphere, seamless loopable, photorealistic
```

**全站影片規則**：
- 一律**無聲**交付（站上音訊由 Howler 音軌統一管理，影片自帶聲音會與 `music-main` 打架）。
- **循環型**影片一律可無縫循環（首尾幀相同或使用 crossfade 1s），以 `<video muted playsinline loop>` 播放，並提供同名 `-poster.webp` **首幀**。
- **一次性論證型**影片（§5.2 影片變體、§4.4、§8.4）為例外：播放一次後定格於末幀，去掉 `loop`、加上 `onended` 保持末幀，`-poster.webp` 取**末幀**而非首幀 —— 因為使用者最常看到的靜止畫面是結尾而非開頭。這類影片的提示詞尾端把 `seamless loopable` 換成 `ends on a still held frame`。
- 主要交付 `.mp4`（H.264 High、yuv420p、CRF 20），附 `.webm`（VP9 CRF 32）作為體積優化備援。
- 單支檔案上限：hero 級 6MB，b-roll 級 3MB。超過就降解析度而非降位元率。

---

### 1.4 共通負面提示詞

**Midjourney**（附加於 `--no` 之後，逗號分隔）：

```
--no text, lettering, watermark, signature, logo, brand marks, signage, subtitles, UI overlays, captions, distorted hands, extra fingers, malformed limbs, bare hands touching wafers, exposed hair, exposed skin in cleanroom, missing face mask, plastic CGI sheen, video game render, orange and teal grade, warm tungsten cast, oversaturated colors, HDR halo, lens dirt, dust motes in cleanroom air, stock photo smiling, corporate handshake, cluttered background, motion blur on static subject, duplicate machinery, warped geometry, fisheye distortion
```

**Stable Diffusion / FLUX negative prompt 欄位**（同義改寫，去掉 `--no` 前綴）：

```
text, letters, watermark, signature, logo, signage, subtitles, UI overlay, deformed hands, extra fingers, bare skin in cleanroom, uncovered hair, no face mask, wrong PPE, plastic CGI look, videogame render, orange teal color grade, warm tungsten cast, oversaturated, HDR halo, lens flare artifacts, dust and debris, stock photo smile, corporate handshake, clutter, warped geometry, fisheye, low resolution, jpeg artifacts
```

---

### 1.5 命名規則與檔案規格

**路徑**：`public/assets/media/<page>-<slot>.<ext>`

- `<page>`：`home` / `about` / `solutions` / `technology` / `methodology` / `careers` / `contact` / `shared`
- `<slot>`：短破折號小寫描述，例如 `hero-cleanroom`、`matrix-8x8`、`thermal-ab`
- 衍生檔一律以後綴標示：`-poster.webp`（影片首幀）、`-2x.webp`（高倍圖）、`-portrait.webp`（直式裁切）

**格式與壓縮**：

| 用途 | 格式 | 規格 | 體積上限 |
|---|---|---|---|
| 全幅背景照片 | WebP q80（AVIF q50 備援） | 3840×2160 或 3840×1608 | 450 KB |
| 區塊配圖 | WebP q82 | 2400 長邊 | 280 KB |
| 資訊圖 | **SVG 優先**；點陣退而求其次用 PNG-24 | 向量無上限 | 120 KB（SVG） |
| 熱圖／色階圖 | PNG-24（不可用 WebP 有損，會破壞色階） | 2048 長邊 | 400 KB |
| og-image | PNG-24 | 1200×630 固定 | 300 KB |
| 影片 | MP4 H.264 + WebM VP9 | 見各條目 | 6 MB / 3 MB |

**載入策略**：除了 `home-hero-*` 與 loader 素材以外，全部 `loading="lazy"`；影片一律 `preload="none"` 並以 IntersectionObserver 觸發播放，避免與 WebGL 主場景搶頻寬。

---

### 1.6 半導體專業正確性檢查清單

任何一項出錯，整組素材對半導體業界讀者即刻失去可信度。生成後**逐項目視檢查**：

| # | 必須 | 絕不可 |
|---|---|---|
| 1 | 人員穿完整 cleanroom bunny suit（連身無塵服 + 頭罩 + 面罩 + 護目鏡 + 雙層手套 + 鞋套） | 露出頭髮、耳朵、手腕皮膚、裸手 |
| 2 | 晶圓一律封裝在 **FOUP**（front-opening unified pod）內搬運，或由機械手臂在腔體內取放 | 人手直接拿裸晶圓、晶圓疊放在桌上 |
| 3 | 光刻區為 **yellow lithography bay**（黃光區），照明為單一鈉黃色，用以濾除光阻感光波段 | 在黃光區出現白光或藍光泛光 |
| 4 | 晶圓尺寸為 **300mm**（12 吋），鏡面反射帶彩虹繞射色 | 出現 200mm/8 吋比例或啞光無反射晶圓 |
| 5 | 機台為封閉金屬機殼，僅維修門與 load port 可見；EUV/DUV 掃描機**永遠密閉** | 掃描機開蓋露出內部光路、真空腔開蓋見光 |
| 6 | 天花板為 **ULPA/HEPA fan filter unit** 陣列；地板為 raised perforated floor（打孔架高地板） | 一般辦公天花板、實心地板、可見灰塵懸浮粒子 |
| 7 | 晶圓匣由 **AMHS/OHT**（天車）在天花板軌道搬送 | 人推推車運送晶圓 |
| 8 | 機台為多腔體 **cluster tool** 配 **EFEM**（前端設備模組）與 load port | 單一無腔體的箱型設備冒充製程機台 |
| 9 | 機房為 **liquid-cooled rack + CDU + 冷卻分歧管**，密封熱通道 | 開放式風冷機櫃冒充 AI Fabric |
| 10 | 潔淨室空氣**絕對乾淨**，不可有可見粉塵、霧氣、煙霧光束 | 用「丁達爾光束」營造氣氛（那代表汙染） |

**用語對照表**（提示詞中請使用左欄英文，模型對這些詞有正確的視覺先驗）：

`cleanroom bunny suit` · `FOUP wafer carrier` · `yellow lithography bay` · `300mm silicon wafer` · `load port` · `EFEM front-end module` · `cluster tool with multiple process chambers` · `AMHS overhead hoist transport rail` · `ULPA fan filter unit ceiling` · `raised perforated cleanroom floor` · `vacuum chamber flange with CF fittings` · `turbomolecular pump` · `quartz furnace tube` · `wafer boat` · `CDU coolant distribution unit` · `liquid-cooled server rack` · `fab sub-fab level`

---

### 1.7 版權與品牌注意事項

- **不生成帶有真實品牌 logo 的機台或機櫃**。ASML、NVIDIA、Applied Materials、TEL 的產品外觀具識別性，生成「像是 NVIDIA GB300 NVL72 但不是」的機櫃並掛上 NVIDIA 標誌，是商標與商業表述風險。提示詞中一律以**功能描述**取代品牌名（`liquid-cooled AI compute rack` 而非 `NVIDIA GB300 NVL72`），並在網頁上以文字標註實際採用的硬體型號。
- 若確實需要真實 NVIDIA GB300 NVL72 或 EUV 掃描機的產品照，走**官方 press kit 授權**（NVIDIA Newsroom media assets、ASML media library），不要生成後宣稱為實拍。
- 所有 AI 生成的「實拍感」照片，建議在 `<figure>` 的 `data-*` 或圖說中標註為 concept visualization，避免被誤讀為既有客戶案場實拍。
- 人物素材不使用可辨識真人樣貌；提示詞中人員一律全副無塵服，臉部由面罩與護目鏡遮蔽 —— 這既符合場景真實性，也天然規避肖像權問題。

---

## 2. 01 — HOME「Forge」

**頁面主題**：8 大工藝機台訊號 → AI 決策閉環 → 異地備援。3D 主體為黃色線框 cluster tool。內容區塊：`// 02 · BY THE NUMBERS`、`// FIG.03 · SYSTEM ARCHITECTURE`、`// 04 · CAPABILITIES`。

---

### 2.1 `home-hero-cleanroom.webp` — 黃光區 cluster tool 走道廣角

- **類型**：photo
- **用途與位置**：hero 區塊 WebGL canvas **之下**的底層背景板。以 `opacity: 0.28` + `mix-blend-mode: screen` 疊在 `#05070f` 之上，讓黃色線框 cluster tool 浮在一條真實的潔淨室走道之中。同時作為 loader 淡出後的第一幀真實影像。
- **規格**：`--ar 21:9`，3840×1646，WebP q80，≤ 450 KB。上三分之一必須留空給 `.main-title` 與 `.pagination`。
- **圖片提示詞**：

```
Ultra-wide photograph looking straight down a semiconductor fab cleanroom service aisle, a row of 300mm cluster tools with multiple process chambers and EFEM front-end modules receding into deep perspective on both sides, closed brushed-metal tool enclosures with load ports and small status indicators, ULPA fan filter unit ceiling grid above, raised perforated cleanroom floor below reflecting the sodium-yellow lithography bay illumination, AMHS overhead hoist transport rail running along the ceiling, absolutely clean air with zero visible dust or haze, no people in frame, symmetrical one-point perspective, 24mm wide angle at eye level, f/8 deep focus front to back, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, dominant sodium-yellow lithography bay illumination #ffe600, cool neutral white fill 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 21:9 --style raw --v 6.1 --no text, lettering, watermark, signature, logo, brand marks, signage, distorted hands, bare hands touching wafers, exposed skin in cleanroom, plastic CGI sheen, video game render, orange and teal grade, warm tungsten cast, oversaturated colors, HDR halo, dust motes in cleanroom air, visible light beams, clutter, warped geometry, fisheye distortion
```

- **繁中說明**：黃光區潔淨室走道的對稱一點透視廣角，兩側是 300mm 集束機台，天花 ULPA 濾網陣列、地板打孔架高板反射鈉黃光，空氣絕對乾淨無粉塵無光束，畫面無人、上三分之一留白給站上 HUD 文字。

---

### 2.2 `home-signal-flow.svg` — L1→L6 AI 決策閉環資訊圖

- **類型**：graphic-infographic（向量手工製作為主，生成僅供底版參考）
- **用途與位置**：`// FIG.03 · SYSTEM ARCHITECTURE` 區塊主圖。呈現六層堆疊由下而上的訊號流：L1 設備訊號 → L2 資料採集 → L3 製造執行（FAB300）→ L4 企業整合 → L5 AI 決策 → L6 異地備援，並以一條回流箭頭從 L5 折返 L1 標示「決策閉環」。
- **規格**：`--ar 16:9`，SVG 向量（1920×1080 viewBox），≤ 120 KB。深色底透明背景，可直接疊在頁面上。
- **製作規範**：六層為六條水平長條，層高等分；每層左端為 Blender Pro Thin 的 `L1`–`L6` 編號，右端為 Nunito Sans Light 中文層名。訊號流以 1px 白線串接，行進中的封包以 `#ffe600` 小方塊沿路徑做 CSS/SMIL 動畫。閉環回流箭頭獨立以黃色描邊 + 加法混合發光。8 大工藝機台在 L1 層以八個小型線框圖示（光刻／蝕刻／薄膜／擴散／離子注入／CMP／濕洗／量測）並排。
- **底版生成提示詞**（僅產出無文字的視覺版，文字後製疊加）：

```
Abstract technical schematic plate showing six stacked horizontal layers connected by thin ascending signal paths, eight small wireframe machine icons arranged in a row along the bottom layer, one glowing return path arcing from the fifth layer back down to the first forming a closed loop, technical schematic aesthetic, pure #05070f background, thin 1px white line-art wireframe, additive glow on line intersections, faint 40px grid and contour topography underlay in #1f1f1f, brand-yellow #ffe600 used only for the closed-loop return path and travelling data packets, orthographic projection, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, clutter, gradient mesh, 3d bevel, drop shadow
```

- **繁中說明**：六層水平堆疊、底層排列八個工藝機台線框圖示、一條黃色發光回流弧線從第五層折返第一層構成決策閉環的深色技術示意底版；所有文字與編號一律後製以 SVG 疊加，不交由模型生成。

---

### 2.3 `home-tool-signal-overlay.png` — 機台訊號流疊加層

- **類型**：graphic（半透明疊加層）
- **用途與位置**：疊在 2.1 hero 照片之上、WebGL canvas 之下的中間層。滑鼠 parallax 時以較大位移量移動，製造真實照片 / 訊號層 / 3D 線框三層視差。
- **規格**：`--ar 21:9`，3840×1646，PNG-24 帶 alpha，≤ 400 KB。
- **圖片提示詞**：

```
Transparent overlay plate of thin luminous data-flow lines rising from the base of the frame and branching upward into a sparse network of nodes, isolated on pure black, each node a small hollow square with a 1px white stroke, connecting lines 1px white with additive glow, a few paths highlighted in brand-yellow #ffe600, faint hexagonal packet markers travelling along the paths, extremely sparse composition with large empty regions, no background elements, no grid, technical HUD data visualization, flat vector feel with subtle bloom, dark interface plate --ar 21:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, background, gradient fill, glow bloom excess, clutter, 3d render
```

- **繁中說明**：純黑底上的稀疏發光資料流線與節點網絡，僅少數路徑為品牌黃，用作照片與 3D 線框之間的視差中間層；輸出時去背存成帶 alpha 的 PNG。

---

### 2.4 `home-opening.mp4` — 開場氛圍影片（loader → hero）

- **類型**：video
- **用途與位置**：loader 進度完成後、WebGL 場景 reveal 之前的 2 秒銜接；亦可作為 hero 區的背景循環播放（`opacity: 0.22`）。
- **規格**：16:9，1920×1080，24fps，**6 秒**（含首尾 0.5s 可 crossfade 循環區），H.264 CRF 20，≤ 6 MB；附 `home-opening-poster.webp`。
- **影片提示詞**：

```
Slow forward dolly push down the centre of a semiconductor fab cleanroom aisle lined with 300mm cluster tools, the camera advances at a constant deliberate pace for six seconds, sodium-yellow lithography bay light gradually strengthening as we move deeper, ULPA fan filter ceiling grid streaming overhead, an AMHS overhead hoist transport carrier glides silently along the ceiling rail from right to left in the background mid-shot, small tool status indicators pulse faintly, no people in frame, air perfectly clean with no haze or visible light beams, cinematic slow deliberate camera movement, no handheld shake, locked motorized slider dolly only, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, calm engineered atmosphere, seamless loopable, photorealistic
```

- **繁中說明**：以等速電動滑軌沿潔淨室走道向前推進六秒，鈉黃光隨深入而增強，背景中一台天車由右向左靜靜滑過，畫面無人、空氣絕對乾淨、首尾可無縫循環。

---

## 3. 02 — ABOUT「Define」

**頁面主題**：IT/OT+AI 全棧交付商定位、SLA 責任歸屬。3D 主體為黃色線框光刻機。內容區塊：`// 01 · MISSION & POSITIONING`、`// 02 · WHAT WE DELIVER`、`// 03 · GOVERNANCE & ACCOUNTABILITY`、`// 06 · KEY FIGURES`。

---

### 3.1 `about-litho-scanner.webp` — 黃光區光刻機全機

- **類型**：photo
- **用途與位置**：`// 01 · MISSION & POSITIONING` 區塊右側全高配圖，或作為該頁 detail 面板展開時的頂部橫幅。
- **規格**：`--ar 4:5`（右欄直式）+ `--ar 16:9` 橫式裁切各一，2400 長邊，WebP q82，≤ 280 KB。
- **注意**：機台必須**完全密閉**，只見外殼、維修門、load port 與晶圓匣接口。開蓋露出光路 = 技術性錯誤。
- **圖片提示詞**：

```
Photograph of a large fully enclosed deep-ultraviolet lithography scanner standing in a yellow lithography bay of a semiconductor fab, the machine is a monolithic white and grey sealed enclosure roughly four metres tall with service access panels, load ports on the near side, a FOUP wafer carrier docked at one port, thick bundled utility conduits entering from the raised perforated cleanroom floor, an operator in a full cleanroom bunny suit with hood face mask goggles and double gloves standing small at the left edge for scale with back to camera, ULPA fan filter unit ceiling above, three-quarter view from slightly low angle to emphasise mass, 35mm lens f/5.6, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, dominant sodium-yellow lithography bay illumination #ffe600, cool neutral white fill 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved on the left third for overlay typography, photorealistic, 8k --ar 4:5 --style raw --v 6.1 --no text, lettering, watermark, signature, logo, brand marks, signage, open machine housing, exposed optics, visible light path, exposed skin in cleanroom, uncovered hair, missing face mask, bare hands touching wafers, plastic CGI sheen, video game render, orange and teal grade, oversaturated colors, dust motes in cleanroom air, clutter, warped geometry
```

- **繁中說明**：黃光區內一台完全密閉的 DUV 光刻掃描機三四分之一低角度全景，近側 load port 停靠 FOUP，左緣一名全副無塵服工程師背對鏡頭提供比例尺；機殼絕不開蓋、不見內部光路。

---

### 3.2 `about-gate-timeline.svg` — 8 道 Gate 里程碑時間軸

- **類型**：graphic-infographic
- **用途與位置**：`// 03 · GOVERNANCE & ACCOUNTABILITY` 區塊主圖。以八個節點的水平時間軸呈現從建廠到量產的八道交付 Gate，每個 Gate 標註責任歸屬（顯藝 / 客戶 / 共擔）與 SLA 掛鉤點。
- **規格**：`--ar 16:9`（桌機）+ `--ar 3:4` 直式重排（行動版），SVG，≤ 120 KB。
- **製作規範**：水平主軸為 1px 白線橫貫；八個 Gate 為菱形節點，已完成節點填 `#ffe600`、未達成為空心白描邊。每節點下方垂直引出一條細線接到 Blender Pro Thin 的 `G1`–`G8` 與 Nunito Sans Light 中文說明。責任歸屬以三段式色塊帶（黃＝顯藝承擔、白＝共擔、`#6b6b6b`＝客戶）貼在主軸下方。行動版將水平軸旋轉為垂直軸，節點左對齊。
- **底版生成提示詞**：

```
Abstract horizontal timeline plate, a single thin 1px white line spanning the full frame with eight evenly spaced diamond nodes along it, three of the diamonds filled solid brand-yellow #ffe600 with additive glow, five hollow with white 1px stroke, a thin segmented band running parallel below the axis divided into alternating tonal blocks, short vertical tick lines dropping from each node, technical schematic aesthetic, pure #05070f background, faint 40px grid underlay in #1f1f1f, orthographic projection, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：一條貫穿畫面的細白主軸上等距排列八個菱形節點（前三個實心品牌黃、後五個空心），軸下方一條分段色塊帶標示責任歸屬；文字與 Gate 編號一律後製疊加。

---

### 3.3 `about-fab-interior-wide.webp` — 廠房量產線縱深

- **類型**：photo
- **用途與位置**：`// 06 · KEY FIGURES` 區塊背景（以 `opacity: 0.18` 壓暗），數字統計疊在上方。
- **規格**：`--ar 16:9`，3840×2160，WebP q80，≤ 450 KB。
- **圖片提示詞**：

```
Elevated wide photograph across a working semiconductor fab bay from a mezzanine walkway, dozens of process tools arranged in parallel rows extending into deep haze-free perspective, AMHS overhead hoist transport rails crossing the ceiling in a lattice, several FOUP carriers suspended mid-transit, ULPA fan filter unit ceiling stretching to the far wall, raised perforated floor, two operators in full cleanroom bunny suits far away in the mid-ground providing human scale, cool white cleanroom illumination with one distant yellow lithography bay glowing at the far end of the aisle, 28mm lens f/8 deep focus, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 16:9 --style raw --v 6.1 --no text, lettering, watermark, logo, signage, exposed skin in cleanroom, uncovered hair, bare hands touching wafers, plastic CGI sheen, video game render, orange and teal grade, oversaturated colors, HDR halo, dust motes in cleanroom air, visible light beams, clutter, warped geometry, fisheye distortion
```

- **繁中說明**：從夾層走道俯瞰整個晶圓廠 bay，數十台機台平行排列延伸至遠景，天花天車軌道網格上懸掛多個 FOUP，走道盡頭一區黃光提供唯一的品牌色錨點。

---

## 4. 03 — SOLUTIONS「Resolve」

**頁面主題**：六大解決方案 + 六層架構 + **8 大工藝設備 × 前沿 AI 對標矩陣**（新增主軸）。3D 主體為黃色線框薄膜 CVD。內容區塊：`// SOL.02 · SOLUTION FRAMEWORK`、`// SOL.03 · SOLUTION BLOCKS`、`// SOL.04 · OUTCOMES & SLA`。

---

### 4.1 `solutions-ai-matrix.svg` — 8 大設備 × AI 對標矩陣（**本頁主圖**）

- **類型**：graphic-infographic
- **用途與位置**：`// SOL.02 · SOLUTION FRAMEWORK` 之後新增的全寬區塊主圖，是整站技術說服力最重的一張圖。八列（工藝設備）× 四欄（AI 方法 / 模型架構 / 量化指標 / 交付層級 L1–L6）。
- **規格**：`--ar 16:9`（桌機 1920×1080 viewBox）；行動版改為八張堆疊卡片而非壓縮矩陣。SVG，≤ 160 KB（含八個機台線框圖示）。
- **矩陣內容**（文字層資料，供設計師直接填入）：

| # | 工藝設備 | AI 方法 | 關鍵指標 |
|---|---|---|---|
| 01 | 光刻機 Lithography | LithoDreamer 生成式計算光刻 + GAT 佈局熱點偵測 | GAT 佈局熱點 · 記憶體 **−5–12×** |
| 02 | 蝕刻機 Etch | FDC RNN + 聯邦學習 + Omniverse 數字孿生 | 良率根因命中 **92%**、逃逸 **−15%** |
| 03 | 薄膜沉積 Thin-Film | 貝氏 PINN 電遷移物理仿真 | 溫度 **MAE 0.35%** |
| 04 | 擴散熱處理 Diffusion | DeepONet + KAN 溫場代理模型 | **MAPE 0.035%**、訓練成本 **−62×** |
| 05 | 離子注入 Implant | XGBoost 良率預測 + 共形預測區間 | 共形分位數 **90%** 覆蓋保證 |
| 06 | CMP 化學機械研磨 | 3D 時空 Transformer（同源架構遷移）+ 耗材數字孿生 | 同源基準 **>2D/3D CNN**（架構遷移） |
| 07 | 濕法清洗 Wet Clean | G2LGAN 晶圓圖（wafer-map）缺陷分類 | 準確率 **98.39%** |
| 08 | 量測檢測 Metrology | ViT 少樣本 SEM + e-Beam 加速 + GPU 適應性測試 | e-Beam 檢測 **3×**、測試時間 **−25%** |

- **製作規範**：矩陣為八列水平長條，各列左端一個 28px 的機台線框圖示（與 §2.2 底層圖示共用同一組資產）。量化數字用 Blender Pro Thin 大字級、`#ffe600` 上色 —— 這些數字是整頁的視覺焦點，不可被灰階說明文字淹沒。四欄以極細 `#242424` 分隔線區隔而非框線。hover 該列時整列以加法混合微微發光。交付層級欄以六格小方塊表示 L1–L6，該方案涵蓋的層級填黃。
- **底版生成提示詞**：

```
Abstract matrix plate of eight horizontal rows and four columns rendered as an ultra-minimal technical grid, each row anchored on the left by a small hollow wireframe machine glyph, ultra-thin 1px column separators in dark grey, one row highlighted with a faint additive glow sweep, a compact array of six small squares at the right end of each row with some squares filled brand-yellow #ffe600, technical schematic aesthetic, pure #05070f background, thin 1px white line-art wireframe, additive glow on line intersections, faint 40px grid underlay in #1f1f1f, orthographic projection, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, table borders, heavy grid lines, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：八列四欄的極簡技術矩陣底版，每列左端一個機台線框圖示、右端六格 L1–L6 覆蓋指示方塊，欄位僅以極細深灰線分隔；量化數字（5–12×、MAPE 0.035%、98.39% wafer-map 缺陷分類、3×）一律以 Blender Pro Thin 品牌黃大字後製疊加，是全圖視覺焦點。

---

### 4.2 `solutions-cvd-chamber.webp` — CVD 腔體剖面

（2026-12-13 已自網站移除：改版後未使用。）

- **類型**：photo（產品／技術攝影級）
- **用途與位置**：`// SOL.03 · SOLUTION BLOCKS` 的「AI 算力與儲存」或「製造執行 MES」卡片組上方橫幅。
- **規格**：`--ar 16:9`，2400×1350，WebP q82，≤ 280 KB。
- **圖片提示詞**：

```
Technical product photograph of a thin-film chemical vapour deposition process chamber shown as a precision engineering cutaway, polished stainless steel vacuum vessel with CF flanges and viewport windows, a 300mm silicon wafer resting on a heated pedestal inside the chamber, a showerhead gas distribution plate above the wafer, turbomolecular pump and mass flow controller manifolds attached to the exterior, the wafer surface throwing a faint rainbow diffraction sheen, chamber interior lit by a restrained yellow glow, isolated on a seamless dark backdrop, three-quarter view at wafer level, 100mm macro lens f/11 focus stacked for edge to edge sharpness, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved on the left third for overlay typography, photorealistic, 8k --ar 16:9 --style raw --v 6.1 --no text, lettering, watermark, logo, brand marks, plastic CGI sheen, video game render, orange and teal grade, warm tungsten cast, oversaturated colors, HDR halo, dust, fingerprints, scratches, clutter, warped geometry
```

- **繁中說明**：薄膜 CVD 製程腔體的精密工程剖視棚拍，不鏽鋼真空腔配 CF 法蘭與觀察窗，內部 300mm 晶圓置於加熱基座、上方為噴淋氣體分佈盤，外掛渦輪分子泵與質流控制歧管，腔內以克制的黃光打亮。

---

### 4.3 `solutions-uniformity-ab.png` — 膜厚均勻性 before / after 熱圖

- **類型**：graphic（科學視覺化）
- **用途與位置**：緊接 4.2 之下，以左右並排（或滑桿對比）呈現導入 AI 製程控制前後的 300mm 晶圓膜厚分佈。
- **規格**：`--ar 2:1`（兩張 1024×1024 晶圓圖並排），2048×1024，**PNG-24**（不可用有損壓縮，會破壞色階），≤ 400 KB。
- **製作規範**：**這張圖建議用 matplotlib / plotly 以真實或合成資料實際繪製，而非生成**，因為熱圖的色階連續性與同心徑向紋理是可信度來源。色階採用單色黃階（`#05070f` → `#3a3400` → `#ffe600`）而非彩虹色階（rainbow colormap 在科學視覺化上不專業且不利色盲讀者）。兩張圖共用同一色階與同一 colorbar。左圖標註 `BEFORE / σ = 2.4%`，右圖 `AFTER / σ = 0.6%`，標註以 Blender Pro Thin 疊加。晶圓外緣加 1px 白色圓形描邊與 notch 缺口。
- **底版生成提示詞**（若不自行繪製）：

```
Two circular scientific heatmap discs side by side on a pure #05070f background, each disc showing a continuous radial thickness distribution field, the left disc with irregular blotchy non-uniform zones, the right disc with a smooth near-perfect concentric uniform field, single-hue colour ramp from near-black through dark olive to brand-yellow #ffe600, each disc outlined with a 1px white circle and a small flat notch at the bottom edge, a slim vertical colour bar at the far right, technical scientific visualization, no labels no text no numbers, generous margins, flat vector feel, dark HUD interface plate --ar 2:1 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, rainbow colormap, jet colormap, blue, green, red, purple, 3d render, drop shadow, gradient background, clutter
```

- **繁中說明**：兩個並排的圓形晶圓熱圖，左為導入前的不規則斑塊分佈、右為導入後的平滑同心均勻場，採單色黃階（禁用彩虹色階）並附直立色階條；建議以 matplotlib 用真實資料繪製而非生成。

---

### 4.4 `solutions-matrix-reveal.mp4` — 對標矩陣揭示動畫

- **類型**：video
- **用途與位置**：`solutions` 頁 detail 面板展開時，在 4.1 靜態 SVG 位置先播放一次的揭示動畫（播畢淡出，交還給可互動的 SVG）。亦可作為社群短片素材。
- **規格**：16:9，1920×1080，30fps，**8 秒**，H.264 CRF 20，≤ 5 MB；附 poster。
- **製作建議**：這支影片**最佳做法是用 After Effects / Lottie 或前端 SMIL 動畫做**，因為要精準逐行揭示八列文字。若走生成路線，僅生成無文字底版動態，文字層後期合成。
- **影片提示詞**：

```
Locked-off static camera on a dark technical interface plate, eight horizontal rows draw themselves in one after another from left to right as thin luminous white lines, each row taking roughly 0.6 seconds, a small hollow wireframe machine glyph fades in at the left end of each row as it completes, after all eight rows are drawn a soft brand-yellow #ffe600 scan sweep passes vertically down the whole matrix from top to bottom and small square indicators ignite yellow in sequence, eight second duration, cinematic slow deliberate camera movement, no camera movement at all, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, calm engineered atmosphere, ends on a still held frame, photorealistic --no text, letters, numbers, watermark, logo, camera shake, zoom, 3d perspective, clutter
```

- **繁中說明**：固定機位下八列細白線由左至右逐行繪出（每列約 0.6 秒），每列完成時左端浮現機台線框圖示，八列繪畢後一道品牌黃掃描光由上而下掃過並依序點亮指示方塊；文字層一律後期合成。

---

## 5. 04 — TECHNOLOGY「Compute」

**頁面主題**：Blackwell Ultra 算力底座、FAB300 七模組、網絡 Fabric、合規、**物理仿真／測試 AI 引擎**（新增）。3D 主體為黃色線框擴散爐。內容區塊：`// 00 · BY THE NUMBERS`、`// 01 · AI COMPUTE`、`// 02 · NETWORK FABRIC`、`// 03 · MES · FAB300`、`// 07 · COMPLIANCE`。

---

### 5.1 `technology-ai-fabric-hall.webp` — 液冷 AI 機櫃機房尺度照

- **類型**：photo
- **用途與位置**：`// 01 · AI COMPUTE` 區塊全寬橫幅。是全站唯一展現「算力體量」的素材，必須有壓迫感的縱深。
- **規格**：`--ar 21:9`，3840×1646，WebP q80，≤ 450 KB。
- **注意**：不掛任何品牌 logo（見 §1.7）。必須是**液冷**而非風冷：可見冷卻分歧管、快接頭、CDU 機櫃、密封熱通道。
- **圖片提示詞**：

```
Ultra-wide photograph down the cold aisle of a liquid-cooled AI supercomputing hall, two facing rows of tall black compute racks receding into deep perspective, each rack densely packed with horizontal compute trays, transparent coolant manifolds and quick-disconnect fittings running vertically down the rack faces, coolant distribution units at the row ends, a fully sealed containment aisle with a glass ceiling panel above, thick bundled optical fibre trunks in overhead cable trays, thousands of tiny status LEDs reading as a fine constellation, one continuous brand-yellow #ffe600 light strip running along the top of each rack row as the only saturated colour, polished dark floor holding a soft specular reflection of the racks, no people, symmetrical one-point perspective, 24mm wide angle at chest height, f/8 deep focus, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 21:9 --style raw --v 6.1 --no text, lettering, watermark, signature, logo, brand marks, signage, air-cooled fans, open rack doors, messy cabling, dust, plastic CGI sheen, video game render, orange and teal grade, warm tungsten cast, oversaturated colors, blue LED wash, HDR halo, visible light beams, clutter, warped geometry, fisheye distortion
```

- **繁中說明**：液冷 AI 超算機房冷通道的對稱一點透視廣角，兩排高機櫃向縱深退去，可見冷卻液分歧管與快接頭、列端 CDU、密封熱通道與頂部光纖橋架；唯一飽和色是每排機櫃頂部的品牌黃燈帶。嚴禁風扇、開門機櫃、藍色 LED 泛光與任何品牌標誌。

---

### 5.2 `technology-thermal-ab.png` — 爐管溫場：嚴格模擬 vs AI 代理

- **類型**：graphic（科學視覺化，**本頁技術說服力核心**）
- **用途與位置**：`// 00 · BY THE NUMBERS` 之後新增的「物理仿真／測試 AI 引擎」區塊主圖。左右並排：左為 rigorous CFD/FEM 嚴格模擬結果，右為 DeepONet + KAN 代理模型輸出，角標 `MAPE 0.035%` 與 `TRAINING COST −62×`。
- **規格**：`--ar 2:1`，2400×1200，**PNG-24**，≤ 400 KB。
- **製作規範**：**強烈建議實際繪製而非生成**。兩張圖為擴散爐石英爐管的縱剖溫場（垂直爐管、內含 wafer boat 晶舟、上下多段加熱區），以等溫線 + 填色呈現。等溫線用 1px 白線，填色用單色黃階。兩圖必須**看起來幾乎完全相同** —— 這正是 MAPE 0.035% 的意思，若兩圖明顯不同反而自我否定。第三個小欄位放殘差圖（差異放大 1000× 後才勉強可見的雜訊場），這是最有說服力的一格。角標數字以 Blender Pro Thin + `#ffe600` 疊加，並標明左圖量級（如 `RIGOROUS SOLVE: HOURS`）與右圖量級（`AI SURROGATE: SECONDS`）——小時級 rigorous 解算 → 秒級代理 what-if，不標示精確耗時。
- **底版生成提示詞**（若不自行繪製）：

```
Two identical-looking vertical cross-section thermal field plots side by side on a pure #05070f background, each showing an elongated vertical tube cavity containing a stack of evenly spaced horizontal discs, smooth concentric isotherm contour lines drawn as 1px white curves, the field filled with a single-hue ramp from near-black through dark olive to brand-yellow #ffe600 concentrated in the central heated zone, a slim third narrow panel at the far right showing an almost entirely flat near-black residual field with only the faintest noise, a slim vertical colour bar, technical scientific visualization, no labels no text no numbers, generous margins, flat vector feel, dark HUD interface plate --ar 2:1 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, rainbow colormap, jet colormap, blue, green, red, purple, 3d render, drop shadow, gradient background, clutter
```

- **繁中說明**：兩張**外觀幾乎完全一致**的擴散爐石英爐管縱剖溫場圖並排（爐管內為等距排列的晶舟晶圓、白色 1px 等溫線 + 單色黃階填色），右側附一格近乎全黑的殘差場；兩圖看起來一樣正是 MAPE 0.035% 的視覺論證，殘差格與量級角標（小時級 rigorous 解算 vs 秒級代理 what-if）為最具說服力的元素。

#### 影片變體 — `technology-thermal-ab.mp4`

- **類型**：video（同 slot 的動態版，與 5.2 靜態圖共用同一份場資料）
- **用途與位置**：取代 5.2 靜態圖的位置作為首次進入該區塊時播放一次的動態論證（播畢定格於末幀，交還靜態 PNG 供細看）。靜態版仍必須交付，作為 poster 與不支援自動播放時的 fallback。
- **規格**：`--ar 2:1`，2400×1200，30fps，**7 秒**，H.264 CRF 18（色階敏感，位元率不可壓過頭），≤ 5 MB；一次性播放不循環，`technology-thermal-ab-poster.webp` 直接取 5.2 靜態圖（該靜態圖本就等同本片末幀狀態）。
- **時間軸**：0–2.5s 嚴格解算（可見網格逐格收斂）→ 2.5–4s wipe 轉場至 AI 代理即時預測 → 4–5.5s 角標由 `RIGOROUS SOLVE: HOURS` 翻轉為 `AI SURROGATE: SECONDS` → 5.5–7s 殘差場自畫面底部升起、近乎全黑收尾。
- **製作建議**：與 5.2 相同，**建議實際渲染而非生成** —— 溫場的等溫線連續性與殘差場的「什麼都沒有」是這支影片的全部論點，生成模型無法保證。角標數字一律後期合成。
- **影片提示詞**：

```
Locked-off static camera on a scientific thermal field visualization, a vertical elongated tube cavity containing a stack of evenly spaced horizontal discs fills the frame, for the first two and a half seconds a fine computational solver mesh is visible over the field and iteratively converges cell by cell as smooth concentric isotherm contour lines resolve into place, then a clean vertical wipe transition sweeps left to right across the frame in one and a half seconds replacing the meshed solve with an identical-looking smooth field rendered instantly with no visible mesh, the two states are visually indistinguishable, in the final stretch a narrow residual panel rises from the bottom edge showing an almost entirely flat near-black field with only the faintest imperceptible noise, single-hue colour ramp from near-black through dark olive to brand-yellow #ffe600 concentrated in the central heated zone, isotherms drawn as 1px white curves, seven second duration, cinematic slow deliberate camera movement, absolutely no camera movement locked tripod, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, calm engineered atmosphere, ends on a still held frame, photorealistic --no text, letters, numbers, watermark, logo, rainbow colormap, jet colormap, blue, green, red, purple, 3d render, drop shadow, gradient background, camera shake, zoom, clutter
```

- **繁中說明**：固定機位下，爐管溫場先以可見的解算網格逐格收斂完成嚴格物理求解（2.5 秒），接著一道乾淨的垂直 wipe 由左至右掃過，換成完全不見網格、瞬間得出的 AI 代理預測場——**兩者肉眼無法分辨**；末段一格殘差面板自畫面底部升起，呈現近乎全黑、僅存極微雜訊的差異場。角標 `RIGOROUS SOLVE: HOURS → AI SURROGATE: SECONDS` 與 `MAPE 0.035%` 一律後期合成，不交由模型生成。

---

### 5.3 `technology-fab300-modules.svg` — FAB300 七模組架構圖

- **類型**：graphic-infographic
- **用途與位置**：`// 03 · MES · FAB300` 區塊主圖。七個模組以放射或蜂巢排列環繞中央 FAB300 核心，外圈標示 SECS-GEM / GEM300 對八大工藝機台的接口。
- **規格**：`--ar 1:1`（方形，適合並排於文字旁）+ `--ar 16:9` 橫式變體，SVG，≤ 120 KB。
- **製作規範**：中央為六邊形核心（呼應六層架構），七個模組為環繞的六邊形卡片。中央到各模組以 1px 白線連接，資料流以黃色小方塊沿線動畫。最外圈八個小型機台線框圖示（與 §2.2 / §4.1 共用資產）以虛線連到最近的模組，標示 SECS-GEM 接口。ISA-95 L3↔L4 邊界以一條橫貫的虛線標示。
- **底版生成提示詞**：

```
Abstract radial schematic plate, one hexagonal core at centre surrounded by seven hexagonal module cells arranged in a ring, thin 1px white lines connecting the core to each cell, an outer ring of eight small hollow wireframe machine glyphs connected inward by dashed lines, one horizontal dashed boundary line crossing the whole composition, technical schematic aesthetic, pure #05070f background, additive glow on line intersections, faint 40px grid underlay in #1f1f1f, brand-yellow #ffe600 used only on the central core outline and a few travelling data markers, orthographic projection, perfectly centred, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 1:1 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：中央六邊形核心外環繞七個六邊形模組、最外圈八個機台線框圖示以虛線接入的放射式技術示意底版，一條橫貫虛線標示 ISA-95 L3↔L4 邊界；黃色僅用於中央核心描邊與流動資料標記。

---

### 5.4 `technology-compute-broll.mp4` — 機房 / 溫場 b-roll

- **類型**：video
- **用途與位置**：`// 01 · AI COMPUTE` 區塊背景循環（`opacity: 0.25`），或 technology 頁 detail 面板的環境影片。
- **規格**：16:9，1920×1080，24fps，**10 秒**，H.264 CRF 20，≤ 6 MB；附 poster。
- **影片提示詞**：

```
Slow lateral tracking shot moving right along the face of a liquid-cooled AI compute rack row, the camera glides steadily past vertical coolant manifolds and quick-disconnect fittings, thousands of tiny status LEDs drifting through the frame like a constellation, one continuous brand-yellow light strip running along the top edge of the rack row holding steady in the upper third, faint slow pulsing of individual LED clusters suggesting active computation, no people, sealed containment aisle, ten second duration, cinematic slow deliberate camera movement, no handheld shake, precision motorized slider only, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, calm engineered atmosphere, seamless loopable, photorealistic --no text, letters, watermark, logo, brand marks, people, air-cooled fans, messy cabling, blue LED wash, orange teal grade, camera shake
```

- **繁中說明**：電動滑軌沿液冷機櫃立面等速向右橫移十秒，經過冷卻分歧管與快接頭，數千顆狀態 LED 如星群飄過畫面，機櫃頂部品牌黃燈帶穩定停在上三分之一；無人、密封通道、可無縫循環。

---

## 6. 05 — METHODOLOGY「Deliver」

**頁面主題**：六層 × 四階段交付矩陣、風險合規、跨廠複製。3D 主體為黃色線框晶圓處理機。內容區塊：`// FIG.02 · DELIVERY SCOPE MATRIX`、`// FIG.04 · OUTCOMES & SLA`、`// FIG.05 · RISK & COMPLIANCE`、`// FIG.06 · CROSS-FAB REPLICATION`。

---

### 6.1 `methodology-delivery-matrix.svg` — 六層 × 四階段交付矩陣

- **類型**：graphic-infographic
- **用途與位置**：`// FIG.02 · DELIVERY SCOPE MATRIX` 區塊主圖，本頁核心視覺。
- **規格**：`--ar 3:2`，SVG（1800×1200 viewBox），≤ 120 KB。行動版改為四張階段卡片各含六層清單。
- **製作規範**：24 格網格（6 列 × 4 欄）。列為 L1–L6，欄為四交付階段（建廠 / 安裝整合 / 試產爬坡 / 量產維運）。每格以填色深淺表示該階段在該層的工作密度：無工作＝空、輕度＝`#242424`、主要＝`#ffe600` 20% 不透明 + 黃色 1px 描邊、關鍵里程碑＝實心黃。格與格之間留 4px 縫隙而非畫框線。左側 L1–L6 標籤與底部階段標籤用 Blender Pro Thin。滑鼠 hover 該格時顯示該階段該層的交付物 tooltip。
- **底版生成提示詞**：

```
Abstract grid plate of six rows by four columns of rectangular cells with generous gaps between cells and no borders, each cell filled at a different opacity of dark grey, a diagonal band of cells across the grid filled with translucent brand-yellow #ffe600 and outlined with a 1px yellow stroke, three cells fully solid brand-yellow with additive glow, technical schematic aesthetic, pure #05070f background, faint 40px grid underlay in #1f1f1f, orthographic projection, perfectly aligned, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 3:2 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, table borders, heavy grid lines, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：六列四欄的無框線格狀底版，格間留寬縫、各格以不同深灰不透明度填色，一條對角帶的格子填半透明品牌黃並描黃邊、其中三格為實心發光黃；L1–L6 與階段標籤一律後製疊加。

---

### 6.2 `methodology-amhs-transport.webp` — 天車搬送 FOUP

- **類型**：photo
- **用途與位置**：`// FIG.06 · CROSS-FAB REPLICATION` 區塊配圖，象徵「可複製的自動化流程」。
- **規格**：`--ar 16:9`，2400×1350，WebP q82，≤ 280 KB。
- **圖片提示詞**：

```
Low upward-angle photograph of an AMHS overhead hoist transport carrier gripping a FOUP wafer carrier and gliding along a ceiling rail inside a semiconductor fab, the rail network branching overhead into the distance, the FOUP a smooth translucent moulded pod with a robotic gripper engaged on its top handle, ULPA fan filter unit ceiling panels behind, tool enclosures visible below the frame edge, slight motion streak on the background rail to suggest transit while the carrier stays sharp, cool white cleanroom light with a yellow lithography bay glow reflecting off the FOUP shell, 50mm lens f/2.8 shallow depth of field isolating the carrier, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved on the left third for overlay typography, photorealistic, 8k --ar 16:9 --style raw --v 6.1 --no text, lettering, watermark, logo, brand marks, open FOUP, exposed wafers, people carrying wafers, bare hands, plastic CGI sheen, video game render, orange and teal grade, oversaturated colors, dust, clutter, warped geometry
```

- **繁中說明**：低角度仰拍天車夾持 FOUP 沿天花軌道滑行，軌道網在頭頂向遠處分岔，FOUP 為平滑半透明模製外殼、頂部把手被機械夾爪扣住，背景軌道帶輕微動態拖影而載具保持銳利；FOUP 絕不可開啟露出晶圓。

---

### 6.3 `methodology-digital-twin.mp4` — Omniverse 數字孿生產線 b-roll

- **類型**：video
- **用途與位置**：`// FIG.06 · CROSS-FAB REPLICATION` 區塊背景，或作為「跨廠複製」概念的視覺論證。
- **規格**：16:9，1920×1080，30fps，**8 秒**，H.264 CRF 20，≤ 5 MB；附 poster。
- **製作建議**：這支影片的**最佳做法是實際在 Omniverse / Blender 中渲染**一段線框 + 半透明實體的產線模型，風格才能與站上 WebGL 線框無縫接軌。生成模型難以穩定產出「數字孿生」的正確視覺語彙（實體與線框疊合）。
- **影片提示詞**：

```
Slow orbital camera arc around a digital twin simulation of a semiconductor fab production line, the entire line rendered as a translucent grey volumetric model overlaid with a precise white 1px wireframe mesh, tool enclosures semi-transparent revealing internal chamber geometry, an overhead transport rail with wafer carriers moving along it in simulation, a faint ground plane grid extending outward beneath the model, brand-yellow #ffe600 highlight sweeping along one production path as if tracing a work-in-progress lot through the line, everything floating in void with no environment, eight second duration, cinematic slow deliberate camera movement, no handheld shake, smooth orbital rig only, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, calm engineered atmosphere, seamless loopable
```

- **繁中說明**：鏡頭繞著一條半透明灰體 + 白色 1px 線框疊合的晶圓廠產線數字孿生模型緩慢環繞八秒，機台半透可見內部腔體幾何，天車在模擬中沿軌道移動，一道品牌黃高亮沿單一生產路徑掃過如同追蹤一批在製品；模型懸浮於虛空、底部僅一層淡網格。

---

## 7. 06 — CAREERS「Join」

**頁面主題**：IT 智能部八大職能、四階段組建。3D 主體為黃色線框 EFEM 機械手臂。內容區塊：`// 02 · TEAM FUNCTIONS`、`// 03 · HIRING RHYTHM`、`// 04 · CULTURE & VALUES`、`// 05 · OPEN ROLES`。

---

### 7.1 `careers-ccc-console.webp` — CCC 中控台 / SOC 監控牆

- **類型**：photo（人物在場，本頁情感錨點）
- **用途與位置**：`// 02 · TEAM FUNCTIONS` 區塊頂部橫幅，是全站唯一以「人」為主體的素材，承載招募頁的情感訴求。
- **規格**：`--ar 16:9`，3840×2160，WebP q80，≤ 450 KB。
- **注意**：CCC 中控台屬於**辦公潔淨等級之外**的控制室，人員穿工程師便服或實驗袍即可，**不需**穿無塵服 —— 這是一個容易搞錯的細節。無塵服只出現在潔淨室內。
- **圖片提示詞**：

```
Photograph of two engineers seated at a curved multi-monitor operations console inside a darkened central control centre, viewed from behind and slightly above so their faces are not identifiable, a large wall of display panels ahead of them filling the upper half of the frame showing abstract dashboards, line charts, network topology graphs and a fab floor schematic, screen glow as the primary light source washing cool blue-white across the console surface and the engineers shoulders, one dashboard panel dominated by brand-yellow #ffe600 alert indicators providing the only saturated colour, engineers wearing plain dark technical jackets and lanyards not cleanroom suits since this is a control room outside the cleanroom envelope, coffee cups and a notebook on the desk giving lived-in authenticity, 35mm lens f/2.8 shallow depth of field with the monitor wall softly out of focus, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, subtle horizontal anamorphic flare, fine ISO400 film grain, clinical precision, engineering documentary realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 16:9 --style raw --v 6.1 --no text, lettering, readable text on screens, watermark, logo, brand marks, distorted hands, extra fingers, identifiable faces, stock photo smiling, corporate handshake, pointing at screen pose, cleanroom bunny suit, plastic CGI sheen, video game render, orange and teal grade, warm tungsten cast, oversaturated colors, HDR halo, clutter
```

- **繁中說明**：從斜後上方拍攝兩名工程師坐在弧形多螢幕操作台前（臉部不可辨識），前方監控牆佔滿畫面上半、顯示抽象儀表板與廠務拓撲圖，螢幕光為主光源、其中一面板的品牌黃告警指示是唯一飽和色；人員穿深色技術外套非無塵服（控制室在潔淨室之外），桌上咖啡與筆記本提供真實生活感。

---

### 7.2 `careers-efem-robot.webp` — EFEM 機械手臂搬送晶圓特寫

- **類型**：photo（技術特寫）
- **用途與位置**：`// 05 · OPEN ROLES` 區塊配圖，或該頁 3D 線框機械手臂的真實對照參考圖。
- **規格**：`--ar 4:5`（直式，配於職缺列表旁），2000×2500，WebP q82，≤ 280 KB。
- **圖片提示詞**：

```
Close-up photograph of a SCARA wafer handling robot arm inside the EFEM front-end module of a process tool, the articulated arm extending a thin ceramic end effector blade that carries a single 300mm silicon wafer, the wafer surface a perfect mirror throwing a faint rainbow diffraction sheen, a docked FOUP wafer carrier visible at the load port behind with its door opened onto the mini-environment, the enclosure interior in clean matte white and anodised metal, everything sealed behind a viewport so no human is present, restrained yellow accent light spilling from the adjacent lithography bay across the wafer edge, 85mm lens f/2.0 shallow depth of field with the wafer edge tack sharp and the FOUP softly defocused behind, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, subtle horizontal anamorphic flare, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor cleanroom science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 4:5 --style raw --v 6.1 --no text, lettering, watermark, logo, brand marks, human hands, bare hands touching wafers, gloves touching wafer surface, fingerprints on wafer, scratched wafer, stacked wafers on a table, 200mm wafer, plastic CGI sheen, video game render, orange and teal grade, oversaturated colors, dust, clutter, warped geometry
```

- **繁中說明**：EFEM 前端模組內 SCARA 晶圓搬送機械手臂的特寫，陶瓷取片刀托著單片 300mm 鏡面晶圓（帶彩虹繞射光澤），背景是停靠 load port 並已開門的 FOUP；全程封閉於觀察窗後、畫面無人，鄰近黃光區的黃光掠過晶圓邊緣。

---

### 7.3 `careers-team-functions.svg` — IT 智能部八大職能 × 四階段組建

- **類型**：graphic-infographic
- **用途與位置**：`// 02 · TEAM FUNCTIONS` 與 `// 03 · HIRING RHYTHM` 之間的橋接圖，同時說明「有哪八種角色」與「什麼時候招」。
- **規格**：`--ar 16:9`，SVG，≤ 120 KB。
- **製作規範**：上半部為八個職能六邊形（呼應 §5.3 的六邊形語彙）以兩排四列排開；下半部為四階段水平時間帶，每個職能六邊形以一條細線垂降至其開始招募的階段。當前正在招募的職能填實心黃並加發光，未開放的為空心灰。與 §3.2 的 Gate 時間軸共用同一套節點與軸線視覺語彙，兩張圖必須看起來像同一個系統。
- **底版生成提示詞**：

```
Abstract schematic plate with eight hexagonal cells arranged in two rows of four in the upper half, three of the hexagons filled solid brand-yellow #ffe600 with additive glow and five hollow with 1px white stroke, thin vertical connector lines dropping from each hexagon down to a horizontal band in the lower half divided into four equal segments, technical schematic aesthetic, pure #05070f background, faint 40px grid underlay in #1f1f1f, orthographic projection, no labels no text no numbers, generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：上半八個六邊形職能格（三個實心發光黃代表招募中、五個空心）分兩排排列，各以細垂線接到下半分為四等分的階段時間帶；視覺語彙須與 about 頁的 Gate 時間軸一致。

---

## 8. 07 — CONTACT「Engage」

**頁面主題**：四步交付流程、聯絡。3D 主體為黃色線框真空腔體。內容區塊：`// ENGAGE.00 · HOW WE WORK`、`// INFO.03 · INQUIRY TYPES`、`// DIRECT.02 · DIRECT CONTACT`。

---

### 8.1 `contact-fab-dusk-aerial.webp` — 廠區 dusk 空拍

- **類型**：photo
- **用途與位置**：`// DIRECT.02 · DIRECT CONTACT` 的 CTA 底圖（壓暗至 `opacity: 0.35`，聯絡資訊與 `quito@shinylogic.com` 疊在上方）。也是全站唯一的「外部世界」視角，作為結尾的情緒收束。
- **規格**：`--ar 21:9`，3840×1646，WebP q80，≤ 450 KB。
- **注意**：科學園區語境 —— 低矮無窗量體、大型化學儲槽與 gas yard、密集廠務管線橋、周邊變電站，而非玻璃帷幕辦公大樓。
- **圖片提示詞**：

```
High aerial photograph of a semiconductor fabrication campus at deep dusk, the main fab a vast low windowless monolithic block with a heavily engineered rooftop covered in air handling units and exhaust stacks, an adjacent central utility building linked by enclosed pipe bridges, a bulk chemical storage yard and gas cylinder farm with white cylindrical tanks arranged in a grid, an on-site electrical substation with transformer bays, a wide empty service road curving around the perimeter, distant low hills silhouetted against the last cold blue of the sky, no city skyline, warm interior light escaping from a few rooftop penthouses and a single continuous brand-yellow #ffe600 perimeter light line tracing the fab roof edge as the only saturated colour, drone altitude roughly 300 metres at a 40 degree oblique angle, 24mm lens f/5.6, long exposure feel with glassy still air, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, no warm orange cast in the sky, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, fine ISO400 film grain, tack-sharp architectural detail, clinical precision, industrial science-fiction realism, negative space reserved in upper third for overlay typography, photorealistic, 8k --ar 21:9 --style raw --v 6.1 --no text, lettering, watermark, signature, logo, brand marks, signage, glass curtain wall office tower, city skyline, cars, people, smoke plumes, pollution haze, sunset orange sky, orange and teal grade, oversaturated colors, HDR halo, lens flare, clutter, warped geometry, fisheye distortion
```

- **繁中說明**：深暮色下晶圓廠園區的 300 公尺高空 40 度斜角空拍，主廠房為低矮無窗巨型量體、屋頂佈滿空調機組與排氣管，旁接中央機電廠房與封閉管橋、化學儲槽區與氣瓶櫃陣列、廠內變電站；天空為最後一抹冷藍不可染成橘色夕陽，唯一飽和色是勾勒廠房屋簷的品牌黃周界燈線。

---

### 8.2 `contact-vacuum-flange.webp` — 真空腔體法蘭特寫

- **類型**：photo（產品級微距）
- **用途與位置**：`// INFO.03 · INQUIRY TYPES` 區塊配圖，與該頁 3D 線框真空腔體形成「線框 → 實體」的對照。
- **規格**：`--ar 1:1`，2000×2000，WebP q82，≤ 280 KB。
- **圖片提示詞**：

```
Extreme close-up product photograph of a stainless steel ultra-high-vacuum chamber flange, a ConFlat CF flange with a ring of precisely machined bolt holes and hex head bolts torqued in place, a copper gasket seam just visible at the joint, a small circular viewport window nearby reflecting a faint yellow glow from inside the chamber, brushed metal surface with fine concentric machining marks catching a raking light, a bellows section and a KF fitting entering frame at the edge, isolated on a seamless dark backdrop, three-quarter macro view, 100mm macro lens f/8 focus stacked for full sharpness, single large softbox raking from camera left plus a narrow strip light for edge definition, cinematic still shot on ARRI Alexa 35 with Zeiss Supreme Prime lens, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600 glowing from the viewport, cool neutral white key light 5600K, no warm orange cast, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks and no lifted shadows, precise engineered geometry, fine ISO400 film grain, tack-sharp mechanical detail, clinical precision, semiconductor hardware realism, photorealistic, 8k --ar 1:1 --style raw --v 6.1 --no text, lettering, watermark, logo, brand marks, engraved part numbers, rust, corrosion, scratches, fingerprints, dust, plastic CGI sheen, video game render, orange and teal grade, oversaturated colors, HDR halo, clutter, warped geometry
```

- **繁中說明**：超高真空腔體 CF 法蘭的極特寫棚拍，可見精密加工螺栓孔圈、鎖付到位的六角螺栓、接合處銅墊片縫隙，旁邊小型觀察窗透出腔內黃光，拉絲金屬面的同心加工紋在掠射光下浮現；打光為左側大型柔光箱掠射 + 窄條燈勾邊。

---

### 8.3 `contact-engage-flow.svg` — 四步交付流程

- **類型**：graphic-infographic
- **用途與位置**：`// ENGAGE.00 · HOW WE WORK` 區塊主圖。四步：需求評估 → 架構設計 → 建置整合 → 維運交接。
- **規格**：`--ar 16:9`（桌機）/ `--ar 3:4`（行動版垂直），SVG，≤ 80 KB。
- **製作規範**：四個節點以水平流程排列，節點之間為帶箭頭的 1px 白線。每節點為圓形，內含 Blender Pro Thin 的 `01`–`04`。當前步驟（或 hover 步驟）填黃。節點下方為 Nunito Sans Light 的步驟名與一行說明，最右端接到 `quito@shinylogic.com` 的 CTA。與 §3.2 Gate 時間軸、§7.3 職能圖共用同一節點語彙，形成一致的系統感。
- **底版生成提示詞**：

```
Abstract horizontal process flow plate, four evenly spaced circular nodes connected by thin 1px white lines with small arrowheads between them, the first node filled solid brand-yellow #ffe600 with additive glow and the remaining three hollow with 1px white stroke, a short vertical tick dropping from each node, technical schematic aesthetic, pure #05070f background, faint 40px grid underlay in #1f1f1f, orthographic projection, perfectly centred, no labels no text no numbers, very generous margins, flat vector feel with subtle bloom, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, 3d bevel, drop shadow, gradient mesh, clutter
```

- **繁中說明**：四個等距圓形節點以帶箭頭細白線串連的水平流程底版（首節點實心發光黃、其餘三個空心），各節點下方引出短垂線供文字掛載；節點語彙須與 about 頁 Gate 軸、careers 頁職能圖一致。

---

### 8.4 `contact-engage-outro.mp4` — CTA 收尾影片

- **類型**：video
- **用途與位置**：contact 頁（也是全站最後一頁）`// DIRECT.02 · DIRECT CONTACT` 區塊的收尾。滾動至頁尾時播放一次，末幀定格成聯絡資訊的底版 —— 使用者停在畫面上的最後一秒，就是 CTA 出現的那一秒。這支影片承擔整站的敘事收束：把前六頁展開的八大設備、六層架構，收攏回「一個交付接口」。
- **規格**：`--ar 16:9`，1920×1080，30fps，**9 秒**，H.264 CRF 20，≤ 6 MB；`contact-engage-outro-poster.webp` 取**末幀**而非首幀（因為要定格在 CTA 底版上）。
- **時間軸**：
  - 0–2s：真空腔體以白色線框浮現，一道品牌黃掃描線由上而下掠過腔體表面
  - 2–4.5s：掃描線碎解成八個發光節點，散佈於畫面（對應八大工藝設備，可與 §9.5 圖示組造型呼應）
  - 4.5–6.5s：八個節點之間細白線逐一連通，網絡成形
  - 6.5–8s：整張網絡向畫面中心塌縮匯聚成單一黃色菱形接口（沿用 §3.2 Gate 節點的菱形語彙）
  - 8–9s：接口留在中央偏左，右側大片留白定格，供 `quito@shinylogic.com` 與 CTA 文字疊上
- **製作建議**：**建議以 After Effects 或前端 SVG/Canvas 動畫實作**。這支影片的論點是「八個東西收成一個」，節點數量必須精確為八、連線必須真的連通、末幀留白必須精準對齊 CTA 排版格線 —— 這三件事生成模型都無法保證。下方提示詞供產出參考動態或作為分鏡依據。文字層一律後期合成。
- **影片提示詞**：

```
Locked-off static camera on a dark void, a stainless steel vacuum chamber materialises as a precise white 1px wireframe outline floating in the centre of frame, a single brand-yellow #ffe600 scan line sweeps slowly down across the chamber surface from top to bottom over two seconds, the scan line then shatters and disperses into exactly eight small glowing yellow nodes that drift outward and settle into a loose constellation across the frame, thin 1px white connector lines then draw themselves between the nodes one at a time until all eight are linked into a single network, the entire network contracts and collapses inward toward the centre over one and a half seconds until every node converges into one solid brand-yellow diamond interface marker with additive glow, the diamond settles slightly left of centre and holds perfectly still while the right half of the frame remains pure empty #05070f, nine second duration, cinematic slow deliberate camera movement, absolutely no camera movement locked tripod, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, no lens whip, no crash zoom, calm engineered atmosphere, ends on a still held frame, photorealistic --no text, letters, numbers, watermark, logo, brand marks, people, camera shake, zoom, particle explosion, sparks, smoke, lens flare, orange teal grade, oversaturated colors, clutter
```

- **繁中說明**：固定機位、純黑虛空中，真空腔體以白色 1px 線框浮現，一道品牌黃掃描線由上而下掠過腔體（2 秒）後碎解成**恰好八個**發光黃節點散開；細白連線逐一將八點連通成網絡，隨即整網向中心塌縮匯聚為單一黃色菱形交付接口，最終定格在中央偏左、右半幅維持純淨留白供 CTA 與 `quito@shinylogic.com` 疊上。節點數必須精確為八（對應八大工藝設備），末幀留白須對齊 CTA 排版格線，故建議以 AE 或前端動畫實作而非生成。

---

## 9. 共用資產

跨頁使用，或屬於站台框架（loader、選單、轉場、社群分享）。

---

### 9.1 `shared-og-image.png` — 社群分享圖

- **類型**：graphic
- **用途與位置**：`<meta property="og:image">` 與 `twitter:image`。決定連結在 LINE / Slack / X / LinkedIn 上被看見的樣子。
- **規格**：**1200×630 固定**，PNG-24，≤ 300 KB。
- **製作規範**：**必須手工排版，不可全靠生成** —— og 圖的核心是可讀的公司名與標語。建議構成：左三分之二為 §2.1 hero 照片的暗化裁切（`opacity: 0.4`）或 §4.1 矩陣底版；右三分之一放 ShinyLogic logo + 「顯藝科技」+ Blender Pro Thin 的英文標語 `Forging equipment data into decision-grade intelligence`，底部一條 6px 的 `#ffe600` 條。安全邊界 60px（各社群平台裁切邊緣不一）。文字最小 32px（縮圖時仍可讀）。
- **底版生成提示詞**：

```
Wide dark technical composition, the left two thirds showing a heavily darkened semiconductor cleanroom aisle in deep perspective with sodium-yellow illumination, the right third a nearly solid deep navy-black panel with a subtle vertical edge gradient separating the two areas, a 6px solid brand-yellow #ffe600 bar running along the bottom edge of the whole frame, generous empty space in the right panel reserved for a logo and headline, cinematic still, deep navy-black environment #05070f, single restrained brand-yellow accent light #ffe600, cool neutral white key light 5600K, low overall saturation with one saturated yellow note, high micro-contrast with deep clean blacks, fine ISO400 film grain, clinical precision, semiconductor cleanroom science-fiction realism, photorealistic --ar 1.91:1 --style raw --v 6.1 --no text, lettering, watermark, logo, brand marks, signage, people, clutter, orange and teal grade, oversaturated colors, HDR halo
```

- **繁中說明**：左三分之二為大幅壓暗的黃光潔淨室走道縱深、右三分之一為近乎純色的深藍黑面板（留給 logo 與標語），底部一條 6px 品牌黃橫條；logo 與文字一律手工排版疊加，最小字級 32px 確保縮圖可讀。

---

### 9.2 `shared-menu-backdrop.png` — 選單開啟時的藍色 datamosh 帶

（2026-12-13 已自網站移除：改版後未使用。）

- **類型**：graphic（疊加層）
- **用途與位置**：`.circular-menu.is-active` 開啟時，橫貫畫面頂部的數位撕裂色塊帶。配合場景色調轉藍的既有效果。
- **規格**：`--ar 21:4`（極寬帶狀），3840×732，PNG-24 帶 alpha，≤ 250 KB。
- **圖片提示詞**：

```
Horizontal band of digital datamosh corruption artefacts isolated on transparent black, rectangular pixel blocks displaced horizontally at varying offsets, macroblock compression tearing, scanline slicing, thin horizontal streak smears, colour channel separation splitting into cyan and a faint scan-blue #519bff, occasional single-pixel rows of pure white, sparse composition with large gaps of pure black between corrupted clusters, no imagery underneath just abstract corruption, extremely wide narrow band format, flat digital artefact aesthetic, dark HUD interface plate --ar 21:4 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, photographic content, recognisable imagery, gradient background, 3d render, clutter
```

- **繁中說明**：透明黑底上的橫向數位撕裂帶：矩形像素塊水平錯位、壓縮巨集塊撕裂、掃描線切片與橫向拖影，色版分離出青色與掃描藍，偶有純白單像素列；叢集之間留大片純黑以便去背疊加。

---

### 9.3 `shared-loader-plate.png` — Loader 背景版

- **類型**：graphic
- **用途與位置**：首次進站的 loading 畫面背景，配合「turn on your volume」提示與 glitch 揭示動畫。
- **規格**：`--ar 16:9`，2560×1440，PNG-24，≤ 200 KB。
- **製作規範**：極簡。中央大量留白給進度指示與 glitch 標題。四角落放細微的 HUD 角標記（corner ticks），底部一條進度軌。
- **圖片提示詞**：

```
Nearly empty dark technical interface plate, a very faint 40px grid covering the entire frame in #1f1f1f, four small L-shaped corner tick marks in thin 1px white at the frame corners well inside the margins, a single thin horizontal rule running across the lower third in #2e2e2e, one short brand-yellow #ffe600 segment sitting at the left end of that rule, a barely perceptible contour topography pattern in the lower left corner, vast empty centre with nothing in it, technical schematic aesthetic, pure #05070f background, orthographic, no labels no text no numbers, extremely minimal, flat vector feel, dark HUD interface plate --ar 16:9 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, imagery, machinery, people, gradient, vignette, 3d render, clutter
```

- **繁中說明**：近乎全空的深色介面底版：全幅極淡 40px 網格、四角細白 L 形角標、下三分之一一條深灰橫規線且左端一小段品牌黃（作為進度軌），左下角一組極淡等高線紋樣；正中央大片留白給 loader 標題與進度數字。

---

### 9.4 `shared-cleanroom-broll.mp4` — 潔淨室通用 b-roll

- **類型**：video
- **用途與位置**：跨頁通用環境影片。可用於 about / methodology / careers 頁的區塊背景（`opacity: 0.2`），或作為頁面轉場時的短暫插入。
- **規格**：16:9，1920×1080，24fps，**12 秒**（可切成三段 4 秒獨立使用），H.264 CRF 20，≤ 6 MB；附 poster。
- **影片提示詞**：

```
Static locked-off wide shot inside a semiconductor fab cleanroom, a row of process tool enclosures fills the frame with an AMHS overhead hoist rail crossing the upper third, over twelve seconds a single overhead transport carrier enters from the left, glides steadily across the full width of the frame and exits right, tool status indicators pulse slowly and asynchronously, one operator in a full cleanroom bunny suit with hood face mask goggles and double gloves walks slowly across the far background from right to left without ever facing camera, air perfectly clean with no haze and no visible light beams, cool white cleanroom illumination with a yellow lithography bay glow spilling in from the right edge of frame, cinematic slow deliberate camera movement, absolutely no camera movement locked tripod, 24fps cinematic motion blur, dark navy-black #05070f environment, single yellow #ffe600 accent light source, cool white fill, low saturation grade, high micro-contrast, calm engineered atmosphere, seamless loopable, photorealistic --no text, letters, watermark, logo, brand marks, exposed skin, uncovered hair, missing face mask, bare hands touching wafers, people looking at camera, dust motes, visible light beams, camera shake, zoom, orange teal grade
```

- **繁中說明**：固定機位的潔淨室廣角，畫面被機台外殼填滿、上三分之一橫過天車軌道；十二秒內一台天車自左入畫等速滑至右方出畫，機台狀態燈非同步緩慢閃爍，遠景一名全副無塵服人員由右至左緩步走過且全程不面對鏡頭；空氣絕對乾淨、可無縫循環。

---

### 9.5 `shared-tool-glyphs.svg` — 八大工藝機台線框圖示組

- **類型**：graphic（圖示資產庫）
- **用途與位置**：**跨圖示複用的基礎資產**。用於 §2.2 訊號流圖的 L1 層、§4.1 對標矩陣的列首、§5.3 FAB300 架構圖的外圈。八個圖示必須是同一套，出現在三張圖上時視覺完全一致。
- **規格**：每個圖示 128×128 viewBox，八個合併為一個 SVG sprite，≤ 40 KB。
- **製作規範**：純線框，1px 白色描邊（`currentColor` 以便用 CSS 換成黃色），無填色。八個主體剪影：01 光刻機（高大機殼 + 側面 load port）、02 蝕刻機（圓形腔體 + 上方電漿線圈）、03 薄膜沉積（腔體 + 上方噴淋盤 + 側面氣體歧管）、04 擴散爐（垂直長爐管 + 內部晶舟橫線）、05 離子注入（長條束線 + 彎折磁鐵段）、06 CMP（旋轉研磨盤 + 上方載具頭）、07 濕法清洗（多槽體 + 機械手臂）、08 量測檢測（柱狀電子鏡筒 + 底部載台）。線條數量控制在每個圖示 12–20 條，太細碎在 28px 尺寸下會糊掉。
- **底版生成提示詞**（僅供造型參考，正式資產應手工繪製）：

```
A set of eight minimal technical line-art icons arranged in a grid, each icon a simplified front-elevation outline of a different piece of semiconductor process equipment, pure 1px white stroke with no fill, no shading, no perspective, strictly orthographic front elevation, uniform stroke weight across all eight, each icon occupying an identical square cell, extremely reduced to twelve to twenty lines each, pure #05070f background, generous margins, flat vector icon sheet, no labels no text no numbers --ar 4:2 --style raw --v 6.1 --no text, letters, numbers, watermark, logo, fill, shading, gradient, perspective, 3d, drop shadow, colour, clutter, detail noise
```

- **繁中說明**：八個半導體製程設備的極簡正視線框圖示組，統一 1px 白色描邊、無填色無陰影無透視，每個圖示線條數控制在 12–20 條以確保 28px 小尺寸仍可辨識；正式資產建議手工繪製，生成僅供造型參考。

---

## 10. 匯總與生產優先序

### 10.1 素材匯總

| 頁面 | photo | graphic | video | 小計 |
|---|---|---|---|---|
| 01 home | 1 | 2 | 1 | 4 |
| 02 about | 2 | 1 | 0 | 3 |
| 03 solutions | 1 | 2 | 1 | 4 |
| 04 technology | 1 | 2 | 2 | 5 |
| 05 methodology | 1 | 1 | 1 | 3 |
| 06 careers | 2 | 1 | 0 | 3 |
| 07 contact | 2 | 1 | 1 | 4 |
| 共用 | 0 | 4 | 1 | 5 |
| **合計** | **10** | **14** | **7** | **31** |

> technology 的第二支影片為 §5.2 的「影片變體」`technology-thermal-ab.mp4`，與同名靜態 PNG 共用同一份場資料；靜態版仍須獨立交付，作為 poster 與不支援自動播放時的 fallback。

### 10.2 生產優先序

**P0 — 沒有這些頁面看起來就是空的**
1. `home-hero-cleanroom.webp`（2.1）
2. `solutions-ai-matrix.svg`（4.1）— 全站技術說服力最重
3. `technology-thermal-ab.png`（5.2）— 量化論證核心
4. `shared-og-image.png`（9.1）— 任何對外分享都會用到
5. `shared-tool-glyphs.svg`（9.5）— 三張資訊圖的相依前置

**P1 — 補齊各頁的視覺重量**
6. `technology-ai-fabric-hall.webp`（5.1）
7. `careers-ccc-console.webp`（7.1）
8. `methodology-delivery-matrix.svg`（6.1）
9. `contact-fab-dusk-aerial.webp`（8.1）
10. `home-signal-flow.svg`（2.2）
11. `about-litho-scanner.webp`（3.1）

**P2 — 影片與細節**
12. `technology-thermal-ab.mp4`（5.2 影片變體）— 直接沿用 P0 §5.2 的場資料，邊際成本最低而說服力最高，排在影片組第一順位
13. `home-opening.mp4`（2.4）
14. `methodology-digital-twin.mp4`（6.3）— 需 Omniverse/Blender 實作，前置時間最長，可提早排程
15. `contact-engage-outro.mp4`（8.4）— 全站敘事收束；依賴 §9.5 八大機台圖示組定案後才能開工，且末幀留白須與 contact 頁 CTA 排版格線同步定案
16. `technology-compute-broll.mp4`（5.4）
17. `shared-cleanroom-broll.mp4`（9.4）
18. `solutions-matrix-reveal.mp4`（4.4）
19. 其餘資訊圖與特寫

### 10.3 交付前檢查

每一項素材入庫前逐項確認：

- [ ] 通過 §1.6 半導體專業正確性檢查清單全部十項
- [ ] 色彩取樣：暗部確實落在 `#05070f` 附近；黃色確實是 `#ffe600` 而非橘黃或檸檬黃
- [ ] 疊上白色 Blender Pro Thin 文字後，對比度 ≥ 4.5:1（照片素材需先確認壓暗係數）
- [ ] 無任何文字、浮水印、品牌標誌殘留（生成模型常在角落留下偽造簽名，需放大檢查四角）
- [ ] 檔名符合 `<page>-<slot>.<ext>` 規則，置於 `public/assets/media/`
- [ ] 體積在 §1.5 上限內；影片附有 `-poster.webp`（循環型取首幀、一次性論證型取末幀，見 §1.3）
- [ ] 資訊圖的所有數字為手工排版且與 §4.1 表格數值一致（−5–12× / 92% / 逃逸 −15% / MAE 0.35% / MAPE 0.035% / 訓練成本 −62× / 90% 覆蓋 / 98.39% wafer-map 缺陷分類 / 3× / −25%；CMP 列數字為同源基準，非機台實績）
- [ ] 與相鄰素材並排檢視，確認像是同一次拍攝／同一套系統
- [ ] 聯絡資訊一致性：素材內疊字的 email／網域必須與站上 `src/content/details/contact.ts` 現值一致（現為 quito@shinylogic.com）
