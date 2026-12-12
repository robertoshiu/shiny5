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
  {
    id: "lithography",
    title: { zh: "01 光刻機", en: "01 LITHOGRAPHY SCANNER" },
    body: {
      zh: "LithoDreamer 生成式計算光刻直接產生抗蝕劑輪廓與 OPC 修正候選，把逐光罩 rigorous 模擬迭代壓縮為生成式預演；可解釋圖注意力網路（8 頭 GAT）在曝光前完成佈局熱點預測，記憶體佔用較影像法節省 5–12×。決策點從 AEI 量測回饋前移到曝光之前，生成結果用於配方候選與風險預演，不取代量測真值。",
      en: "LithoDreamer generative computational lithography emits resist contours and OPC correction candidates directly, compressing per-mask rigorous simulation loops into generative previews. An explainable 8-head graph attention network predicts layout hotspots before exposure at 5–12× lower memory than image-based methods. The decision point moves ahead of AEI metrology — generated results nominate recipes and preview risk, never replacing metrology ground truth.",
    },
    tag: { zh: "LithoDreamer · GAT 5–12×", en: "LithoDreamer · GAT 5–12×" },
  },
  {
    id: "etch",
    title: { zh: "02 蝕刻機", en: "02 PLASMA ETCH" },
    body: {
      zh: "時序 FDC 以 RNN 建模腔體漂移，並以聯邦學習跨腔體、跨廠共享模型而不外送原始 trace：良率根因命中約 92%（28–3nm 節點）、缺陷逃逸率下降 15%。腔體同步映射至 NVIDIA Omniverse 數字孿生，配方 what-if 先在虛擬腔體跑過一遍再下發。",
      en: "Time-series FDC models chamber drift with an RNN; federated learning shares models across chambers and fabs without exporting raw traces — ~92% yield root-cause hit rate at 28–3nm and a 15% drop in defect escape. Chambers mirror into an NVIDIA Omniverse digital twin, where recipe what-ifs run virtually before release.",
    },
    tag: { zh: "FDC RNN · 92% · 逃逸 −15%", en: "FDC RNN · 92% · ESCAPE −15%" },
  },
  {
    id: "deposition",
    title: { zh: "03 薄膜沉積", en: "03 THIN-FILM DEPOSITION" },
    body: {
      zh: "金屬薄膜沉積品質直接決定互連壽命：貝氏 PINN 以 Korhonen 應力擴散方程求解電遷移，輸出帶不確定性量化的壽命分佈而非單點值；2.5D／TSV 結構以等效模型搭配 PSO+SA 協同優化，溫度 MAE 0.35%、阻抗誤差 3.97%。互連可靠度風險在物理仿真層先行篩選，再回饋沉積配方窗口。",
      en: "Metal film quality sets interconnect lifetime. A Bayesian PINN solves electromigration on the Korhonen stress-diffusion PDE, returning lifetime distributions with quantified uncertainty rather than point estimates; 2.5D/TSV structures are co-optimised via equivalent modelling with PSO+SA at 0.35% temperature MAE and 3.97% impedance error. Interconnect reliability risk is screened inside the simulation layer first, then fed back into the deposition recipe window.",
    },
    tag: { zh: "貝氏 PINN · MAE 0.35%", en: "BAYESIAN PINN · MAE 0.35%" },
  },
  {
    id: "diffusion",
    title: { zh: "04 擴散與熱處理", en: "04 DIFFUSION & THERMAL" },
    body: {
      zh: "爐管與 RTP 的溫場以 DeepONet + KAN 算子學習建立物理仿真代理，GMRES 加速求解：場預測 MAPE 0.035%，訓練成本降低 62×、記憶體降低 31×。原本以小時計的爐管熱模擬變成秒級 what-if，晶舟溫度梯度即時映射進數字孿生，配方預補償在裝爐之前完成。",
      en: "Furnace and RTP thermal fields run on a DeepONet + KAN operator-learning physics surrogate with GMRES acceleration: 0.035% field MAPE, 62× lower training cost, 31× lower memory. Hour-scale furnace simulation becomes second-scale what-if; boat temperature gradients stream into the digital twin and recipe pre-compensation lands before load.",
    },
    tag: { zh: "DeepONet+KAN · MAPE 0.035%", en: "DeepONet+KAN · MAPE 0.035%" },
  },
  {
    id: "implant",
    title: { zh: "05 離子注入機", en: "05 ION IMPLANTATION" },
    body: {
      zh: "注入劑量與能量的微小偏移直接映射到 Vt 與 Vmin 分佈。XGBoost + PCA 建立參數—良率模型，閾值可調以在 overkill 與 underkill 之間定點；共形分位數回歸搭配 CatBoost 給出約 90% 覆蓋保證的 Vmin 離群篩選，表現優於 DPAT。晶圓 disposition 從經驗判斷變成有統計保證的決策。",
      en: "Small dose and energy excursions map straight into Vt and Vmin distributions. XGBoost with PCA builds the parameter-to-yield model with a tunable threshold that fixes the overkill/underkill trade-off explicitly; conformal quantile regression over CatBoost delivers Vmin outlier screening with ~90% coverage guarantee, outperforming DPAT. Wafer disposition becomes a statistically guaranteed decision.",
    },
    tag: { zh: "XGBoost · 共形 90% 覆蓋", en: "XGBOOST · CONFORMAL 90%" },
  },
  {
    id: "cmp",
    title: { zh: "06 化學機械研磨 CMP", en: "06 CMP" },
    body: {
      zh: "研磨不均是位置與時間的耦合問題：引入雙路徑時空模型（3D Shifted-Window MSA Transformer，動態熱點預測基準優於 2D 與 3D CNN）的同源架構，在 wafer 座標 × 時間軸上建模 dishing／erosion 熱點。研磨墊、漿料與研磨頭在數字孿生中維持耗材壽命模型，換件時機由預測驅動而非固定週期。",
      en: "Planarization non-uniformity couples position and time: the same dual-path spatio-temporal architecture (a 3D shifted-window MSA Transformer whose dynamic-hotspot benchmarks beat 2D and 3D CNNs) is transferred to model dishing and erosion hotspots across wafer coordinates and time. Pad, slurry, and head consumables carry lifetime models in the digital twin — replacement is prediction-driven, not calendar-driven.",
    },
    tag: { zh: "3D SW-MSA · 耗材孿生", en: "3D SW-MSA · CONSUMABLE TWIN" },
  },
  {
    id: "wetClean",
    title: { zh: "07 濕法清洗", en: "07 WET CLEAN" },
    body: {
      zh: "清洗段是顆粒與殘留缺陷的主要來源與攔截點，稀有缺陷圖樣的樣本天生不足。兩階段 G2LGAN 增強搭配 MobileNetV2 的晶圓圖（wafer-map）缺陷分類，準確率 98.39%、F1 93.01%，模型輕量可部署在清洗後檢測的機台側邊緣節點；ResNet34 + 回聲狀態網路作為抗雜訊備援，σ=0.1 雜訊下仍維持 87.30%。",
      en: "Wet clean is where particle and residue defects originate and get intercepted, and rare defect classes are inherently under-sampled. Two-stage G2LGAN augmentation with a MobileNetV2 wafer-map defect classifier reaches 98.39% accuracy and 93.01% F1 — light enough to deploy on tool-side edge nodes at post-clean inspection; a ResNet34 + echo-state-network path holds 87.30% under σ=0.1 noise as the noise-robust fallback.",
    },
    tag: { zh: "G2LGAN 98.39% · F1 93.01%", en: "G2LGAN 98.39% · F1 93.01%" },
  },
  {
    id: "metrology",
    title: { zh: "08 量測與檢測", en: "08 METROLOGY & INSPECTION" },
    body: {
      zh: "新缺陷模式出現時，標註樣本永遠來不及累積。ViT（DINOv2）半監督分類在每類少於 15 張 SEM 影像的條件下仍達 90% 以上準確率；e-Beam 複審以深度學習影像分類取得 3 倍速度，已在 2nm／GAA 節點導入；WAT／CP 段以 GPU 即時適應性測試部署，Blackwell 世代量產環境測試時間縮短 25%。",
      en: "When a new defect mode appears, labelled samples never accumulate in time. A semi-supervised ViT (DINOv2) classifier holds above 90% accuracy with fewer than 15 SEM images per class; deep-learning e-beam review runs 3× faster and is already deployed at 2nm/GAA; at WAT/CP, GPU-resident adaptive test cuts production test time by 25% on Blackwell-generation hardware.",
    },
    tag: { zh: "ViT <15 張 · e-Beam 3×", en: "ViT <15 IMAGES · E-BEAM 3×" },
  },
];
