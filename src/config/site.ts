export type SiteEdition = 'global' | 'cn';
export type Lang = 'en' | 'zh';

const rawEdition = import.meta.env.PUBLIC_SITE_EDITION;
export const SITE_EDITION: SiteEdition = rawEdition === 'cn' ? 'cn' : 'global';

export const SITE_CONFIG = {
  edition: SITE_EDITION,
  defaultLang: (SITE_EDITION === 'cn' ? 'zh' : 'en') as Lang,
  brand: {
    fullZh: '微纳光学结构检测团队（光热辐射计量 Team）',
    parentZh: '微纳光学结构检测团队',
    subgroupZh: '光热辐射计量 Team',
    fullEn: 'Micro-Nano Optical Structure Inspection Team (Photothermal & Radiative Metrology Team)',
    parentEn: 'Micro-Nano Optical Structure Inspection Team',
    subgroupEn: 'Photothermal & Radiative Metrology Team',
    shortEn: 'Optical Structure & Photothermal Team',
    institutionEn: 'College of Metrology Measurement and Instrument, China Jiliang University',
    institutionZh: '中国计量大学 · 计量测试与仪器学院',
    cityEn: 'Hangzhou, China',
    cityZh: '中国 · 杭州下沙',
  },
  urls: {
    global: 'https://lab.aronkenway.win',
    cn: import.meta.env.PUBLIC_CN_URL || '',
    theTeamRepo: 'https://github.com/AronKenway/theteam',
    contactEmail: 'niuzhitian@cjlu.edu.cn',
  },
  cnCompliance: {
    icpNumber: import.meta.env.PUBLIC_ICP_NUMBER || '',
    icpUrl: 'https://beian.miit.gov.cn/',
  },
} as const;
