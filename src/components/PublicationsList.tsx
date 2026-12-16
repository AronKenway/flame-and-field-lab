import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Search, Award } from 'lucide-react';
import { PATENTS, PUBLICATIONS, type PubCategory } from '@/data/publications';
import { useSiteLang } from '@/lib/usePreferences';

interface Props {
  featuredOnly?: boolean;
}

export default function PublicationsList({ featuredOnly = false }: Props) {
  const lang = useSiteLang();
  const [category, setCategory] = useState<'all' | PubCategory>('all');
  const [year, setYear] = useState<'all' | number>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const years = useMemo(
    () => Array.from(new Set(PUBLICATIONS.map((p) => p.year))).sort((a, b) => b - a),
    []
  );

  const filtered = useMemo(() => {
    const base = featuredOnly ? PUBLICATIONS.filter((p) => p.featured) : PUBLICATIONS;
    if (featuredOnly) return base;
    const q = query.trim().toLowerCase();
    return base.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (year !== 'all' && p.year !== year) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.venue.toLowerCase().includes(q) ||
        p.authors.join(' ').toLowerCase().includes(q) ||
        p.highlightZh.toLowerCase().includes(q) ||
        p.highlightEn.toLowerCase().includes(q)
      );
    });
  }, [featuredOnly, category, year, query]);

  const copyBibtex = async (id: string, bibtex: string) => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div>
      {!featuredOnly && (
        <div
          className="mb-8 flex flex-col gap-4 rounded-2xl border p-4 sm:p-5"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-raised)' }}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { k: 'all', en: 'All Topics', zh: '全部方向' },
                  { k: 'flame', en: '3D Flame Light-Field', zh: '三维火焰光场' },
                  { k: 'infrared', en: 'Infrared & Thermal', zh: '红外定标与传热' },
                  { k: 'spectroscopy', en: 'Laser Spectroscopy', zh: '激光光谱层析' },
                ] as const
              ).map((item) => {
                const active = category === item.k;
                return (
                  <button
                    key={item.k}
                    type="button"
                    onClick={() => setCategory(item.k)}
                    className="min-h-[38px] cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors"
                    style={{
                      borderColor: active ? 'var(--ink)' : 'var(--border-strong)',
                      backgroundColor: active ? 'var(--ink)' : 'var(--surface)',
                      color: active ? 'var(--bg)' : 'var(--ink)',
                    }}
                  >
                    {lang === 'zh' ? item.zh : item.en}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--subtle)' }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'zh' ? '搜索标题 / 期刊 / 作者...' : 'Search title, journal, author...'}
                aria-label={lang === 'zh' ? '搜索论文' : 'Search publications'}
                className="h-10 w-full rounded-lg border pl-9 pr-3 text-sm outline-none"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <span className="mr-1 font-mono-tech text-xs" style={{ color: 'var(--subtle)' }}>
              {lang === 'zh' ? '年份：' : 'Year:'}
            </span>
            <button
              type="button"
              onClick={() => setYear('all')}
              className="cursor-pointer rounded-md px-2.5 py-1 font-mono-tech text-xs font-medium"
              style={{
                backgroundColor: year === 'all' ? 'var(--accent-flame-soft)' : 'transparent',
                color: year === 'all' ? 'var(--accent-flame)' : 'var(--muted)',
              }}
            >
              {lang === 'zh' ? '全部' : 'All'}
            </button>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                className="cursor-pointer rounded-md px-2.5 py-1 font-mono-tech text-xs font-medium"
                style={{
                  backgroundColor: year === y ? 'var(--accent-flame-soft)' : 'transparent',
                  color: year === y ? 'var(--accent-flame)' : 'var(--muted)',
                }}
              >
                {y}
              </button>
            ))}
            <span className="ml-auto font-mono-tech text-xs" style={{ color: 'var(--subtle)' }}>
              {lang === 'zh' ? `共 ${filtered.length} 篇` : `${filtered.length} papers`}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col">
        {filtered.map((pub) => (
          <article
            key={pub.id}
            className="border-b py-5 first:pt-1 last:border-b-0 last:pb-1"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-md px-2 py-0.5 font-mono-tech text-xs font-medium"
                style={{
                  backgroundColor:
                    pub.category === 'infrared'
                      ? 'var(--accent-field-soft)'
                      : 'var(--accent-flame-soft)',
                  color:
                    pub.category === 'infrared' ? 'var(--accent-field)' : 'var(--accent-flame)',
                }}
              >
                {pub.venueShort} · {pub.year}
              </span>
              <span
                className="rounded-md border px-2 py-0.5 text-xs"
                style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
              >
                {lang === 'zh' ? pub.tagZh : pub.tagEn}
              </span>
            </div>

            <h3 className="mt-2 font-display text-lg font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
              <a
                href={`https://doi.org/${pub.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {pub.title}
              </a>
            </h3>

            <p className="mt-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              {pub.authors.join(', ')}
            </p>

            <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--subtle)' }}>
              {lang === 'zh' ? pub.highlightZh : pub.highlightEn}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-mono-tech" style={{ color: 'var(--subtle)' }}>
                {pub.venue}, {pub.volumePages}
              </span>

              <a
                href={`https://doi.org/${pub.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border px-2.5 font-mono-tech font-medium transition-colors hover:opacity-80"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              >
                DOI
                <ExternalLink className="h-3 w-3" />
              </a>

              <button
                type="button"
                onClick={() => copyBibtex(pub.id, pub.bibtex)}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border px-2.5 font-mono-tech font-medium transition-colors hover:opacity-80"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: copiedId === pub.id ? 'var(--accent-field-soft)' : 'transparent',
                  color: copiedId === pub.id ? 'var(--accent-field)' : 'var(--ink)',
                }}
              >
                {copiedId === pub.id ? (
                  <>
                    <Check className="h-3 w-3" />
                    {lang === 'zh' ? '已复制 BibTeX' : 'Copied BibTeX'}
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    BibTeX
                  </>
                )}
              </button>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm" style={{ color: 'var(--muted)' }}>
            {lang === 'zh' ? '没有匹配的论文，试试清空筛选条件。' : 'No matching publications. Try clearing the filters.'}
          </div>
        )}
      </div>

      {!featuredOnly && (
        <section className="mt-14">
          <div className="mb-5 flex items-center gap-2">
            <Award className="h-5 w-5" style={{ color: 'var(--accent-field)' }} />
            <h2 className="font-display text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
              {lang === 'zh' ? '发明专利' : 'Invention Patents'}
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {PATENTS.map((pat) => (
              <div
                key={pat.id}
                className="rounded-xl border p-5"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-raised)' }}
              >
                <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
                  <span
                    className="rounded px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor:
                        pat.status === 'granted'
                          ? 'var(--accent-field-soft)'
                          : 'var(--accent-flame-soft)',
                      color:
                        pat.status === 'granted' ? 'var(--accent-field)' : 'var(--accent-flame)',
                    }}
                  >
                    {pat.status === 'granted'
                      ? lang === 'zh'
                        ? '已授权发明专利'
                        : 'Granted Patent'
                      : lang === 'zh'
                        ? '发明专利公开'
                        : 'Published Patent'}
                  </span>
                  <span style={{ color: 'var(--subtle)' }}>{pat.number}</span>
                </div>
                <h3 className="mt-2.5 font-display text-base font-semibold leading-snug" style={{ color: 'var(--ink)' }}>
                  {lang === 'zh' ? pat.titleZh : pat.titleEn}
                </h3>
                <p className="mt-1.5 text-sm" style={{ color: 'var(--muted)' }}>
                  {lang === 'zh' ? pat.inventorsZh : pat.inventorsEn}
                </p>
                <div className="mt-3 font-mono-tech text-xs" style={{ color: 'var(--subtle)' }}>
                  {lang === 'zh' ? pat.applicantZh : pat.applicantEn} · {pat.date}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
