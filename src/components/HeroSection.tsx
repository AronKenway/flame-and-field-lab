import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import CombustionStage from '@/components/CombustionStage';
import { useSiteLang } from '@/lib/usePreferences';

// Home hero, kept deliberately plain: one typeface (the display face of the title), two colours
// (ink and the red accent), three sizes (title, text, buttons). It sits right under the header
// (no full-screen centring, which left an empty band above it) and grows on wide screens.
export default function HeroSection() {
  const lang = useSiteLang();
  const zh = lang === 'zh';
  const text = 'text-[1.0625rem] leading-[1.85] 2xl:text-[1.1875rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };

  return (
    <section className="relative overflow-hidden">
      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-10 pb-14 pt-8 sm:pb-16 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-8">
        <div className="lg:col-span-6" style={face}>
          <p className={`${text} font-medium`}>
            {zh ? '中国计量大学 · 计量测试与仪器学院' : 'China Jiliang University · College of Metrology'}
          </p>

          <h1
            className={`mt-4 font-bold leading-[1.08] tracking-tight ${
              zh
                ? 'text-[2.6rem] sm:text-6xl lg:text-[4rem] 2xl:text-[4.75rem]'
                : 'text-[2.3rem] sm:text-5xl lg:text-[3.3rem]'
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

          <div className="mt-10 max-w-xl 2xl:max-w-[40rem]">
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
    </section>
  );
}
