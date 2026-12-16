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
      'Taking a single-camera light-field "CT scan" of turbulent 3D flames inside confined combustors — coupling radiative physics with online KalmanNet filtering.',
    shortZh:
      '用单台光场相机给限域燃烧室里的三维火焰拍“实时 CT”，把壁面辐射物理模型塞进在线滤波与 KalmanNet 里。',
    detailEn:
      'Combustion chambers have tiny optical windows and intense wall reflections. We build backward Monte Carlo radiation distribution models (NCBMC-LFI) together with real-time solvers (SURKF and physics-informed SAKN) to recover dynamic 3D flame temperatures and voxel-wise uncertainty in ~21 ms per frame.',
    detailZh:
      '真实燃烧室光学窗口极小且存在复杂壁面反射。我们从零碰撞反向蒙特卡洛正演建模（NCBMC-LFI）出发，结合递推滤波（SURKF）与物理引导状态自适应 KalmanNet（SAKN），在约 21 ms/步内同步重建动态三维火焰温度场与体素级不确定度。',
    metricEn: '~21 ms/step · 0.0138 NRMSE',
    metricZh: '约 21 ms/步 · 0.0138 NRMSE',
    tagsEn: ['Light-Field Imaging', 'Physics-Informed AI', 'Confined Combustors'],
    tagsZh: ['光场成像', '物理引导 AI', '限域燃烧室'],
  },
  {
    id: 'ir-calibration',
    code: '02 · INFRARED',
    accent: 'field',
    titleEn: 'Spaceborne Infrared Radiative Calibration',
    titleZh: '星载黑体红外辐射定标',
    shortEn:
      'Keeping satellite infrared eyes honest: decoupling temperature gradients inside calibration blackbodies so spectral emissivity stays rock-solid across 8–16 μm.',
    shortZh:
      '替红外遥感卫星擦亮“温度标尺”：把星载定标黑体里的温变源项与几何材料解耦，让 8–16 μm 发射率校正稳准狠。',
    detailEn:
      'Onboard calibration blackbodies inevitably develop non-isothermal gradients in orbit. Our Source-Term Decoupling Radiation Distribution Factor (SD-RDF) method separates temperature-dependent emission from cavity geometry, improving non-isothermal emissivity correction accuracy by 4–8× with errors kept within 0.04%.',
    detailZh:
      '在轨星载黑体不可避免会出现非等温梯度，导致光谱发射率失真。我们提出基于辐射分布因子的温变源项解耦方法（SD-RDF），将发射率校正精度提升 4–8 倍，8–16 μm 波段测量误差控制在 0.04% 以内。',
    metricEn: '4–8× gain · < 0.04% error (8–16 μm)',
    metricZh: '精度提升 4–8 倍 · 误差 < 0.04%',
    tagsEn: ['Spaceborne Blackbody', 'SD-RDF', 'Infrared Metrology'],
    tagsZh: ['星载黑体', '源项解耦 RDF', '红外计量'],
  },
  {
    id: 'the-team-tool',
    code: '03 · TOOLING',
    accent: 'gold',
    titleEn: 'The Team · Homegrown AI Research Workbench',
    titleZh: '奇迹小组（The Team）· 自研科研工作台',
    shortEn:
      'We got tired of juggling browser tabs and lab GPU servers, so we built our own open-source multi-model desktop workbench with campus compute & NAS orchestration.',
    shortZh:
      '实在受够了来回切网页和手动登实验室算力机，干脆自己搓了个开源多模型科研桌面工作台，打通校内算力桥与 NAS 中转。',
    detailEn:
      'Built inside the lab for daily research workflows: orchestrate Claude, Gemini, and Codex side-by-side on real codebases, dispatch long-running MATLAB/Python simulations to local or campus GPU compute nodes, sync outputs through lab NAS, and query academic literature APIs in one place.',
    detailZh:
      '完全从小组真实科研痛点长出来的桌面工具：同屏协同调用 Claude / Gemini / Codex，一键把耗时 MATLAB/Python 算例派发到实验室多台 GPU 算力节点，自动经 NAS 同步数据，并内置学术文献检索引擎——已在 GitHub 开源共享。',
    metricEn: 'Open Source · Multi-Model + Campus GPU Bridge',
    metricZh: '开源自研 · 多模型协同 + 校内算力桥',
    tagsEn: ['Open Source', 'Multi-Agent', 'Campus GPU Cluster'],
    tagsZh: ['开源工具', '多模型协同', '校内算力集群'],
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
