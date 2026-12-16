import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import InteractiveLogo3D from '@/components/InteractiveLogo3D';
import { useSiteLang } from '@/lib/usePreferences';

export default function HeroSection() {
  const lang = useSiteLang();

  return (
    <section className="relative overflow-hidden py-8 sm:py-12 lg:min-h-[calc(100svh-84px)] lg:flex lg:items-center lg:py-8">
      {/* Ultra-subtle radial architectural grid behind floating chrome sculpture */}
      <div className="hero-subtle-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Crisp Swiss Editorial Typography */}
        <div className="lg:col-span-6">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] tracking-wide"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg)',
              color: 'var(--muted)',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            {lang === 'zh'
              ? '中国计量大学 · 微纳结构光课题组'
              : 'CJLU · Micro-Nano Structured Light Subgroup'}
          </div>

          <h1
            className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.4rem]"
            style={{ color: 'var(--ink)' }}
          >
            <BlurText
              text="Flame & Field Lab"
              trigger="load"
              animateBy="words"
              blur={5}
              delay={45}
              direction="bottom"
              stepDuration={0.26}
              className="inline-flex flex-wrap gap-x-[0.22em]"
            />
          </h1>

          <p
            className="mt-4 font-editorial text-2xl italic leading-snug sm:text-3xl"
            style={{ color: 'var(--muted)' }}
          >
            {lang === 'zh'
              ? '光学测温与红外热辐射计量小组 · F&F Lab'
              : 'Optical Thermometry & Infrared Metrology'}
          </p>

          <p
            className="mt-5 max-w-lg text-[1rem] leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            {lang === 'zh'
              ? '由牛志田老师带队、坐标杭州下沙的光学测温与红外标定小组。白天用光场相机给三维火焰拍“实时 CT”、给星载黑体校准红外标尺、顺手写自研 AI 工具；天晴了就骑车去南北湖露营吹风。'
              : 'Led by Dr. Zhitian Niu in Hangzhou. We reconstruct 3D flame temperatures from light-field snapshots, calibrate spaceborne infrared blackbodies, build open-source AI lab tools — and ride out to Nanbei Lake whenever the sun comes out.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Magnet padding={48} magnetStrength={4}>
              <a href="/research" className="btn-pill-dark">
                <span>{lang === 'zh' ? '探索研究方向' : 'Explore Research'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnet>

            <Magnet padding={48} magnetStrength={4}>
              <a href="/life" className="btn-pill-ghost">
                <span>{lang === 'zh' ? '看看团建日常' : 'Lab Outings'}</span>
              </a>
            </Magnet>
          </div>

          {/* Minimalist hairline metrics strip */}
          <dl
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t pt-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <div>
              <dt className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: 'var(--subtle)' }}>
                {lang === 'zh' ? '期刊论文' : 'Papers'}
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
                12
              </dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: 'var(--subtle)' }}>
                {lang === 'zh' ? '发明专利' : 'Patents'}
              </dt>
              <dd className="mt-1 font-display text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
                2
              </dd>
            </div>
            <div>
              <dt className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: 'var(--subtle)' }}>
                {lang === 'zh' ? '坐标' : 'Base'}
              </dt>
              <dd className="mt-1 font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--ink)' }}>
                {lang === 'zh' ? '杭州下沙' : 'Hangzhou'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right: Borderless Floating Studio HDRI Chrome & Crystal 3D Emblem */}
        <div className="lg:col-span-6">
          <InteractiveLogo3D />
        </div>
      </div>
    </section>
  );
}
