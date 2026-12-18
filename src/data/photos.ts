// Photo albums (home #people and /people). Sources are in the materials folder, one subfolder per
// album (materials/photos/<folder>); the web copies are in public/photos/<slug>/, made by
// .prism-tmp/people/build_images.py: <name>.webp (long edge 1600) and <name>-md.webp (960).
// No captions by design: the album title, date and place are the only text.
export interface Photo {
  name: string; // file stem under /photos/<album slug>/
  file: string; // original file in the materials album folder
  w: number;
  h: number;
}

export interface Album {
  slug: string;
  folder: string; // materials/photos/<folder>
  kind: 'outing' | 'conference';
  date: string;
  titleZh: string;
  titleEn: string;
  placeZh: string;
  placeEn: string;
  home: string[]; // photo names shown on the home page, in this order
  pos?: Record<string, string>; // object-position where the home page crops a photo (faces in frame)
  photos: Photo[];
}

const P = (name: string, file: string, w: number, h: number): Photo => ({ name, file, w, h });
const L = (n: string) => P(`dsc0${n}`, `DSC0${n}.JPG`, 1600, 1067);
const V = (n: string) => P(`dsc0${n}`, `DSC0${n}.JPG`, 1067, 1600);

export const SPRING_2026: Album = {
  slug: 'spring-2026-nanbei',
  folder: '2026-04 南北湖春游',
  kind: 'outing',
  date: '2026.04.19',
  titleZh: '南北湖春游',
  titleEn: 'Spring Outing at Nanbei Lake',
  placeZh: '浙江 南北湖',
  placeEn: 'Nanbei Lake, Zhejiang',
  // home: the hover-to-open strip, mostly landscape so the open panel frames well
  home: ['dsc02797', 'dsc02831', 'dsc02860', 'dsc02816', 'dsc02851', 'dsc02840'],
  pos: { dsc02860: 'center 30%', dsc02851: 'center 40%' },
  photos: [
    L('2797'), V('2798'), V('2799'), V('2802'), V('2804'), V('2805'), V('2806'),
    V('2807'), V('2808'), L('2816'), L('2826'), L('2831'), V('2837'), L('2840'),
    L('2849'), V('2851'), V('2854'), V('2859'), V('2860'), V('2862'), V('2865'),
  ],
};

export const CONF_2026: Album = {
  slug: 'conf-2026-nanjing',
  folder: '2026 南京多相流会议',
  kind: 'conference',
  date: '2026',
  titleZh: '中国工程热物理学会多相流学术会议',
  titleEn: 'CSET Conference on Multiphase Flow',
  placeZh: '江苏 南京',
  placeEn: 'Nanjing, Jiangsu',
  // home: the photo stack; the two group photos on the same backdrop are kept apart
  home: ['talk', 'group-4', 'checkin-1', 'group-3', 'checkin-2'],
  pos: { 'group-3': 'center 22%' },
  photos: [
    P('talk', 'fec135c58a72bfae3fe89e9fdd63edd3.jpg', 1600, 1067),
    P('group-4', '6636150e52ccb6980217c9a57011d8cc.jpg', 1600, 1156),
    P('group-3', '微信图片_20261101222133_17731_42.jpg', 1200, 1600),
    P('checkin-1', '2c6190fa940da5e640474968788502a3.jpg', 1600, 1066),
    P('checkin-2', '9ea1034d1394f80871df74db97619554.jpg', 1440, 960),
  ],
};

export const ALBUMS: Album[] = [SPRING_2026, CONF_2026];

export const src = (a: Album, p: Photo) => `/photos/${a.slug}/${p.name}.webp`;
export const thumb = (a: Album, p: Photo) => `/photos/${a.slug}/${p.name}-md.webp`;
export const homePhotos = (a: Album) => a.home.map((n) => a.photos.find((p) => p.name === n)!);
