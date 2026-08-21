import type { SlideDetail } from "../detailTypes";

export const slideDetail: SlideDetail = {
  slug: "solutions",
  lede: {
    zh: "六層架構，六個明確的解題框架，8 大工藝設備逐台對標前沿 AI — 從設備訊號採集、到 AI 決策閉環、再到跨區域業務連續性，每一層以合約 SLA 為後盾。",
    en: "Six explicit problem-solving frameworks, with all eight process tool types matched to frontier AI — from equipment signal ingestion to AI decision loops to cross-region business continuity, each layer backed by contractual SLA.",
  },
  sections: [
    {
      heading: { zh: "六大解決方案", en: "Six Solution Blocks" },
      kicker: "// SOL.03 · SOLUTION BLOCKS",
      figure: {
        src: "/assets/images/solutions-cvd-chamber.webp",
        alt: { zh: "薄膜 CVD 製程腔體工程剖視，300mm 晶圓置於加熱基座", en: "Engineering cutaway of a thin-film CVD chamber with a 300mm wafer on the heated pedestal" },
      },
      block: {
        kind: "cards",
        items: [
          {
            title: { zh: "AI 算力與儲存", en: "AI COMPUTE & STORAGE" },
            body: {
              zh: "晶圓廠 AI 工作負載（Digital Twin、Agentic RAG、FDC）要求超算密度算力，普通 GPU 集群無法在生產環境維持足夠吞吐。交付 3 × GB300 NVL72 液冷 AI Fabric、4 × HGX B300 邊緣推理節點與 NVMe 數據湖全鏈路儲存。",
              en: "Fab AI workloads — Digital Twin, Agentic RAG, FDC feature extraction — demand supercomputing density. Delivers 3 × GB300 NVL72 liquid-cooled AI Fabric, 4 × HGX B300 edge inference nodes, and a full-pipeline NVMe data lake.",
            },
            tag: { zh: "GB300 NVL72 + HGX B300", en: "GB300 NVL72 + HGX B300" },
          },
          {
            title: { zh: "製造執行 MES", en: "MANUFACTURING EXECUTION" },
            body: {
              zh: "高量產晶圓廠在 HVM 規模下需要 WIP 自動調度、良率閉環與 EAP 深度整合，一般 MES 平台在爬坡期間瓶頸明顯。FAB300 MES 平台完整七模組上線，8 大工藝機台 SECS-GEM/GEM300 聯調，對齊 ISA-95 L3↔L4。",
              en: "HVM fabs require WIP auto-dispatch, yield loop closure, and deep EAP integration at scale — generic MES platforms bottleneck during ramp. Delivers FAB300 with all 7 modules live, 8 process tool types via SECS-GEM/GEM300, aligned to ISA-95 L3–L4.",
            },
            tag: { zh: "FAB300 · GEM300", en: "FAB300 · GEM300" },
          },
          {
            title: { zh: "高速網絡 Fabric", en: "HIGH-SPEED NETWORK FABRIC" },
            body: {
              zh: "AI Fabric 東西向計算帶寬、MES 南北向生產流量、DR 廣域鏈路三類需求共存，傳統以太網架構無法同時滿足超低延遲與生產網可靠性隔離。Quantum-X800 800Gb/s XDR InfiniBand 搭配 Spectrum-X SN5600 與 SD-WAN 雙 ISP 分層交付。",
              en: "AI Fabric east–west compute, MES north–south production, and DR WAN links coexist in one fab. Quantum-X800 800Gb/s XDR InfiniBand, Spectrum-X SN5600 Ethernet, and SD-WAN dual-ISP deliver layered isolation for all three traffic classes.",
            },
            tag: { zh: "800Gb/s XDR InfiniBand", en: "800Gb/s XDR InfiniBand" },
          },
          {
            title: { zh: "資訊安全 OT/IT", en: "SECURITY — OT & IT" },
            body: {
              zh: "晶圓廠 OT 與 IT 網絡邊界日益模糊，IEC 62443 / SEMI E187 / 等保 2.0 三級多軌合規並行，威脅響應缺乏自動化閉環。OT 入侵偵測與資產可視化、SOC 24×7 SIEM/SOAR 驅動、CCC 中控台統一告警。",
              en: "Fab OT/IT boundaries are increasingly porous under multi-track compliance (IEC 62443 / SEMI E187 / MLPS 2.0 Level 3). OT intrusion detection and asset visibility, SOC 24×7 SIEM/SOAR, and CCC unified alert management close the threat response loop.",
            },
            tag: { zh: "IEC 62443 · SOC 24×7", en: "IEC 62443 · SOC 24×7" },
          },
          {
            title: { zh: "異地備援 DR", en: "DISASTER RECOVERY" },
            body: {
              zh: "晶圓廠單次非計劃停機損失極高，事後備份策略在 AI 工作負載場景下無效，需架構級 RTO/RPO 保障。跨區域溫備援加異步複製確保 RTO ≤ 4hr / RPO ≤ 15min，2 × HGX B300 維持 DR 期間 AI 決策持續。",
              en: "A single unplanned outage carries extreme cost; post-hoc backups fail for AI workloads — architecture-level RTO/RPO guarantees are required. Cross-region warm-standby with async replication delivers RTO ≤ 4hr / RPO ≤ 15min; 2 × HGX B300 keeps AI inference live during DR.",
            },
            tag: { zh: "RTO ≤ 4hr · RPO ≤ 15min", en: "RTO ≤ 4hr · RPO ≤ 15min" },
          },
          {
            title: { zh: "企業整合", en: "ENTERPRISE INTEGRATION" },
            body: {
              zh: "ISA-95 L3 製造執行層與 L4 企業管理層（ERP、PLM）長期割裂，手工對賬與離線報表造成決策滯後。L3↔L4 雙向數據流架構整合 ERP、PLM、AMHS/MCS、LIMS、FMCS，以 OPC UA 與 SECS-GEM 統一接入。",
              en: "ISA-95 L3 and L4 (ERP, PLM) have long been siloed, causing decision lag via manual reconciliation and offline reports. Bidirectional L3↔L4 data-flow integrates ERP, PLM, AMHS/MCS, LIMS, and FMCS via OPC UA and SECS-GEM.",
            },
            tag: { zh: "ISA-95 L3↔L4 · OPC UA", en: "ISA-95 L3↔L4 · OPC UA" },
          },
        ],
      },
    },
    {
      heading: { zh: "8 大工藝設備 × 前沿 AI 對標", en: "Eight Process Tools × Frontier AI" },
      kicker: "// SOL.05 · TOOL × AI MATRIX",
      figure: {
        src: "/assets/images/solutions-ai-matrix.webp",
        alt: { zh: "8 大工藝設備 × AI 對標矩陣示意底版", en: "Eight process tools × AI matrix plate" },
      },
      block: {
        kind: "cards",
        items: [
          {
            title: { zh: "01 光刻機", en: "01 LITHOGRAPHY SCANNER" },
            body: {
              zh: "LithoDreamer 生成式計算光刻直接產生抗蝕劑輪廓與 OPC 修正候選，把逐光罩 rigorous 模擬迭代壓縮為生成式預演；可解釋圖注意力網路（8 頭 GAT）在曝光前完成佈局熱點預測，記憶體佔用較影像法節省 5–12×。決策點從 AEI 量測回饋前移到曝光之前，生成結果用於配方候選與風險預演，不取代量測真值。",
              en: "LithoDreamer generative computational lithography emits resist contours and OPC correction candidates directly, compressing per-mask rigorous simulation loops into generative previews. An explainable 8-head graph attention network predicts layout hotspots before exposure at 5–12× lower memory than image-based methods. The decision point moves ahead of AEI metrology — generated results nominate recipes and preview risk, never replacing metrology ground truth.",
            },
            tag: { zh: "LithoDreamer · GAT 5–12×", en: "LithoDreamer · GAT 5–12×" },
          },
          {
            title: { zh: "02 蝕刻機", en: "02 PLASMA ETCH" },
            body: {
              zh: "時序 FDC 以 RNN 建模腔體漂移，並以聯邦學習跨腔體、跨廠共享模型而不外送原始 trace：良率根因命中約 92%（28–3nm 節點）、缺陷逃逸率下降 15%。腔體同步映射至 NVIDIA Omniverse 數字孿生，配方 what-if 先在虛擬腔體跑過一遍再下發。",
              en: "Time-series FDC models chamber drift with an RNN; federated learning shares models across chambers and fabs without exporting raw traces — ~92% yield root-cause hit rate at 28–3nm and a 15% drop in defect escape. Chambers mirror into an NVIDIA Omniverse digital twin, where recipe what-ifs run virtually before release.",
            },
            tag: { zh: "FDC RNN · 92% · 逃逸 −15%", en: "FDC RNN · 92% · ESCAPE −15%" },
          },
          {
            title: { zh: "03 薄膜沉積", en: "03 THIN-FILM DEPOSITION" },
            body: {
              zh: "金屬薄膜沉積品質直接決定互連壽命：貝氏 PINN 以 Korhonen 應力擴散方程求解電遷移，輸出帶不確定性量化的壽命分佈而非單點值；2.5D／TSV 結構以等效模型搭配 PSO+SA 協同優化，溫度 MAE 0.35%、阻抗誤差 3.97%。互連可靠度風險在物理仿真層先行篩選，再回饋沉積配方窗口。",
              en: "Metal film quality sets interconnect lifetime. A Bayesian PINN solves electromigration on the Korhonen stress-diffusion PDE, returning lifetime distributions with quantified uncertainty rather than point estimates; 2.5D/TSV structures are co-optimised via equivalent modelling with PSO+SA at 0.35% temperature MAE and 3.97% impedance error. Interconnect reliability risk is screened inside the simulation layer first, then fed back into the deposition recipe window.",
            },
            tag: { zh: "貝氏 PINN · MAE 0.35%", en: "BAYESIAN PINN · MAE 0.35%" },
          },
          {
            title: { zh: "04 擴散與熱處理", en: "04 DIFFUSION & THERMAL" },
            body: {
              zh: "爐管與 RTP 的溫場以 DeepONet + KAN 算子學習建立物理仿真代理，GMRES 加速求解：場預測 MAPE 0.035%，訓練成本降低 62×、記憶體降低 31×。原本以小時計的爐管熱模擬變成秒級 what-if，晶舟溫度梯度即時映射進數字孿生，配方預補償在裝爐之前完成。",
              en: "Furnace and RTP thermal fields run on a DeepONet + KAN operator-learning physics surrogate with GMRES acceleration: 0.035% field MAPE, 62× lower training cost, 31× lower memory. Hour-scale furnace simulation becomes second-scale what-if; boat temperature gradients stream into the digital twin and recipe pre-compensation lands before load.",
            },
            tag: { zh: "DeepONet+KAN · MAPE 0.035%", en: "DeepONet+KAN · MAPE 0.035%" },
          },
          {
            title: { zh: "05 離子注入機", en: "05 ION IMPLANTATION" },
            body: {
              zh: "注入劑量與能量的微小偏移直接映射到 Vt 與 Vmin 分佈。XGBoost + PCA 建立參數—良率模型，閾值可調以在 overkill 與 underkill 之間定點；共形分位數回歸搭配 CatBoost 給出約 90% 覆蓋保證的 Vmin 離群篩選，表現優於 DPAT。晶圓 disposition 從經驗判斷變成有統計保證的決策。",
              en: "Small dose and energy excursions map straight into Vt and Vmin distributions. XGBoost with PCA builds the parameter-to-yield model with a tunable threshold that fixes the overkill/underkill trade-off explicitly; conformal quantile regression over CatBoost delivers Vmin outlier screening with ~90% coverage guarantee, outperforming DPAT. Wafer disposition becomes a statistically guaranteed decision.",
            },
            tag: { zh: "XGBoost · 共形 90% 覆蓋", en: "XGBOOST · CONFORMAL 90%" },
          },
          {
            title: { zh: "06 化學機械研磨 CMP", en: "06 CMP" },
            body: {
              zh: "研磨不均是位置與時間的耦合問題：引入雙路徑時空模型（3D Shifted-Window MSA Transformer，動態熱點預測基準優於 2D 與 3D CNN）的同源架構，在 wafer 座標 × 時間軸上建模 dishing／erosion 熱點。研磨墊、漿料與研磨頭在數字孿生中維持耗材壽命模型，換件時機由預測驅動而非固定週期。",
              en: "Planarization non-uniformity couples position and time: the same dual-path spatio-temporal architecture (a 3D shifted-window MSA Transformer whose dynamic-hotspot benchmarks beat 2D and 3D CNNs) is transferred to model dishing and erosion hotspots across wafer coordinates and time. Pad, slurry, and head consumables carry lifetime models in the digital twin — replacement is prediction-driven, not calendar-driven.",
            },
            tag: { zh: "3D SW-MSA · 耗材孿生", en: "3D SW-MSA · CONSUMABLE TWIN" },
          },
          {
            title: { zh: "07 濕法清洗", en: "07 WET CLEAN" },
            body: {
              zh: "清洗段是顆粒與殘留缺陷的主要來源與攔截點，稀有缺陷圖樣的樣本天生不足。兩階段 G2LGAN 增強搭配 MobileNetV2 的晶圓圖（wafer-map）缺陷分類，準確率 98.39%、F1 93.01%，模型輕量可部署在清洗後檢測的機台側邊緣節點；ResNet34 + 回聲狀態網路作為抗雜訊備援，σ=0.1 雜訊下仍維持 87.30%。",
              en: "Wet clean is where particle and residue defects originate and get intercepted, and rare defect classes are inherently under-sampled. Two-stage G2LGAN augmentation with a MobileNetV2 wafer-map defect classifier reaches 98.39% accuracy and 93.01% F1 — light enough to deploy on tool-side edge nodes at post-clean inspection; a ResNet34 + echo-state-network path holds 87.30% under σ=0.1 noise as the noise-robust fallback.",
            },
            tag: { zh: "G2LGAN 98.39% · F1 93.01%", en: "G2LGAN 98.39% · F1 93.01%" },
          },
          {
            title: { zh: "08 量測與檢測", en: "08 METROLOGY & INSPECTION" },
            body: {
              zh: "新缺陷模式出現時，標註樣本永遠來不及累積。ViT（DINOv2）半監督分類在每類少於 15 張 SEM 影像的條件下仍達 90% 以上準確率；e-Beam 複審以深度學習影像分類取得 3 倍速度，已在 2nm／GAA 節點導入；WAT／CP 段以 GPU 即時適應性測試部署，Blackwell 世代量產環境測試時間縮短 25%。",
              en: "When a new defect mode appears, labelled samples never accumulate in time. A semi-supervised ViT (DINOv2) classifier holds above 90% accuracy with fewer than 15 SEM images per class; deep-learning e-beam review runs 3× faster and is already deployed at 2nm/GAA; at WAT/CP, GPU-resident adaptive test cuts production test time by 25% on Blackwell-generation hardware.",
            },
            tag: { zh: "ViT <15 張 · e-Beam 3×", en: "ViT <15 IMAGES · E-BEAM 3×" },
          },
        ],
      },
    },
    {
      heading: { zh: "成果與承諾", en: "Outcomes & SLA" },
      kicker: "// SOL.04 · OUTCOMES & SLA",
      figure: {
        src: "/assets/images/solutions-uniformity-ab.webp",
        alt: { zh: "導入 AI 製程控制前後的 300mm 晶圓膜厚均勻性對比熱圖", en: "300mm wafer film-thickness uniformity heatmaps before and after AI process control" },
      },
      block: {
        kind: "stats",
        items: [
          {
            value: "≤ 4hr",
            label: { zh: "DR RTO", en: "DR RTO" },
            sub: { zh: "關鍵系統 · 溫備援跨區域", en: "Critical systems · cross-region warm standby" },
          },
          {
            value: "≤ 15min",
            label: { zh: "DR RPO", en: "DR RPO" },
            sub: { zh: "異步複製 · 數據損失上限", en: "Async replication · data-loss ceiling" },
          },
          {
            value: "≥ 95%",
            label: { zh: "系統 SLO", en: "System SLO" },
            sub: { zh: "全系統可用性 · SOC 24×7 監控", en: "Full-system availability · SOC 24×7 monitoring" },
          },
          {
            value: "≥ 90%",
            label: { zh: "良率目標", en: "Yield Target" },
            sub: { zh: "SPC/YMS 閉環 · APC R2R+FDC", en: "SPC/YMS loop · APC R2R+FDC" },
          },
          {
            value: "8 Gate",
            label: { zh: "交付管控", en: "Delivery Governance" },
            sub: { zh: "四階段 · RACI 唯一 A · 三級升級", en: "4 phases · single RACI A · 3-level escalation" },
          },
          {
            value: "100%",
            label: { zh: "模板歸檔", en: "Template Archive" },
            sub: { zh: "跨廠複製就緒 · 知識資產保全", en: "Cross-fab replication ready · knowledge-asset preservation" },
          },
          {
            value: "8/8",
            label: { zh: "工藝設備 AI 覆蓋", en: "Tool-Level AI Coverage" },
            sub: { zh: "每台機台對標 2024–2026 年前沿模型", en: "Every tool matched to a 2024–2026 frontier model" },
          },
        ],
      },
    },
    {
      heading: { zh: "六層架構解決框架", en: "Six-Layer Solution Framework" },
      kicker: "// SOL.02 · SOLUTION FRAMEWORK",
      block: {
        kind: "defs",
        items: [
          {
            term: { zh: "L1 輸入層", en: "L1 Input Layer" },
            desc: {
              zh: "異質機台協議分歧，訊號孤立，無法統一進入數據管道。8 大工藝機台 SECS-GEM/GEM300 接入、OPC UA 廠務整合與邊緣預處理節點實現協議統一輸出。",
              en: "Heterogeneous equipment protocols isolate signals from the data pipeline. 8 process tool types via SECS-GEM/GEM300, OPC UA facility integration, and edge pre-processing nodes deliver unified protocol output.",
            },
            tag: { zh: "協議統一輸出", en: "Unified protocol output" },
          },
          {
            term: { zh: "L2 數據層", en: "L2 Data Layer" },
            desc: {
              zh: "高頻設備波形數據量大、時序複雜，傳統資料庫無法支撐 AI 特徵工程與 EDA 分析。Historian 時序歸檔、Lakehouse EDA 高頻採集與 NVMe 數據湖構成結構化數據管道。",
              en: "High-frequency waveform volume and time-series complexity exceed traditional DB capacity for AI feature engineering and EDA. Historian, Lakehouse EDA ingestion, and NVMe data lake form a structured pipeline.",
            },
            tag: { zh: "NVMe 結構化數據湖", en: "Structured NVMe data lake" },
          },
          {
            term: { zh: "L3 算力層", en: "L3 Compute Layer" },
            desc: {
              zh: "AI 訓練與即時推理需要超算級算力，普通伺服器集群無法支撐 Digital Twin 與 Agentic RAG 同時運行。3 × GB300 NVL72 液冷 AI Fabric、4 × HGX B300 與 Quantum-X800 800Gb/s XDR 全互聯解決此問題。",
              en: "AI training and real-time inference require supercomputing-grade density standard clusters cannot sustain for Digital Twin and Agentic RAG concurrently. 3 × GB300 NVL72 liquid-cooled AI Fabric, 4 × HGX B300, and Quantum-X800 800Gb/s XDR full mesh address this.",
            },
            tag: { zh: "AI Fabric 決策算力", en: "AI Fabric decision compute" },
          },
          {
            term: { zh: "L4 應用層", en: "L4 Application Layer" },
            desc: {
              zh: "製程知識分散在人腦與 Excel，機台異常後靠工程師人工研判，決策閉環耗時且無法規模化。FAB300 HVM MES 整合 Agentic RAG/LLM 推理與 NVIDIA Omniverse Digital Twin，實現自動決策閉環。",
              en: "Process knowledge is fragmented across engineers and spreadsheets; post-alarm diagnosis is manual and unscalable. FAB300 HVM MES with Agentic RAG/LLM reasoning and NVIDIA Omniverse Digital Twin closes the automated decision loop.",
            },
            tag: { zh: "HVM MES 自動決策", en: "HVM MES automated decisions" },
          },
          {
            term: { zh: "L5 治理層", en: "L5 Governance Layer" },
            desc: {
              zh: "OT 與 IT 網絡邊界模糊，合規要求多軌並行，APT 攻擊與內部威脅難以統一可視化與響應。SOC 24×7 SIEM/SOAR 加 OT 入侵偵測，對齊 IEC 62443 / SEMI E187 / 等保 2.0 三級合規底座。",
              en: "OT/IT boundaries are blurring; multi-track compliance and APT threats lack unified visibility and automated response. SOC 24×7 SIEM/SOAR with OT intrusion detection, aligned to IEC 62443 / SEMI E187 / MLPS 2.0 Level 3.",
            },
            tag: { zh: "IEC 62443 雙域合規", en: "IEC 62443 dual-domain compliance" },
          },
          {
            term: { zh: "L6 備援層", en: "L6 Resilience Layer" },
            desc: {
              zh: "晶圓廠停機成本極高，單點故障或區域性災難需要架構級保障而非事後補救。跨區域溫備援、異步複製與 SD-WAN 雙 ISP 確保 RTO ≤ 4hr / RPO ≤ 15min，DR 季度演練納入治理閉環。",
              en: "Extreme fab downtime cost from single-point failure or regional disaster requires architecture-level guarantees, not reactive fixes. Cross-region warm-standby, async replication, and SD-WAN dual-ISP deliver RTO ≤ 4hr / RPO ≤ 15min with quarterly DR drills in the governance cycle.",
            },
            tag: { zh: "RTO ≤ 4hr 業務連續", en: "RTO ≤ 4hr business continuity" },
          },
        ],
      },
    },
  ],
};
