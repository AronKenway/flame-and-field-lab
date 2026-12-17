export interface ResearchPillar {
  id: string;
  code: string;
  accent: 'flame' | 'field' | 'gold';
  titleEn: string;
  titleZh: string;
  shortEn: string;
  shortZh: string;
  detailEn: string;
  detailZh: string;
  metricEn: string;
  metricZh: string;
  tagsEn: string[];
  tagsZh: string[];
}

export const RESEARCH_PILLARS: ResearchPillar[] = [
  {
    id: 'flame-tomography',
    code: '01 · FLAME',
    accent: 'flame',
    titleEn: '3D Flame Light-Field Tomography',
    titleZh: '三维火焰光场层析测温',
    shortEn:
      'A combustor usually has one viewing window, and its hot walls glow and reflect. Through that window, one light-field camera gives us a real-time “CT scan” of the 3D flame, with wall radiation built into the model.',
    shortZh:
      '燃烧室往往只留一扇观察窗，炽热的壁面还会自己发光、反光。我们隔着这扇窗，用一台光场相机给三维火焰拍“实时 CT”，并把壁面辐射算进模型。',
    detailEn:
      'Optical access to a combustor is limited, and the hot walls add their own emission and reflections to what the camera records: at a wall temperature of 1300 K, they can account for up to 60% of the measured radiation. We first model how light travels from flame to sensor with a null-collision backward Monte Carlo method (NCBMC-LFI), then track the temperature field step by step with a smoothness-constrained updating recursive Kalman filter (SURKF) and a physics-informed, state-adaptive KalmanNet (SAKN). In simulation, SAKN takes about 21 ms per step with a mean NRMSE of 0.0138, and its voxel-wise uncertainty maps show where the measurement is weakest, such as low-temperature and near-wall regions.',
    detailZh:
      '燃烧室的光学通道有限，炽热壁面的辐射和反射还会混进相机信号：壁温 1300 K 时，壁面贡献最高可占接收辐射的六成。我们先用零碰撞反向蒙特卡洛模型（NCBMC-LFI）把光从火焰到相机的传输过程算清楚，再用平滑约束更新的递推卡尔曼滤波（SURKF）和物理引导的状态自适应 KalmanNet（SAKN）逐步追踪温度场变化。数值仿真中，SAKN 每步约 21 ms，平均 NRMSE 为 0.0138，还能给出体素级不确定度，指出低温区、近壁区这些最难测准的位置。',
    metricEn: '~21 ms/step · NRMSE 0.0138 (simulated)',
    metricZh: '约 21 ms/步 · NRMSE 0.0138（仿真）',
    tagsEn: ['Light-Field Imaging', 'Physics-Informed AI', 'Confined Combustors'],
    tagsZh: ['光场成像', '物理引导 AI', '受限空间燃烧'],
  },
  {
    id: 'ir-calibration',
    code: '02 · INFRARED',
    accent: 'field',
    titleEn: 'Spaceborne Blackbody Infrared Calibration',
    titleZh: '星载黑体红外辐射定标',
    shortEn:
      'Infrared remote-sensing satellites carry an onboard blackbody as their reference. If its temperature is even slightly uneven, the reference drifts. We work out how far it drifts and correct for it.',
    shortZh:
      '红外遥感卫星靠星上的定标黑体当“标尺”。黑体内部只要有一点温度不均，这把尺子就会悄悄偏移。我们研究怎样把偏差算出来，再校回去。',
    detailEn:
      'An onboard calibration blackbody is hard to keep perfectly isothermal, and any temperature non-uniformity skews its spectral emissivity: as the non-uniformity grows from 50 to 150 mK, the relative emissivity error rises from about 0.03% to 0.11%. Our source-term decoupling method based on the radiation distribution factor (SD-RDF) separates the temperature-dependent emission term from cavity geometry and material properties, and uses it to choose the best reference temperature for a non-isothermal blackbody. In experiments, the corrected emissivity curves match an ideal isothermal blackbody across 8–16 μm, with measurement error within 0.04%, four to eight times more accurate than existing reference-temperature strategies.',
    detailZh:
      '星载定标黑体很难做到处处等温，而温度不均会让光谱发射率偏离理想值：温度不均匀度从 50 mK 增至 150 mK，发射率相对误差就从约 0.03% 升到 0.11%。我们提出基于辐射分布因子的温变源项解耦方法（SD-RDF），把与温度相关的辐射源项从腔体几何和材料属性中剥离出来，据此为非等温黑体选出最优参考温度。实验中，修正后的发射率曲线在 8–16 μm 波段与理想等温黑体高度一致，测量误差控制在 0.04% 以内，精度比现有参考温度策略高 4–8 倍。',
    metricEn: '4–8× more accurate · < 0.04% error',
    metricZh: '精度提升 4–8 倍 · 误差 < 0.04%',
    tagsEn: ['Spaceborne Blackbody', 'SD-RDF', 'Infrared Metrology'],
    tagsZh: ['星载黑体', 'SD-RDF 源项解耦', '红外计量'],
  },
  {
    id: 'the-team-tool',
    code: '03 · TOOLING',
    accent: 'gold',
    titleEn: 'The Team · Homegrown AI Research Workbench',
    titleZh: '奇迹小组（The Team）· 自研科研工作台',
    shortEn:
      'Tired of switching between AI chat tabs and logging into lab machines one by one, we built an open-source desktop workbench: several AI models in one window, one-click jobs on lab workstations, and results synced back through the lab NAS.',
    shortZh:
      '受够了在几个 AI 网页间来回切、再一台台远程登录算力机，我们干脆自己写了个开源桌面工作台：多个大模型同屏协作，算例一键派到实验室算力机，结果经 NAS 自动同步。',
    detailEn:
      'It grew out of our own daily research workflow. Claude, Gemini, and Codex work side by side on the same codebase, reading, editing, and reviewing one another’s changes. Long MATLAB or Python runs go to the local machine or the lab’s workstations (including GPU nodes), and results come back through the lab NAS. Built-in literature search queries academic databases and checks DOIs before anything gets cited. The project is open source on GitHub under the MIT License.',
    detailZh:
      '它是从组里每天的科研流程里长出来的：Claude、Gemini、Codex 在同一个界面里一起读代码、改代码、互相审阅；耗时的 MATLAB / Python 算例可以派到本机或实验室的几台算力机（含 GPU 工作站）上跑，结果经实验室 NAS 回传；内置文献检索直接调用学术数据库，引用前先核对 DOI。项目以 MIT 许可证在 GitHub 开源。',
    metricEn: 'MIT Open Source · Multi-Model · Lab Compute',
    metricZh: 'MIT 开源 · 多模型协同 · 实验室算力调度',
    tagsEn: ['Open Source', 'Multi-Model Collaboration', 'Lab Compute & NAS'],
    tagsZh: ['开源工具', '多模型协同', '算力与 NAS 调度'],
  },
];

export const LAB_GRANTS = [
  {
    code: 'LQN25E060001',
    nameEn: 'Zhejiang Provincial Natural Science Foundation of China',
    nameZh: '浙江省自然科学基金项目',
  },
  {
    code: '2024YW37',
    nameEn: 'Fundamental Research Funds for the Provincial Universities of Zhejiang',
    nameZh: '浙江省属高校基本科研业务费专项资金',
  },
] as const;
