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
    tagEn: '3D Flame · Physics-Informed AI',
    tagZh: '三维火焰 · 物理引导 AI',
    highlightEn:
      'Embeds two GRU subnetworks in the Kalman recursion and builds wall BRDF and window transmittance into the observation operator. In simulated leave-one-condition-out tests, mean NRMSE is 0.0138 (vs. 0.041 for SURKF and 0.172 for the classical Kalman filter) at about 21 ms per step, with voxel-wise uncertainty maps.',
    highlightZh:
      '把壁面 BRDF 与石英窗透射率写进观测算子，并在卡尔曼递推中嵌入两个 GRU 子网络，自适应估计体素级状态转移与噪声协方差。仿真留一工况交叉验证中，平均 NRMSE 为 0.0138（SURKF 为 0.041，经典卡尔曼滤波为 0.172），每步约 21 ms，并输出体素级不确定度。',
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
      'Proposes SD-RDF, a source-term decoupling method based on the radiation distribution factor that separates temperature-dependent emission from cavity geometry and material properties. For non-isothermal blackbodies, emissivity correction becomes four to eight times more accurate than with existing reference-temperature strategies, with measurement error within 0.04% over 8–16 μm.',
    highlightZh:
      '提出基于辐射分布因子的温变源项解耦方法（SD-RDF），把温度相关的辐射源项与腔体几何、材料属性分离。用于非等温星载黑体时，发射率校正精度比现有参考温度策略高 4–8 倍，8–16 μm 波段测量误差控制在 0.04% 以内。',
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
    tagEn: 'Real-Time LF Tomography',
    tagZh: '实时光场层析',
    highlightEn:
      'Builds flame-radiation tensor decomposition and Tikhonov regularization into the Kalman filter, and updates the state-transition matrix online by recursive least squares. In simulations with triangular and sinusoidal temperature variations, average relative errors are 3.60% and 2.60%, 85.7% lower than with the classical Kalman filter.',
    highlightZh:
      '把火焰辐射张量分解与 Tikhonov 正则化融入卡尔曼滤波，并用递推最小二乘在线更新状态转移矩阵。仿真中，三角波与正弦波两类动态工况的平均相对误差分别为 3.60% 和 2.60%，比经典卡尔曼滤波低 85.7%。',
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
    tagZh: '专题综述',
    highlightEn:
      'A 25-page topical review of light-field imaging in three measurement areas: flow fields (particle image velocimetry, bubble tracking, flame boundaries), temperature fields (non-intrusive 3D flame thermometry), and material inspection (small and deep structures). It closes with open challenges and future directions.',
    highlightZh:
      '25 页专题综述，梳理光场成像在三类测量中的最新进展：流场（粒子图像测速、气泡追踪、火焰边界）、温度场（非接触三维火焰测温）和材料检测（微小、深孔结构），并讨论现存挑战与研究方向。',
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
    tagEn: 'Confined-Space Flame',
    tagZh: '受限空间火焰',
    highlightEn:
      'Combines kernel-based maximum a posteriori (K-MAP) inversion with a null-collision backward Monte Carlo forward model (NCBMC-LFI) that accounts for wall radiation. Simulations reach a 1.9 K average deviation at high spatial resolution; on confined ethylene/air premixed flames, reconstruction takes about 10% of the computation time of classical methods.',
    highlightZh:
      '用零碰撞反向蒙特卡洛正演模型（NCBMC-LFI）计入壁面辐射，配合基于核函数的最大后验估计（K-MAP）反演。高空间分辨率仿真中平均偏差 1.9 K；在受限空间乙烯/空气预混火焰实验中，计算耗时约为传统方法的 10%。',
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
    tagEn: 'Absorption-Deflection Tomography',
    tagZh: '激光吸收偏折层析',
    highlightEn:
      'Models laser-beam bending caused by refractive-index gradients in inhomogeneous flames, and combines smoothness, non-negativity, and topological-shape priors to image temperature and water-vapor concentration simultaneously. Temperature NRMSE drops to about 15–30% of that of conventional tomographic absorption spectroscopy (TAS), with a proof of concept on methane diffusion flame data.',
    highlightZh:
      '考虑非均匀火焰折射率梯度造成的激光偏折，结合平滑、非负与拓扑形状等多重先验，同步重建温度与水蒸气浓度。温度成像的 NRMSE 降至传统吸收光谱层析（TAS）的约 15–30%，并用甲烷扩散火焰实验数据完成概念验证。',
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
    tagEn: 'Bayesian Multispectral Tomography',
    tagZh: '多光谱贝叶斯反演',
    highlightEn:
      'Adds spectral lines to make up for sparse optical access in nonlinear absorption-deflection tomography, and uses Bayesian MAP estimation with priors from experimental samples, CFD data, or diffusion-driven spatial smoothing. A proof of concept uses methane co-flow diffusion flame data.',
    highlightZh:
      '在光路稀疏的条件下增加谱线数量来扩充测量信息，并在贝叶斯最大后验（MAP）框架中引入实验样本、CFD 数据或扩散输运平滑等先验，提升温度与组分浓度重建的精度和稳健性；以甲烷伴流扩散火焰数据完成概念验证。',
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
    tagEn: 'Spatiotemporal Deep Learning',
    tagZh: '时空深度学习预测',
    highlightEn:
      'A CNN extracts 3D features from flame temperature fields and radiation images, and an LSTM uses the previous ten time steps to predict the 3D temperature field three steps ahead. On a chaos-driven synthetic flame dataset, the error stays around 1% under 5% measurement noise.',
    highlightZh:
      '用 CNN 提取火焰温度场与出射辐射图像的三维特征，再由 LSTM 根据前 10 个时刻的信息预测未来 3 个时刻的三维温度分布。在混沌模型驱动的仿真数据集上，5% 测量噪声下误差约 1%。',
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
    tagEn: 'Wall Radiation Effects',
    tagZh: '壁面辐射耦合',
    highlightEn:
      'Builds a light-field forward model for confined flames using backward Monte Carlo with radiation distribution factors, covering wall reflection, attenuation, scattering, and limited optical access. An adaptive threshold segmentation iterative regularization (ATSIR) method then reconstructs high- and low-temperature regions in two steps, about 40–55% more accurate than LSQR in simulation.',
    highlightZh:
      '基于辐射分布因子的反向蒙特卡洛方法，建立受限空间火焰的光场成像正演模型，计入壁面反射、辐射衰减、介质散射与有限光学通道；再用自适应阈值分割迭代正则化（ATSIR）方法分高、低温区两步重建，仿真中精度比 LSQR 高约 40–55%。',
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
    tagEn: 'LF Compression & Denoising',
    tagZh: '光场压缩降噪',
    highlightEn:
      'LFCNR separates the signal and noise subspaces of light-field data, improving 3D temperature accuracy by about 20% in one-tenth of the computation time. A prior-smoothing variant (LFCNR-PS) improves accuracy further and is demonstrated on ethylene diffusion flames.',
    highlightZh:
      '提出光场压缩降噪方法（LFCNR），分离光场数据中的信号子空间与噪声子空间，三维温度重建精度提升约 20%，计算时间缩短到原来的 10%；加入先验平滑的 LFCNR-PS 进一步提高精度，并在乙烯扩散火焰实验中完成验证。',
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
      'Couples a finite-volume and discrete-ordinates model of conduction and radiation in porous media with a Kalman filter and recursive least-squares estimator (KF-RLSE) to recover the time-varying boundary heat flux of porous NiCrAl, copper, and aluminum from short temperature sequences. In simulation, NRMSE stays below 0.2 for noise levels up to 0.3.',
    highlightZh:
      '基于有限体积法与离散坐标法建立多孔介质导热—辐射耦合模型，结合卡尔曼滤波与递推最小二乘估计（KF-RLSE），由短时温度序列实时反演 NiCrAl 多孔材料以及铜、铝的时变边界热流；仿真中噪声水平 0–0.3 时 NRMSE 低于 0.2。',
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
    tagEn: 'Laser Absorption Tomography',
    tagZh: '激光吸收层析',
    highlightEn:
      'Couples a Gaussian parametric level set with regularized Landweber iteration to recover the boundaries of reacting flows. Even with 10% random noise in sparsely sampled data, the temperature RMSE stays within 0.12 over 296–1600 K, about half the error of classical tomography methods.',
    highlightZh:
      '将高斯参数化水平集与正则化 Landweber 迭代结合，重建反应流的边界形貌。即使稀疏采样数据含 10% 随机噪声，296–1600 K 范围内温度均方根误差仍在 0.12 以内，约为经典层析方法的一半。',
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
