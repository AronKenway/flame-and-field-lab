// Research projects (home page, #research). Dates are inclusive months; the status shown
// (upcoming / ongoing / completed) is worked out from today's date in the browser.
export interface ResearchProject {
  start: string; // 'YYYY-MM'
  end: string; // 'YYYY-MM'
  role: 'pi' | 'participant';
  funderZh: string;
  funderEn: string;
  titleZh: string;
  titleEn: string;
}

// Newest first
export const PROJECTS: ResearchProject[] = [
  {
    start: '2027-01',
    end: '2029-12',
    role: 'pi',
    funderZh: '国家自然科学基金青年基金',
    funderEn: 'National Natural Science Foundation of China, Young Scientists Fund',
    titleZh: '流-热信息驱动的受限空间火焰非视域参数场重建研究',
    titleEn: 'Non-line-of-sight reconstruction of flame parameter fields in confined spaces driven by flow–thermal information',
  },
  {
    start: '2025-06',
    end: '2026-06',
    role: 'pi',
    funderZh: '国家市场监督管理总局技术创新中心（红外遥感定标与计量技术）开放课题',
    funderEn: 'Open Project, SAMR Technology Innovation Center for Infrared Remote Sensing Calibration and Metrology',
    titleZh: '复杂空间环境下的红外辐射传递影响机制研究',
    titleEn: 'Mechanisms affecting infrared radiative transfer in complex space environments',
  },
  {
    start: '2025-01',
    end: '2026-12',
    role: 'pi',
    funderZh: '浙江省自然科学基金青年基金',
    funderEn: 'Zhejiang Provincial Natural Science Foundation, Youth Program',
    titleZh: '基于数据-物理-先验多重驱动的受限空间火焰非视域参数场精准在线重建研究',
    titleEn: 'Accurate online non-line-of-sight reconstruction of flame parameter fields in confined spaces, driven by data, physics and priors',
  },
  {
    start: '2022-01',
    end: '2026-12',
    role: 'participant',
    funderZh: '国家重大科研仪器设备研制专项 子课题',
    funderEn: 'National Major Scientific Instruments and Equipment Development Project, sub-project',
    titleZh: '高温液态熔盐导热系数和辐射物性参数联合测量系统研制',
    titleEn: 'A combined measurement system for the thermal conductivity and radiative properties of high-temperature molten salts',
  },
  {
    start: '2020-01',
    end: '2023-12',
    role: 'participant',
    funderZh: '国家自然科学基金面上项目',
    funderEn: 'National Natural Science Foundation of China, General Program',
    titleZh: '基于主被动光学层析融合探测的火焰瞬时多物理场协同重建研究',
    titleEn: 'Collaborative reconstruction of instantaneous multi-physical flame fields by fused active–passive optical tomography',
  },
  {
    start: '2018-06',
    end: '2021-12',
    role: 'participant',
    funderZh: '两机重大专项 子课题',
    funderEn: 'National Science and Technology Major Project on Aero-Engines and Gas Turbines, sub-project',
    titleZh: '复杂流道XXX流场测试及可视化分析技术研究',
    titleEn: 'Flow-field measurement and visualization analysis for complex flow passages (XXX)',
  },
  {
    start: '2014-01',
    end: '2018-12',
    role: 'participant',
    funderZh: '国家重大科研仪器设备研制专项 子课题',
    funderEn: 'National Major Scientific Instruments and Equipment Development Project, sub-project',
    titleZh: '基于光场成像理论的高温发光火焰三维流场温度场在线监测系统研制',
    titleEn: 'An online monitoring system for the 3D flow and temperature fields of high-temperature luminous flames based on light-field imaging',
  },
];
