export type SiteEdition = 'global' | 'cn';
export type Lang = 'en' | 'zh';

const rawEdition = import.meta.env.PUBLIC_SITE_EDITION;
export const SITE_EDITION: SiteEdition = rawEdition === 'cn' ? 'cn' : 'global';

export const SITE_CONFIG = {
  edition: SITE_EDITION,
  defaultLang: (SITE_EDITION === 'cn' ? 'zh' : 'en') as Lang,
  brand: {
    name: 'Flame & Field Lab',
    shortName: 'F&F Lab',
    subtitleEn: 'Optical Thermometry & Infrared Metrology',
    subtitleZh: '光学测温与红外热辐射计量小组',
    parentGroupEn: 'Subgroup of the Micro-Nano Structured Light Group',
    parentGroupZh: '微纳结构光课题组 · 独立研究小组',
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
