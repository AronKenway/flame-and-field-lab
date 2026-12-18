import { ArrowUpRight } from 'lucide-react';
import SpotlightCard from '@/components/rb/SpotlightCard';
import { RESEARCH_PILLARS } from '@/data/research';
import { SITE_CONFIG } from '@/config/site';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

interface Props {
  detailed?: boolean;
}

export default function ResearchCards({ detailed = false }: Props) {
  const lang = useSiteLang();
  const theme = useSiteTheme();

  return (
    <div className={detailed ? 'flex flex-col gap-5' : 'grid grid-cols-1 gap-5 md:grid-cols-3'}>
      {RESEARCH_PILLARS.map((pillar) => {
        const spotColor =
          pillar.accent === 'flame'
            ? '#FF4D1C'
            : pillar.accent === 'field'
              ? '#10B981'
              : '#3F3F46';

        return (
          <SpotlightCard
            key={pillar.id}
            // anchors for the home page's direction index (research page only, ids stay unique)
            id={detailed ? pillar.id : undefined}
            style={detailed ? { scrollMarginTop: 104 } : undefined}
            theme={theme}
            spotlightColor={spotColor}
            intensity={theme === 'dark' ? 0.18 : 0.14}
            borderGlow={0.75}
            spotlightSize={280}
            className="flex flex-col justify-between rounded-2xl! p-7!"
          >
            <div className={detailed ? 'grid grid-cols-1 gap-6 lg:grid-cols-12' : ''}>
              <div className={detailed ? 'lg:col-span-5' : ''}>
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono-tech text-[11px] font-medium tracking-widest"
                    style={{ color: pillar.accent === 'flame' ? 'var(--accent)' : 'var(--subtle)' }}
                  >
                    {pillar.code}
                  </span>
                </div>

                <h3
                  className={`mt-4 font-display font-semibold leading-snug ${
                    detailed ? 'text-2xl sm:text-3xl' : 'text-xl'
                  }`}
                  style={{ color: 'var(--ink)' }}
                >
                  {lang === 'zh' ? pillar.titleZh : pillar.titleEn}
                </h3>

                {detailed && (
                  <div
                    className="mt-4 inline-flex rounded-full border px-3 py-1 font-mono-tech text-xs"
                    style={{
                      borderColor: 'var(--border-strong)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    {lang === 'zh' ? pillar.metricZh : pillar.metricEn}
                  </div>
                )}
              </div>

              <div className={detailed ? 'flex flex-col justify-between gap-4 lg:col-span-7' : ''}>
                <p
                  className={`${detailed ? 'm-0 text-[0.98rem]' : 'mt-3 text-sm'} leading-relaxed`}
                  style={{ color: 'var(--muted)' }}
                >
                  {detailed
                    ? lang === 'zh'
                      ? pillar.detailZh
                      : pillar.detailEn
                    : lang === 'zh'
                      ? pillar.shortZh
                      : pillar.shortEn}
                </p>

                {detailed ? (
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {pillar.tagsEn.map((tag, idx) => (
                      <span
                        key={tag}
                        className="rounded-full border px-3 py-1 text-xs"
                        style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                      >
                        {lang === 'zh' ? pillar.tagsZh[idx] : tag}
                      </span>
                    ))}
                    {pillar.id === 'the-team-tool' && (
                      <a
                        href={SITE_CONFIG.urls.theTeamRepo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-sm font-medium hover:underline"
                        style={{ color: 'var(--accent)' }}
                      >
                        {lang === 'zh' ? '访问 GitHub 仓库' : 'GitHub Repo'}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div
                    className="mt-7 flex items-center justify-between border-t pt-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span className="font-mono-tech text-xs" style={{ color: 'var(--ink)' }}>
                      {lang === 'zh' ? pillar.metricZh : pillar.metricEn}
                    </span>
                    {pillar.id === 'the-team-tool' ? (
                      <a
                        href={SITE_CONFIG.urls.theTeamRepo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:opacity-75"
                        style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                        aria-label="Open The Team on GitHub"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <a
                        href="/research"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors hover:opacity-75"
                        style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
                        aria-label="Read research details"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}
