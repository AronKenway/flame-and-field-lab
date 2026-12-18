// Papers (home page #publications, and /publications). As listed by the team (December 2026);
// DOIs checked against Crossref / OpenAlex. `cover`: first page of the paper, rendered from the
// PDF (public/papers/<id>.webp, see .prism-tmp/pubs/covers.py); papers without one are listed
// but not in the scrolling cover strip.
export type PaperKind = 'journal' | 'conference' | 'cn';

export interface Paper {
  id: string;
  kind: PaperKind;
  year: number;
  authors: string; // as published; * corresponding author, # equal contribution
  title: string;
  venue: string;
  cite: string; // volume (issue): pages / article number
  doi?: string;
  cover?: string;
}

const c = (id: string) => `/papers/${id}.webp`;

export const PAPERS: Paper[] = [
  // ---- International journals ----
  {
    id: 'p29', kind: 'journal', year: 2027,
    authors: 'Qingran Wang, Yatao Ren, Zhitian Niu, Hong Qi',
    title: 'An efficient multi-spectral light-field compression denoising method for 3D combustion flame reconstruction',
    venue: 'International Journal of Thermal Sciences', cite: '233: 111492',
    doi: '10.1016/j.ijthermalsci.2026.111492',
    cover: c('p29'),
  },
  {
    id: 'p26', kind: 'journal', year: 2026,
    authors: 'Yuzheng Wo, Zhitian Niu*, Zeyu Zhu, Yatao Ren, Ming Kong*, Hong Qi',
    title: 'Physics-informed state-adaptive KalmanNet for online three-dimensional flame thermometry from light field imaging in confined combustors',
    venue: 'International Journal of Heat and Mass Transfer', cite: '271: 129510',
    doi: '10.1016/j.ijheatmasstransfer.2026.129510', cover: c('p26'),
  },
  {
    id: 'p27', kind: 'journal', year: 2026,
    authors: 'Zhitian Niu, Haojie Zhang, Jian Song*, Jingjing Zhou, Ming Kong, Ruiheng Sima, Xiaopeng Hao*',
    title: 'An Effective Temperature-Dependent Source Term Decoupling Method for Spaceborne Blackbody Infrared Radiative Properties Correction',
    venue: 'IEEE Transactions on Geoscience and Remote Sensing', cite: '64: 4504318',
    doi: '10.1109/TGRS.2026.3706707', cover: c('p27'),
  },
  {
    id: 'p25', kind: 'journal', year: 2026,
    authors: 'Yuzheng Wo, Zhitian Niu*, Yatao Ren, Shiling Wang, Ming Kong*, Hong Qi',
    title: 'A Smoothness-Constrained Updating Recursive Kalman Filter Technique for Real-Time Light-Field Tomography of 3D Flame Temperature Field',
    venue: 'Measurement', cite: '257: 118962',
    doi: '10.1016/j.measurement.2025.118962', cover: c('p25'),
  },
  {
    id: 'p28', kind: 'journal', year: 2026,
    authors: 'Si Zheng, Dehong Hu, Jin Zhang, Zhitian Niu, Mei Zhou, Ziyue Li, Duyang Gao, Yingjia Li',
    title: 'X-Ray-Responsive Engineered Bacteria for Synergistic Radioimmunotherapy and Photoacoustic Immunomonitoring of Triple-Negative Breast Cancer',
    venue: 'Small', cite: 'e75931',
    doi: '10.1002/smll.75931',
    cover: c('p28'),
  },
  {
    id: 'p23', kind: 'journal', year: 2025,
    authors: 'Zhitian Niu#, Qianwen Wang#, Yatao Ren, Mingjian He, Baohai Gao, Zhihao Li, Hong Qi*, Biao Zhang*',
    title: 'A Review on the Latest Development of Light Field Imaging in Flow Field and Temperature Field Measurement',
    venue: 'Measurement Science and Technology', cite: '36(9): 092002',
    doi: '10.1088/1361-6501/adfaf9', cover: c('p23'),
  },
  {
    id: 'p22', kind: 'journal', year: 2025,
    authors: 'Zhitian Niu, Ming Kong*, Baohai Gao*, Yatao Ren, Hong Qi',
    title: 'A Superior Single-Exposure Light Field Thermometry Framework for Confined Space 3D Flame with Wall Radiation',
    venue: 'Measurement', cite: '247: 116772',
    doi: '10.1016/j.measurement.2025.116772', cover: c('p22'),
  },
  {
    id: 'p24', kind: 'journal', year: 2025,
    authors: 'Songwen Guan, Zhitian Niu*, Ming Kong*, Shiling Wang, Hangbo Hua',
    title: 'EDPNet (Efficient DB and PARSeq Network): A Robust Framework for Online Digital Meter Detection and Recognition Under Challenging Scenarios',
    venue: 'Sensors', cite: '25(8): 2603',
    doi: '10.3390/s25082603', cover: c('p24'),
  },
  {
    id: 'p20', kind: 'journal', year: 2025,
    authors: 'Ying Zhao, Zhitian Niu, Baohai Gao*, Mingjian He, Yatao Ren*, Hong Qi',
    title: 'Superior perturbation inversion strategy based on Markov random field incorporating measurement matrix optimization in linear array photoacoustic tomography',
    venue: 'International Journal of Heat and Mass Transfer', cite: '240: 126636',
    doi: '10.1016/j.ijheatmasstransfer.2024.126636',
    cover: c('p20'),
  },
  {
    id: 'p21', kind: 'journal', year: 2025,
    authors: 'Shiling Wang*, Yubo Liu, Zhitian Niu, Jing Yu, Ming Kong, Dong Liu',
    title: 'Automated real-time evaluation system for laser-induced damage of optical components based on microscopic scattering dark-field imaging method',
    venue: 'Physics Letters A', cite: '546: 130530',
    doi: '10.1016/j.physleta.2025.130530',
    cover: c('p21'),
  },
  {
    id: 'p08', kind: 'journal', year: 2024,
    authors: 'Zhitian Niu, Hong Qi*, Si Zheng, Yatao Ren, Mingjian He, Fei Wang, Wenjun Sun',
    title: 'Nonlinear deflection tomography of inhomogeneous flame temperature and concentration based on topology evolution with prior smoothing',
    venue: 'Combustion and Flame', cite: '263: 113398',
    doi: '10.1016/j.combustflame.2024.113398', cover: c('p08'),
  },
  {
    id: 'p03', kind: 'journal', year: 2024,
    authors: 'Zhitian Niu, Hong Qi*, Zeyu Zhu, Yatao Ren, Mingjian He, Baohai Gao',
    title: 'Nonlinear multispectral tomographic absorption deflection spectroscopy based on Bayesian estimation for spatially resolved multiparameter measurement in methane flame exhaust',
    venue: 'Fuel', cite: '357: 129981',
    doi: '10.1016/j.fuel.2023.129981', cover: c('p03'),
  },
  {
    id: 'p07', kind: 'journal', year: 2024,
    authors: 'Zhitian Niu, Hong Qi*, Antai Sun, Yatao Ren, Mingjian He, Baohai Gao',
    title: 'Efficient and robust CNN-LSTM prediction of flame temperature aided light field online tomography',
    venue: 'Science China Technological Sciences', cite: '67: 271–284',
    doi: '10.1007/s11431-023-2466-7', cover: c('p07'),
  },
  {
    id: 'p09', kind: 'journal', year: 2024,
    authors: 'Baohai Gao, Zhitian Niu*, Hong Qi, Si Zheng, Yatao Ren, Mingjian He, Fei Wang, Wenjun Sun',
    title: 'Lp-norm relaxation approach for 3D measurement via instantaneous light field of ethylene premixed flames',
    venue: 'Measurement', cite: '232: 114714',
    doi: '10.1016/j.measurement.2024.114714',
    cover: c('p09'),
  },
  {
    id: 'p11', kind: 'journal', year: 2024,
    authors: 'Zeyu Zhu, Baohai Gao*, Zhitian Niu, Yatao Ren*, Mingjian He, Hong Qi',
    title: 'Enhanced framework for solving general energy equations based on metropolis-hasting Markov chain Monte Carlo',
    venue: 'International Journal of Heat and Mass Transfer', cite: '235: 126215',
    doi: '10.1016/j.ijheatmasstransfer.2024.126215',
    cover: c('p11'),
  },
  {
    id: 'p18', kind: 'journal', year: 2024,
    authors: 'Zeyu Zhu, Baohai Gao*, Zhitian Niu, Yatao Ren*, Mingjian He, Hong Qi',
    title: 'Implicit modular coupled heat transfer analysis for high-temperature participating media using the SVC-FMC method with superposition principle',
    venue: 'International Communications in Heat and Mass Transfer', cite: '159: 108274',
    doi: '10.1016/j.icheatmasstransfer.2024.108274',
    cover: c('p18'),
  },
  {
    id: 'p19', kind: 'journal', year: 2024,
    authors: 'Zeyu Zhu, Baohai Gao*, Zhitian Niu, Yatao Ren*, Mingjian He, Hong Qi',
    title: 'Implicit modular coupled heat transfer analysis for functionally graded materials using the SVC-FMC method',
    venue: 'Case Studies in Thermal Engineering', cite: '63: 105393',
    doi: '10.1016/j.csite.2024.105393',
    cover: c('p19'),
  },
  {
    id: 'p02', kind: 'journal', year: 2023,
    authors: 'Zhitian Niu, Hong Qi*, Baohai Gao, Linyang Wei, Yatao Ren, Mingjian He',
    title: 'Three-dimensional inhomogeneous temperature tomography of confined-space flame coupled with wall radiation effect by instantaneous light field',
    venue: 'International Journal of Heat and Mass Transfer', cite: '211: 124282',
    doi: '10.1016/j.ijheatmasstransfer.2023.124282', cover: c('p02'),
  },
  {
    id: 'p10', kind: 'journal', year: 2023,
    authors: 'Zeyu Zhu, Hong Qi*, Zhitian Niu, Jingwen Shi, Baohai Gao, Yatao Ren',
    title: 'Accurate estimation of the optical properties of nanofluids for solar energy harvesting using the null-collision forward Monte Carlo method',
    venue: 'Renewable Energy', cite: '211: 140–154',
    doi: '10.1016/j.renene.2023.04.130',
    cover: c('p10'),
  },
  {
    id: 'p01', kind: 'journal', year: 2022,
    authors: 'Zhitian Niu, Hong Qi*, Zeyu Zhu, Kefu Li, Yatao Ren, Mingjian He',
    title: 'A novel parametric level set method coupled with Tikhonov regularization for tomographic laser absorption reconstruction',
    venue: 'Applied Thermal Engineering', cite: '201: 117819',
    doi: '10.1016/j.applthermaleng.2021.117819', cover: c('p01'),
  },
  {
    id: 'p04', kind: 'journal', year: 2022,
    authors: 'Zhitian Niu, Hong Qi*, Jingwen Shi, Yatao Ren, Mingjian He, Wu Zhou',
    title: 'Three-dimensional rapid visualization of flame temperature field via compression and noise reduction of light field imaging',
    venue: 'International Communications in Heat and Mass Transfer', cite: '137: 106270',
    doi: '10.1016/j.icheatmasstransfer.2022.106270', cover: c('p04'),
  },
  {
    id: 'p05', kind: 'journal', year: 2022,
    authors: 'Zhitian Niu, Hong Qi*, Yukun Ji, Shuang Wen, Yatao Ren, Mingjian He',
    title: 'Real-time reconstruction of thermal boundary condition of porous media via temperature sequence',
    venue: 'International Journal of Thermal Sciences', cite: '177: 107570',
    doi: '10.1016/j.ijthermalsci.2022.107570', cover: c('p05'),
  },
  {
    id: 'p06', kind: 'journal', year: 2021,
    authors: 'Zhitian Niu, Hong Qi*, Jingwen Shi, Juqi Zhang, Yatao Ren',
    title: 'Temperature field reconstruction of 3D luminous flames based on light field tomography theory',
    venue: 'Science China Technological Sciences', cite: '64(2): 223–236',
    doi: '10.1007/s11431-019-1573-y',
    cover: c('p06'),
  },
  {
    id: 'p14', kind: 'journal', year: 2021,
    authors: 'Ruiheng Sima, Xiangming Sun, Xiaopeng Hao*, Hua Pei, Hong Qi, Zhitian Niu',
    title: 'A novel fast and accurate thermal design method for detector arrays',
    venue: 'Case Studies in Thermal Engineering', cite: '28: 101469',
    doi: '10.1016/j.csite.2021.101469',
    cover: c('p14'),
  },
  {
    id: 'p13', kind: 'journal', year: 2020,
    authors: 'Shuang Wen, Hong Qi*, Zhitian Niu, Linyang Wei, Yatao Ren',
    title: 'Efficient and robust prediction of internal temperature distribution and boundary heat flux in participating media by using the Kalman smoothing technique',
    venue: 'International Journal of Heat and Mass Transfer', cite: '147: 118851',
    doi: '10.1016/j.ijheatmasstransfer.2019.118851',
    cover: c('p13'),
  },
  {
    id: 'p17', kind: 'journal', year: 2020,
    authors: 'Juqi Zhang, Hong Qi*, Shaobin Liu, Zhitian Niu, Xiaoying Yu, Yatao Ren',
    title: 'Research on Modulated Thermal Wave Radar Imaging Technique for Photothermal Properties of Semi-transparent Materials',
    venue: 'International Journal of Thermophysics', cite: '41(5): 63',
    doi: '10.1007/s10765-020-02645-4',
    cover: c('p17'),
  },
  {
    id: 'p12', kind: 'journal', year: 2019,
    authors: 'Shuang Wen, Hong Qi*, Zhitian Niu, Yatao Ren, Liming Ruan',
    title: 'Fast non-intrusive estimation of liquid-phase interface and boundary heat flux in participating media by the Kalman filtering methods',
    venue: 'International Journal of Heat and Mass Transfer', cite: '142: 118418',
    doi: '10.1016/j.ijheatmasstransfer.2019.07.068',
    cover: c('p12'),
  },
  {
    id: 'p16', kind: 'journal', year: 2019,
    authors: 'Linyang Wei, Hong Qi*, Zhitian Niu, Yatao Ren, Liming Ruan',
    title: 'Reverse Monte Carlo coupled with Runge-Kutta ray tracing method for radiative heat transfer in graded-index media',
    venue: 'Infrared Physics & Technology', cite: '99: 5–13',
    doi: '10.1016/j.infrared.2019.04.002',
    cover: c('p16'),
  },
  {
    id: 'p15', kind: 'journal', year: 2018,
    authors: 'Shuang Wen, Hong Qi*, Zhitian Niu, Yatao Ren, Linyang Wei, Liming Ruan',
    title: 'Real-time retrieval of transient heat flux on the surface of participating medium by using the EKF-RLSE technique',
    venue: 'Infrared Physics & Technology', cite: '95: 113–121',
    doi: '10.1016/j.infrared.2018.10.023',
    cover: c('p15'),
  },

  // ---- International conference ----
  {
    id: 'c01', kind: 'conference', year: 2023,
    authors: 'Zhitian Niu, Yueze Song, Zeyu Zhu, Baohai Gao*, Zhihao Li, Hong Qi',
    title: 'Flame Light Field Tomography in Combustion Chambers of Maximum a Posteriori Estimate using Bayesian Prior',
    venue: '2023 International Conference on Computing, Communication, Perception and Quantum Technology (CCPQT)',
    cite: 'Xiamen, China',
    doi: '10.1109/ccpqt60491.2023.00078',
    cover: c('c01'),
  },

  // ---- Chinese journals ----
  {
    id: 'cn02', kind: 'cn', year: 2023,
    authors: '高包海, 齐宏*, 史景文, 牛志田, 任亚涛, 何明键',
    title: '基于主被动层析融合的碳烟火焰多参数场重建',
    venue: '北京航空航天大学学报', cite: '49(5): 1135–1147',
    cover: c('cn02'),
  },
  {
    id: 'cn01', kind: 'cn', year: 2021,
    authors: '牛志田, 齐宏*, 郝小鹏, 任亚涛, 宋健',
    title: '空间基准黑体源发射率影响因素研究',
    venue: '工程热物理学报', cite: '42(9): 2442–2447',
    cover: c('cn01'),
  },
  {
    id: 'cn03', kind: 'cn', year: 2020,
    authors: '黄兴, 齐宏*, 牛志田, 任亚涛, 阮立明',
    title: '基于光场成像技术的散射性火焰温度场重建',
    venue: '北京航空航天大学学报', cite: '46(5): 952–959',
    cover: c('cn03'),
  },
];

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

