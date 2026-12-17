import { ArrowUpRight } from 'lucide-react';
import BlurText from '@/components/rb/BlurText';
import Magnet from '@/components/rb/Magnet';
import LogoFusionStage from '@/components/LogoFusionStage';
import { useSiteLang } from '@/lib/usePreferences';

export default function HeroSection() {
  const lang = useSiteLang();

  return (
    <section className="relative overflow-hidden py-8 sm:py-12 lg:min-h-[calc(100svh-84px)] lg:flex lg:items-center lg:py-8">
      {/* Ultra-subtle radial architectural grid behind floating 3D emblem */}
      <div className="hero-subtle-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="wrap relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Crisp Swiss Editorial Typography — Parent Team First, Subgroup in Parentheses */}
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
              ? '中国计量大学 · 计量测试与仪器学院'
              : 'China Jiliang University · College of Metrology'}
          </div>

          <h1
            className="mt-6 text-balance font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.45rem]"
            style={{ color: 'var(--ink)' }}
          >
            {lang === 'zh' ? (
              <BlurText
                key="zh-h1"
                text="微纳光学结构检测团队"
                trigger="load"
                animateBy="words"
                blur={5}
                delay={40}
                direction="bottom"
                stepDuration={0.26}
                className="inline-flex flex-wrap"
              />
            ) : (
              <BlurText
                key="en-h1"
                text="Micro-Nano Optical Structure Inspection Team"
                trigger="load"
                animateBy="words"
                blur={5}
                delay={40}
                direction="bottom"
                stepDuration={0.26}
                className="inline-flex flex-wrap gap-x-[0.22em]"
              />
            )}
          </h1>

          <p
            className="mt-3.5 font-editorial text-2xl italic leading-snug sm:text-[1.75rem]"
            style={{ color: 'var(--muted)' }}
          >
            {lang === 'zh'
              ? '（光热辐射计量 Team）'
              : '(Photothermal & Radiative Metrology Team)'}
          </p>

          <p
            className="mt-5 max-w-lg text-[1rem] leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            {lang === 'zh'
              ? '牛志田老师带队的光热辐射计量小组，坐标杭州下沙。我们用一台光场相机给三维火焰拍“实时 CT”，让卫星上的红外“标尺”更准，还自己动手写顺手的 AI 科研工具；偶尔，也一起骑车去南北湖晒晒太阳。'
              : 'We’re based in Xiasha, Hangzhou, and led by Dr. Zhitian Niu. We take real-time “CT scans” of 3D flames with a single light-field camera, make the blackbodies that satellites use as infrared references more accurate, and build our own open-source AI research tools. Now and then, we cycle out to Nanbei Lake for an afternoon in the sun.'}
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

          <dl
            className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t pt-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <div>
              <dt className="font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: 'var(--subtle)' }}>
                {lang === 'zh' ? '期刊论文' : 'Journal Papers'}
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

        {/* Right: Borderless Optical-Thermal Convergence & Studio Emblem */}
        <div className="lg:col-span-6">
          <LogoFusionStage />
        </div>
      </div>
    </section>
  );
}
