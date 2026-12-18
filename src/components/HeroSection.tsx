import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import CombustionStage from '@/components/CombustionStage';
import { useSiteLang } from '@/lib/usePreferences';

// Latest news strip under the header. Real items only (see data/publications.ts, data/photos.ts);
// keep it to the latest two or three and update it when there is news.
const NEWS = [
  {
    zh: '2026 · IJHMT 发表受限燃烧室三维火焰光场测温研究',
    en: '2026 · IJHMT: 3D flame thermometry from light-field imaging',
    href: '/publications',
  },
  {
    zh: '2026 · IEEE TGRS 发表星载黑体红外辐射特性修正研究',
    en: '2026 · IEEE TGRS: infrared radiative properties of spaceborne blackbodies',
    href: '/publications',
  },
  {
    zh: '2026 · 中国工程热物理学会多相流学术会议口头报告',
    en: '2026 · Oral talk, CSET Multiphase Flow Conference',
    href: '/life',
  },
] as const;

// Home hero, kept deliberately plain: one typeface (the display face of the title), two colours
// (ink and the red accent), three sizes (title, text, buttons).
export default function HeroSection() {
  const lang = useSiteLang();
  const zh = lang === 'zh';
  const text = 'text-[1.0625rem] leading-[1.85]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };

  return (
    <section className="relative overflow-hidden lg:flex lg:min-h-[calc(100svh-84px)] lg:flex-col">
      {/* Latest news: label + as many whole items as fit on one line. The list wraps inside a
          one-line-high box, so items that do not fit drop to a hidden second line (never cut). */}
      <div className="wrap pt-4" style={face}>
        <div className="flex items-center gap-6 border-y py-3" style={{ borderColor: 'var(--border)' }}>
          <span className="shrink-0 text-[1.0625rem] font-semibold leading-7" style={{ color: 'var(--accent)' }}>
            {zh ? '最新动态' : 'Latest'}
          </span>
          <ul className="flex h-7 min-w-0 flex-1 flex-wrap items-center overflow-hidden">
            {NEWS.map((n, i) => (
              <li
                key={n.en}
                className={i === 0 ? 'min-w-0' : 'shrink-0 border-l pl-6 ml-6'}
                style={{ borderColor: 'var(--border)' }}
              >
                <a href={n.href} className="block truncate text-[1.0625rem] leading-7 hover:underline">
                  {zh ? n.zh : n.en}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="py-8 sm:py-12 lg:flex lg:flex-1 lg:items-center lg:py-8">
      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6" style={face}>
          <p className={`${text} font-medium`}>
            {zh ? '中国计量大学 · 计量测试与仪器学院' : 'China Jiliang University · College of Metrology'}
          </p>

          <h1
            className={`mt-4 font-bold leading-[1.08] tracking-tight ${
              zh ? 'text-[2.6rem] sm:text-6xl lg:text-[4rem]' : 'text-[2.3rem] sm:text-5xl lg:text-[3.3rem]'
            }`}
          >
            <BlurText
              key={zh ? 'zh-h1' : 'en-h1'}
              text={zh ? '光热辐射计量 Team' : 'Photothermal & Radiative Metrology Team'}
              trigger="load"
              animateBy="words"
              blur={5}
              delay={40}
              direction="bottom"
              stepDuration={0.26}
              className="gap-x-[0.26em]"
            />
          </h1>

          <div className="mt-10 max-w-xl">
            <p className={`${text} font-semibold`} style={{ color: 'var(--accent)' }}>
              {zh ? '研究目标' : 'Research Objectives'}
            </p>
            <p className={`mt-2 ${text}`}>
              {zh
                ? '面向燃烧诊断与红外遥感定标中的高精度测量需求，开展光热辐射传输建模、光场层析测温与星载定标黑体辐射特性修正等研究，发展物理模型与数据驱动相融合的测量方法，提升复杂高温环境下温度场与红外辐射量值测量的准确性与可靠性。'
                : 'Addressing the need for high-accuracy measurement in combustion diagnostics and infrared remote-sensing calibration, the team works on radiative transfer modelling, light-field tomographic thermometry and the correction of radiative properties of onboard calibration blackbodies. It develops measurement methods that combine physical models with data-driven techniques, to improve the accuracy and reliability of temperature-field and infrared radiometric measurements in complex high-temperature environments.'}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Magnet padding={48} magnetStrength={4}>
              <a href="/research" className="btn-pill-dark">
                <span>{zh ? '探索研究方向' : 'Explore Research'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnet>

            <Magnet padding={48} magnetStrength={4}>
              <a href="/life" className="btn-pill-ghost">
                <span>{zh ? '看看团建日常' : 'Lab Outings'}</span>
              </a>
            </Magnet>
          </div>
        </div>

        <div className="lg:col-span-6">
          <CombustionStage />
        </div>
      </div>
      </div>
    </section>
  );
}
