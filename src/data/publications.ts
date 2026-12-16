export type PubCategory = 'flame' | 'infrared' | 'spectroscopy';

export interface Publication {
  id: string;
  year: number;
  title: string;
  authors: string[];
  venue: string;
  venueShort: string;
  volumePages: string;
  doi: string;
  category: PubCategory;
  tagEn: string;
  tagZh: string;
  highlightEn: string;
  highlightZh: string;
  featured?: boolean;
  isReview?: boolean;
  bibtex: string;
}

export interface Patent {
  id: string;
  year: number;
  status: 'granted' | 'published';
  number: string;
  titleZh: string;
  titleEn: string;
  inventorsZh: string;
  inventorsEn: string;
  applicantZh: string;
  applicantEn: string;
  date: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: 'wo-2026-ijhmt-sakn',
    year: 2026,
    title:
      'Physics-informed state-adaptive KalmanNet for online three-dimensional flame thermometry from light field imaging in confined combustors',
    authors: ['Yuzheng Wo', 'Zhitian Niu*', 'Zeyu Zhu', 'Yatao Ren', 'Ming Kong*', 'Hong Qi'],
    venue: 'International Journal of Heat and Mass Transfer',
    venueShort: 'IJHMT',
    volumePages: '271 (2026) 129510',
    doi: '10.1016/j.ijheatmasstransfer.2026.129510',
    category: 'flame',
    tagEn: '3D Flame · Physics-AI',
    tagZh: '三维火焰 · 物理引导 AI',
    highlightEn:
      'Embeds two GRU subnetworks inside Kalman recursion with wall-BRDF and window-transmittance physics, achieving 0.0138 mean NRMSE at ~21 ms/step with voxel-wise uncertainty maps.',
    highlightZh:
      '将壁面 BRDF 与石英窗透射物理模型融入状态自适应 KalmanNet，实现约 21 ms/步的在线三维火焰测温与体素级不确定度输出。',
    featured: true,
    bibtex: `@article{wo2026sakn,
  title = {Physics-informed state-adaptive KalmanNet for online three-dimensional flame thermometry from light field imaging in confined combustors},
  author = {Wo, Yuzheng and Niu, Zhitian and Zhu, Zeyu and Ren, Yatao and Kong, Ming and Qi, Hong},
  journal = {International Journal of Heat and Mass Transfer},
  volume = {271},
  pages = {129510},
  year = {2026},
  doi = {10.1016/j.ijheatmasstransfer.2026.129510}
}`,
  },
  {
    id: 'niu-2026-tgrs-blackbody',
    year: 2026,
    title:
      'An Effective Temperature-Dependent Source Term Decoupling Method for Spaceborne Blackbody Infrared Radiative Properties Correction',
    authors: [
      'Zhitian Niu',
      'Haojie Zhang',
      'Jian Song',
      'Jingjing Zhou',
      'Ming Kong',
      'Ruiheng Sima',
      'Xiaopeng Hao',
    ],
    venue: 'IEEE Transactions on Geoscience and Remote Sensing',
    venueShort: 'IEEE TGRS',
    volumePages: 'Vol. 64 (2026) 4504318',
    doi: '10.1109/TGRS.2026.3706707',
    category: 'infrared',
    tagEn: 'Spaceborne IR Calibration',
    tagZh: '星载黑体红外定标',
    highlightEn:
      'Proposes Source-Term Decoupling based on Radiation Distribution Factor (SD-RDF), boosting non-isothermal blackbody emissivity correction accuracy 4–8× with errors under 0.04% across 8–16 μm.',
    highlightZh:
      '提出基于辐射分布因子的温变源项解耦方法（SD-RDF），在 8–16 μm 波段将非等温星载黑体发射率校正精度提升 4–8 倍，误差控制在 0.04% 以内。',
    featured: true,
    bibtex: `@article{niu2026sdrdf,
  title = {An Effective Temperature-Dependent Source Term Decoupling Method for Spaceborne Blackbody Infrared Radiative Properties Correction},
  author = {Niu, Zhitian and Zhang, Haojie and Song, Jian and Zhou, Jingjing and Kong, Ming and Sima, Ruiheng and Hao, Xiaopeng},
  journal = {IEEE Transactions on Geoscience and Remote Sensing},
  volume = {64},
  pages = {4504318},
  year = {2026},
  doi = {10.1109/TGRS.2026.3706707}
}`,
  },
  {
    id: 'wo-2026-measurement-surkf',
    year: 2026,
    title:
      'A smoothness-constrained updating recursive Kalman filter technique for real-time light-field tomography of 3D flame temperature field',
    authors: ['Yuzheng Wo', 'Zhitian Niu*', 'Yatao Ren', 'Shiling Wang', 'Ming Kong*', 'Hong Qi'],
    venue: 'Measurement',
    venueShort: 'Measurement',
    volumePages: '257 (2026) 118962',
    doi: '10.1016/j.measurement.2025.118962',
    category: 'flame',
    tagEn: 'Real-Time Light Field',
    tagZh: '实时光场层析',
    highlightEn:
      'Couples light-field radiation tensor decomposition, Tikhonov spatial smoothness, and recursive least-squares state updates — 85.7% more accurate than classical Kalman filtering on dynamic flames.',
    highlightZh:
      '结合光场辐射张量分解、Tikhonov 空间平滑约束与递推最小二乘在线更新，在动态三维火焰重构中较传统卡尔曼滤波精度提升 85.7%。',
    featured: true,
    bibtex: `@article{wo2026surkf,
  title = {A smoothness-constrained updating recursive Kalman filter technique for real-time light-field tomography of 3D flame temperature field},
  author = {Wo, Yuzheng and Niu, Zhitian and Ren, Yatao and Wang, Shiling and Kong, Ming and Qi, Hong},
  journal = {Measurement},
  volume = {257},
  pages = {118962},
  year = {2026},
  doi = {10.1016/j.measurement.2025.118962}
}`,
  },
  {
    id: 'niu-2025-mst-review',
    year: 2025,
    title:
      'A review on the latest development of light field imaging in flow field and temperature field measurement',
    authors: [
      'Zhitian Niu',
      'Qianwen Wang',
      'Yatao Ren',
      'Mingjian He',
      'Baohai Gao',
      'Zhihao Li',
      'Hong Qi*',
      'Biao Zhang*',
    ],
    venue: 'Measurement Science and Technology',
    venueShort: 'Meas. Sci. Technol.',
    volumePages: '36 (2025) 092002 (Topical Review)',
    doi: '10.1088/1361-6501/adfaf9',
    category: 'flame',
    tagEn: 'Topical Review',
    tagZh: '特邀综述',
    highlightEn:
      'Comprehensive 25-page topical review charting single-camera plenoptic imaging across 3D flow PIV, bubble tracking, and volumetric flame thermometry.',
    highlightZh:
      '系统综述光场成像在三维流场测速、气泡追踪与燃烧温度场层析测量中的最新进展与工程挑战。',
    featured: true,
    isReview: true,
    bibtex: `@article{niu2025lfreview,
  title = {A review on the latest development of light field imaging in flow field and temperature field measurement},
  author = {Niu, Zhitian and Wang, Qianwen and Ren, Yatao and He, Mingjian and Gao, Baohai and Li, Zhihao and Qi, Hong and Zhang, Biao},
  journal = {Measurement Science and Technology},
  volume = {36},
  pages = {092002},
  year = {2025},
  doi = {10.1088/1361-6501/adfaf9}
}`,
  },
  {
    id: 'niu-2025-measurement-kmap',
    year: 2025,
    title:
      'A superior single-exposure light field thermometry framework for confined space 3D flame with wall radiation',
    authors: ['Zhitian Niu', 'Ming Kong*', 'Baohai Gao*', 'Yatao Ren', 'Hong Qi'],
    venue: 'Measurement',
    venueShort: 'Measurement',
    volumePages: '247 (2025) 116772',
    doi: '10.1016/j.measurement.2025.116772',
    category: 'flame',
    tagEn: 'Confined Combustor',
    tagZh: '限域空间火焰',
    highlightEn:
      'Combines null-collision backward Monte Carlo simulation (NCBMC-LFI) with kernel MAP inversion, achieving 1.9 K average deviation at 10% of classical compute cost.',
    highlightZh:
      '融合零碰撞反向蒙特卡洛正演与核贝叶斯反演（K-MAP），在限域火焰实验验证中将计算耗时缩短至传统方法的 10%。',
    bibtex: `@article{niu2025kmap,
  title = {A superior single-exposure light field thermometry framework for confined space 3D flame with wall radiation},
  author = {Niu, Zhitian and Kong, Ming and Gao, Baohai and Ren, Yatao and Qi, Hong},
  journal = {Measurement},
  volume = {247},
  pages = {116772},
  year = {2025},
  doi = {10.1016/j.measurement.2025.116772}
}`,
  },
  {
    id: 'niu-2024-cnf-tads',
    year: 2024,
    title:
      'Nonlinear deflection tomography of inhomogeneous flame temperature and concentration based on topology evolution with prior smoothing',
    authors: [
      'Zhi-Tian Niu',
      'Hong Qi*',
      'Si Zheng',
      'Ya-Tao Ren*',
      'Ming-Jian He',
      'Fei Wang',
      'Wen-Jun Sun',
    ],
    venue: 'Combustion and Flame',
    venueShort: 'Combust. Flame',
    volumePages: '263 (2024) 113398',
    doi: '10.1016/j.combustflame.2024.113398',
    category: 'spectroscopy',
    tagEn: 'Deflection Tomography',
    tagZh: '激光偏折层析',
    highlightEn:
      'Accounts for inhomogeneous refractive-index beam bending with topology evolution and multi-prior regularization for simultaneous temperature and H2O imaging.',
    highlightZh:
      '针对非均匀火焰折射率引起的激光偏折问题，耦合拓扑演化与多先验约束实现温度与水蒸气浓度同步定量成像。',
    bibtex: `@article{niu2024cnf,
  title = {Nonlinear deflection tomography of inhomogeneous flame temperature and concentration based on topology evolution with prior smoothing},
  author = {Niu, Zhi-Tian and Qi, Hong and Zheng, Si and Ren, Ya-Tao and He, Ming-Jian and Wang, Fei and Sun, Wen-Jun},
  journal = {Combustion and Flame},
  volume = {263},
  pages = {113398},
  year = {2024},
  doi = {10.1016/j.combustflame.2024.113398}
}`,
  },
  {
    id: 'niu-2024-fuel-mtads',
    year: 2024,
    title:
      'Nonlinear multispectral tomographic absorption deflection spectroscopy based on Bayesian estimation for spatially resolved multiparameter measurement in methane flame exhaust',
    authors: ['Zhitian Niu', 'Hong Qi*', 'Zeyu Zhu', 'Yatao Ren*', 'Mingjian He', 'Baohai Gao'],
    venue: 'Fuel',
    venueShort: 'Fuel',
    volumePages: '357 (2024) 129981',
    doi: '10.1016/j.fuel.2023.129981',
    category: 'spectroscopy',
    tagEn: 'Bayesian Spectroscopy',
    tagZh: '多光谱贝叶斯反演',
    highlightEn:
      'Introduces Bayesian MAP estimation with CFD & diffusion priors for multispectral absorption-deflection tomography under sparse optical access.',
    highlightZh:
      '在稀疏光路条件下引入多光谱吸收偏折与贝叶斯 MAP 估计，提升甲烷扩散火焰多参数场重建稳健性。',
    bibtex: `@article{niu2024fuel,
  title = {Nonlinear multispectral tomographic absorption deflection spectroscopy based on Bayesian estimation for spatially resolved multiparameter measurement in methane flame exhaust},
  author = {Niu, Zhitian and Qi, Hong and Zhu, Zeyu and Ren, Yatao and He, Mingjian and Gao, Baohai},
  journal = {Fuel},
  volume = {357},
  pages = {129981},
  year = {2024},
  doi = {10.1016/j.fuel.2023.129981}
}`,
  },
  {
    id: 'niu-2024-scts-cnnlstm',
    year: 2024,
    title:
      'Efficient and robust CNN-LSTM prediction of flame temperature aided light field online tomography',
    authors: ['ZhiTian Niu', 'Hong Qi*', 'AnTai Sun', 'YaTao Ren', 'MingJian He', 'BaoHai Gao'],
    venue: 'Science China Technological Sciences',
    venueShort: 'Sci. China Tech. Sci.',
    volumePages: '67 (2024) 271–284',
    doi: '10.1007/s11431-023-2466-7',
    category: 'flame',
    tagEn: 'Online Prediction',
    tagZh: '时空深度学习预测',
    highlightEn:
      'Couples 3D CNN spatial encoding with LSTM sequence modeling to forecast three future instants of turbulent flame temperature fields online.',
    highlightZh:
      '构建 CNN-LSTM 融合模型，利用历史辐射时序特征在线预测动态燃烧火焰未来多步三维温度分布。',
    bibtex: `@article{niu2024scts,
  title = {Efficient and robust CNN-LSTM prediction of flame temperature aided light field online tomography},
  author = {Niu, ZhiTian and Qi, Hong and Sun, AnTai and Ren, YaTao and He, MingJian and Gao, BaoHai},
  journal = {Science China Technological Sciences},
  volume = {67},
  number = {1},
  pages = {271--284},
  year = {2024},
  doi = {10.1007/s11431-023-2466-7}
}`,
  },
  {
    id: 'niu-2023-ijhmt-wall',
    year: 2023,
    title:
      'Three-dimensional inhomogeneous temperature tomography of confined-space flame coupled with wall radiation effect by instantaneous light field',
    authors: [
      'Zhitian Niu',
      'Hong Qi*',
      'Baohai Gao',
      'Linyang Wei',
      'Yatao Ren',
      'Mingjian He*',
      'Fei Wang',
    ],
    venue: 'International Journal of Heat and Mass Transfer',
    venueShort: 'IJHMT',
    volumePages: '211 (2023) 124282',
    doi: '10.1016/j.ijheatmasstransfer.2023.124282',
    category: 'flame',
    tagEn: 'Wall Radiation Physics',
    tagZh: '壁面辐射耦合',
    highlightEn:
      'Develops a backward Monte Carlo radiation distribution factor model capturing wall reflection, attenuation, and limited-window optics in confined chambers.',
    highlightZh:
      '建立基于反向蒙特卡洛辐射分布因子的限域燃烧室光场正演与自适应阈值正则化反演框架。',
    bibtex: `@article{niu2023ijhmt,
  title = {Three-dimensional inhomogeneous temperature tomography of confined-space flame coupled with wall radiation effect by instantaneous light field},
  author = {Niu, Zhitian and Qi, Hong and Gao, Baohai and Wei, Linyang and Ren, Yatao and He, Mingjian and Wang, Fei},
  journal = {International Journal of Heat and Mass Transfer},
  volume = {211},
  pages = {124282},
  year = {2023},
  doi = {10.1016/j.ijheatmasstransfer.2023.124282}
}`,
  },
  {
    id: 'niu-2022-ichmt-lfcnr',
    year: 2022,
    title:
      'Three-dimensional rapid visualization of flame temperature field via compression and noise reduction of light field imaging',
    authors: [
      'Zhi-Tian Niu',
      'Hong Qi*',
      'Jing-Wen Shi',
      'Ya-Tao Ren',
      'Ming-Jian He*',
      'Wu Zhou',
    ],
    venue: 'International Communications in Heat and Mass Transfer',
    venueShort: 'ICHMT',
    volumePages: '137 (2022) 106270',
    doi: '10.1016/j.icheatmasstransfer.2022.106270',
    category: 'flame',
    tagEn: 'Fast LF Compression',
    tagZh: '光场压缩降噪',
    highlightEn:
      'Separates plenoptic signal and noise subspaces (LFCNR-PS), cutting 3D flame reconstruction time to 10% while improving temperature accuracy by ~20%.',
    highlightZh:
      '提出光场压缩降噪与先验平滑算法（LFCNR-PS），将三维火焰温度重构精度提升约 20%、耗时降至 10%。',
    bibtex: `@article{niu2022ichmt,
  title = {Three-dimensional rapid visualization of flame temperature field via compression and noise reduction of light field imaging},
  author = {Niu, Zhi-Tian and Qi, Hong and Shi, Jing-Wen and Ren, Ya-Tao and He, Ming-Jian and Zhou, Wu},
  journal = {International Communications in Heat and Mass Transfer},
  volume = {137},
  pages = {106270},
  year = {2022},
  doi = {10.1016/j.icheatmasstransfer.2022.106270}
}`,
  },
  {
    id: 'niu-2022-ijts-porous',
    year: 2022,
    title: 'Real-time reconstruction of thermal boundary condition of porous media via temperature sequence',
    authors: ['Zhi-Tian Niu', 'Hong Qi*', 'Yu-Kun Ji', 'Shuang Wen', 'Ya-Tao Ren', 'Ming-Jian He'],
    venue: 'International Journal of Thermal Sciences',
    venueShort: 'IJTS',
    volumePages: '177 (2022) 107570',
    doi: '10.1016/j.ijthermalsci.2022.107570',
    category: 'infrared',
    tagEn: 'Inverse Heat Transfer',
    tagZh: '多孔介质热边界反演',
    highlightEn:
      'Reconstructs time-varying boundary heat flux of metallic porous media in real time via coupled Kalman filter and recursive least-squares estimation.',
    highlightZh:
      '结合有限体积法、离散坐标法与 KF-RLSE 在线滤波，实现多孔介质时变热流边界的实时反演。',
    bibtex: `@article{niu2022ijts,
  title = {Real-time reconstruction of thermal boundary condition of porous media via temperature sequence},
  author = {Niu, Zhi-Tian and Qi, Hong and Ji, Yu-Kun and Wen, Shuang and Ren, Ya-Tao and He, Ming-Jian},
  journal = {International Journal of Thermal Sciences},
  volume = {177},
  pages = {107570},
  year = {2022},
  doi = {10.1016/j.ijthermalsci.2022.107570}
}`,
  },
  {
    id: 'niu-2022-ate-levelset',
    year: 2022,
    title:
      'A novel parametric level set method coupled with Tikhonov regularization for tomographic laser absorption reconstruction',
    authors: ['Zhi-Tian Niu', 'Hong Qi*', 'Ze-Yu Zhu', 'Ke-Fu Li', 'Ya-Tao Ren', 'Ming-Jian He'],
    venue: 'Applied Thermal Engineering',
    venueShort: 'Appl. Therm. Eng.',
    volumePages: '201 (2022) 117819',
    doi: '10.1016/j.applthermaleng.2021.117819',
    category: 'spectroscopy',
    tagEn: 'Laser Absorption',
    tagZh: '激光吸收层析',
    highlightEn:
      'Combines Gaussian parametric level sets with regularized Landweber inversion to recover sharp reaction-flow boundaries even under 10% sparse-sampling noise.',
    highlightZh:
      '将高斯参数化水平集与正则化 Landweber 算法结合，在 10% 稀疏采样噪声下清晰还原燃烧反应流边界。',
    bibtex: `@article{niu2022ate,
  title = {A novel parametric level set method coupled with Tikhonov regularization for tomographic laser absorption reconstruction},
  author = {Niu, Zhi-Tian and Qi, Hong and Zhu, Ze-Yu and Li, Ke-Fu and Ren, Ya-Tao and He, Ming-Jian},
  journal = {Applied Thermal Engineering},
  volume = {201},
  pages = {117819},
  year = {2022},
  doi = {10.1016/j.applthermaleng.2021.117819}
}`,
  },
];

