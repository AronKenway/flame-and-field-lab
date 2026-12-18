// Team members (/people), as listed by Aron (December 2026). Order: supervisor, then PhD students,
// then master's students; within a degree, older cohort first. Portraits: public/people/<id>.webp,
// 3:4 crops made by .prism-tmp/people/build_images.py from materials/people/.
export type Role = 'pi' | 'phd' | 'master';

export interface Member {
  id: string;
  nameZh: string;
  nameEn: string;
  role: Role;
  cohort?: number; // year of entry (26级 = 2026)
  photo: string;
  w: number;
  h: number;
}

const m = (id: string, nameZh: string, nameEn: string, role: Role, cohort?: number, w = 600, h = 800): Member => ({
  id, nameZh, nameEn, role, cohort, photo: `/people/${id}.webp`, w, h,
});

export const MEMBERS: Member[] = [
  m('niu-zhitian', '牛志田', 'Zhitian Niu', 'pi'),
  m('wo-yuzheng', '沃宇峥', 'Yuzheng Wo', 'phd', 2026),
  m('xie-zhishan', '谢芷珊', 'Zhishan Xie', 'master', 2025),
  m('zhang-haojie', '张浩杰', 'Haojie Zhang', 'master', 2025, 400, 533),
  m('sun-ye', '孙烨', 'Ye Sun', 'master', 2026),
  m('luo-yichen', '罗奕晨', 'Yichen Luo', 'master', 2026, 330, 440),
];

// The supervisor's details (from the earlier People page)
export const PI_INFO = {
  unitZh: '中国计量大学 计量测试与仪器学院',
  unitEn: 'College of Metrology Measurement and Instrument, China Jiliang University',
  researchZh: '三维火焰光场层析测温、激光吸收光谱层析、辐射传热建模、星载黑体红外辐射定标',
  researchEn:
    'Light-field 3D flame thermometry, laser absorption tomography, radiative heat transfer modelling, spaceborne infrared blackbody calibration',
};