// Latest Clarivate JCR journal impact factors (2-year JIF), by venue name as used above. Filled in
// once each value is checked; the home page shows the total only when every journal has one.
// JCR released June 2026 (2025 JIF). Values from the publishers' journal pages, year cross-checked
// on BioxBio; Small (Wiley 11.9, others 11.8) and Case Studies in Thermal Engineering (secondary
// sources only) confirmed by Aron on 2026-12-18.
export const IF_YEAR = '2025';
export const JOURNAL_IF: Record<string, number> = {
  'International Journal of Heat and Mass Transfer': 6.6,
  Measurement: 6.1,
  'Case Studies in Thermal Engineering': 6.6,
  'International Communications in Heat and Mass Transfer': 6.2,
  Small: 11.9,
  'Science China Technological Sciences': 5.1,
  'International Journal of Thermal Sciences': 4.9,
  'IEEE Transactions on Geoscience and Remote Sensing': 9.4,
  'Renewable Energy': 9.1,
  Fuel: 7.8,
  'Infrared Physics & Technology': 3.8,
  'Applied Thermal Engineering': 7.5,
  'Combustion and Flame': 5.9,
  Sensors: 4.0,
  'Measurement Science and Technology': 3.7,
  'International Journal of Thermophysics': 3.6,
  'Physics Letters A': 2.7,
};