export const PATENTS: Patent[] = [
  {
    id: 'pat-2025-cjlu-mla',
    year: 2025,
    status: 'published',
    number: 'CN 120558398 A',
    titleZh: '基于正则化卡尔曼滤波与微透镜阵列结合的三维火焰温度实时测量方法',
    titleEn:
      'Real-Time 3D Flame Temperature Measurement Method Coupling Regularized Kalman Filtering and Microlens Array Imaging',
    inventorsZh: '牛志田，沃宇峥，孔明，王胜南，邵旻',
    inventorsEn: 'Zhitian Niu, Yuzheng Wo, Ming Kong, Shengnan Wang, Min Shao',
    applicantZh: '中国计量大学',
    applicantEn: 'China Jiliang University',
    date: '2025-08-29',
  },
  {
    id: 'pat-2024-hit-multisource',
    year: 2024,
    status: 'granted',
    number: 'ZL 2024 1 0004980.6 (CN 117825328 B)',
    titleZh: '基于多源光协同的燃烧场多物理量场层析测量方法及装置',
    titleEn:
      'Multi-Source Optical Cooperative Tomographic Measurement Method and Apparatus for Multi-Physical Combustion Fields',
    inventorsZh: '何明键，牛志田，高包海，齐宏',
    inventorsEn: 'Mingjian He, Zhitian Niu, Baohai Gao, Hong Qi',
    applicantZh: '哈尔滨工业大学',
    applicantEn: 'Harbin Institute of Technology',
    date: '2024-11-22',
  },
];
