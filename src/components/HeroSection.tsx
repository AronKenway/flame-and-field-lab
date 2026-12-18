import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import CombustionStage from '@/components/CombustionStage';
import { useSiteLang } from '@/lib/usePreferences';

// Team facts in the strip at the foot of the hero. Update MEMBERS when the team changes.
const FOUNDED = Date.UTC(2024, 8, 1) - 8 * 3600_000; // 1 September 2024, 00:00 Beijing time
const MEMBERS = 6; // including Dr. Niu (December 2026)
const DAY = 86_400_000;
const daysSince = (t: number) => Math.floor((t - FOUNDED) / DAY);

// Today's time (null until mounted). Ticks over at Beijing midnight, so the day count grows
// while the page stays open.
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      timer = window.setTimeout(tick, FOUNDED + (daysSince(t) + 1) * DAY - t + 1000);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return now;
}

// Home hero, kept deliberately plain: one typeface (the display face of the title), two colours
// (ink and the red accent). It fills the first screen on desktop: the title block (with the team
// facts under the buttons) beside the emblem, centred.
export default function HeroSection() {
  const lang = useSiteLang();
  const zh = lang === 'zh';
  const now = useNow();
  const text = 'text-[1.0625rem] leading-[1.85] min-[1400px]:text-[1.125rem] 2xl:text-[1.25rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };

  // The build renders the day count of the build day; once mounted, the span is replaced (new
  // key) with today's count, so a stale number never survives hydration.
  const days = (
    <span key={now === null ? 'build' : 'live'} suppressHydrationWarning>
      {daysSince(now ?? Date.now())}
    </span>
  );
  const facts = [
    { label: zh ? '成立时间' : 'Founded', value: zh ? '2024.09' : 'Sep 2024' },
    { label: zh ? '所在地' : 'Based in', value: zh ? '浙江 · 杭州' : 'Hangzhou' },
    { label: zh ? '团队成员' : 'Members', value: zh ? `${MEMBERS} 人` : `${MEMBERS}` },
    { label: zh ? '已成立' : 'Running for', value: <>{days}{zh ? ' 天' : ' days'}</> },
  ];

  return (
    <section className="relative overflow-hidden lg:flex lg:min-h-[calc(100svh-84px)] lg:flex-col">
      <div className="lg:flex lg:flex-1 lg:items-center">
        <div className="wrap relative z-10 grid w-full grid-cols-1 items-center gap-10 pb-10 pt-8 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:py-6">
          <div className="lg:col-span-6" style={face}>
            <p className={`${text} font-medium`}>
              {zh ? '中国计量大学 · 计量测试与仪器学院' : 'China Jiliang University · College of Metrology'}
            </p>

            <h1
              className={`mt-4 font-bold leading-[1.08] tracking-tight ${
                zh
                  ? 'text-[2.6rem] sm:text-6xl lg:text-[4rem] min-[1400px]:text-[4.25rem] 2xl:text-[5rem]'
                  : 'text-[2.3rem] sm:text-5xl lg:text-[3.3rem] 2xl:text-[3.5rem]'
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

            <div className="mt-10 max-w-xl 2xl:max-w-[42rem]">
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

            {/* Team facts under the buttons: red label over a white value, divided by hairlines
                (2 x 2 below xl, one row of four from xl) */}
            <dl
              className="m-0 mt-10 grid max-w-[46rem] grid-cols-2 gap-y-5 border-t pt-6 xl:grid-cols-4"
              style={{ borderColor: 'var(--border)' }}
            >
              {facts.map((f, i) => (
                <div
                  key={i}
                  className={i % 2 === 1 ? 'border-l pl-5' : i > 0 ? 'xl:border-l xl:pl-5' : ''}
                  style={{ borderColor: 'var(--border)' }}
                >
                  <dt className={`${text} font-semibold`} style={{ color: 'var(--accent)' }}>
                    {f.label}
                  </dt>
                  <dd className="m-0 mt-1 whitespace-nowrap text-[1.5rem] font-bold leading-tight tracking-tight 2xl:text-[1.75rem]">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6">
            <CombustionStage />
          </div>
        </div>
      </div>
    </section>
  );
}
