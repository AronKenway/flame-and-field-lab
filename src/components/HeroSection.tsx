import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import CombustionStage from '@/components/CombustionStage';
import { useSiteLang } from '@/lib/usePreferences';

// The three directions, as a compact index under the mission (details: /research, ResearchCards)
const DIRECTIONS = [
  {
    id: 'flame-tomography',
    titleZh: '光场层析测温',
    titleEn: 'Light-field flame tomography',
    lineZh: '隔着一扇观察窗，重建受限燃烧室里的三维温度场',
    lineEn: '3D temperature fields in confined combustors, through a single window',
  },
  {
    id: 'ir-calibration',
    titleZh: '红外辐射定标',
    titleEn: 'Infrared radiometric calibration',
    lineZh: '校正星载定标黑体的温度不均，让红外遥感的“标尺”更准',
    lineEn: 'Correcting non-uniform onboard blackbodies, so infrared remote sensing stays accurate',
  },
  {
    id: 'the-team-tool',
    titleZh: 'AI 科研工具',
    titleEn: 'AI research tooling',
    lineZh: '自研开源工作台：多模型协同、算力调度、文献核验',
    lineEn: 'Our open-source workbench: multi-model collaboration, lab compute, verified citations',
  },
] as const;

export default function HeroSection() {
  const lang = useSiteLang();
  const zh = lang === 'zh';

  return (
    <section className="relative overflow-hidden py-8 sm:py-12 lg:min-h-[calc(100svh-84px)] lg:flex lg:items-center lg:py-8">
      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] tracking-wide"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg)',
              color: 'var(--muted)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            {zh ? '中国计量大学 · 计量测试与仪器学院' : 'China Jiliang University · College of Metrology'}
          </div>

          {/* Name: the subgroup only; the last word, "Team", is set in the editorial italic
              (.hero-name in global.css) so it can share a line with the word before it */}
          <h1
            className={`hero-name mt-6 font-display font-bold leading-[1.06] tracking-tight ${
              zh ? 'text-[2.6rem] sm:text-6xl lg:text-[4rem]' : 'text-[2.3rem] sm:text-5xl lg:text-[3.3rem]'
            }`}
            style={{ color: 'var(--ink)' }}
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
              className="items-baseline gap-x-[0.26em]"
            />
          </h1>

          {/* Our mission */}
          <div className="mt-9 max-w-xl">
            <div
              className="font-mono-tech text-[11px] uppercase tracking-[0.2em]"
              style={{ color: 'var(--accent)' }}
            >
              {zh ? 'Our Mission · 研究使命' : 'Our Mission'}
            </div>
            <p className="mt-3 font-display text-xl font-semibold leading-snug sm:text-2xl" style={{ color: 'var(--ink)' }}>
              {zh ? '让光与热辐射的测量，更准、更可信。' : 'Measuring light and thermal radiation more accurately, and more honestly.'}
            </p>
            <p className="mt-3 text-[0.98rem] leading-relaxed" style={{ color: 'var(--muted)' }}>
              {zh
                ? '我们把辐射传输物理与数据驱动方法结合起来：在光学通道受限、温度高、背景辐射强的条件下，也要把温度场和红外辐射测准，并给出可信的不确定度。'
                : 'We combine radiative-transfer physics with data-driven methods, so that temperature fields and infrared radiation can be measured precisely, with a trustworthy uncertainty, even where optical access is limited, temperatures run high and hot surroundings add their own glow.'}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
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

          {/* Research directions index */}
          <ol className="mt-12 grid grid-cols-1 border-t sm:grid-cols-3" style={{ borderColor: 'var(--border)' }}>
            {DIRECTIONS.map((d, i) => (
              <li key={d.id} className="border-b sm:border-b-0" style={{ borderColor: 'var(--border)' }}>
                <a
                  href={`/research#${d.id}`}
                  className="group block py-5 pr-5 transition-opacity hover:opacity-100 sm:py-6"
                >
                  <span className="font-mono-tech text-[11px] tracking-widest" style={{ color: 'var(--accent)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="mt-2 flex items-center gap-1 font-display text-[1.02rem] font-semibold"
                    style={{ color: 'var(--ink)' }}
                  >
                    {zh ? d.titleZh : d.titleEn}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-70" />
                  </span>
                  <span className="mt-1.5 block text-[0.84rem] leading-relaxed" style={{ color: 'var(--subtle)' }}>
                    {zh ? d.lineZh : d.lineEn}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6">
          <CombustionStage />
        </div>
      </div>
    </section>
  );
}
