import { ArrowRight } from 'lucide-react';
import { IF_YEAR, JOURNAL_IF, PAPERS } from '@/data/papers';
import T from '@/components/T';

// Home page #publications: the first pages of the team's papers drifting past in an endless
// strip (pauses on hover; no motion when the visitor asks for reduced motion, then it scrolls by
// hand). Each cover leads to the paper in the full list. Top right: total impact factor; bottom:
// paper counts (left) and "More" to /publications (right).
// Plain hero style: one typeface, white and the red accent.

// Sum of the latest JCR impact factor of each journal paper's journal (a journal counts once per
// paper); null until every journal has a value, so a partial sum is never shown
const journalPapers = PAPERS.filter((p) => p.kind === 'journal');
const totalIF = journalPapers.every((p) => JOURNAL_IF[p.venue] !== undefined)
  ? journalPapers.reduce((s, p) => s + JOURNAL_IF[p.venue], 0)
  : null;

export default function PaperShelf() {
  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };

  // Only the newest covers drift past; the rest are one click away under More. 12 keeps one set
  // wider than a 2560px window, which the seamless loop needs.
  const SHELF_SIZE = 12;
  const covers = PAPERS.filter((p) => p.cover)
    .sort((a, b) => b.year - a.year)
    .slice(0, SHELF_SIZE);
  const n = (k: string) => PAPERS.filter((p) => p.kind === k).length;
  const total = PAPERS.length;
  // ~4.5 s per cover, so the drift speed does not depend on how many covers there are
  const duration = `${covers.length * 4.5}s`;

  const card = (p: (typeof covers)[number], copy: number) => (
    <a
      key={`${copy}-${p.id}`}
      href={`/publications#${p.id}`}
      className="paper-card group mr-6 block w-[180px] shrink-0 sm:mr-8 sm:w-[220px]"
      aria-hidden={copy === 1 ? 'true' : undefined}
      tabIndex={copy === 1 ? -1 : undefined}
    >
      <div className="aspect-[3/4] overflow-hidden rounded-[3px] bg-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:-translate-y-1.5">
        <img
          src={p.cover}
          alt={copy === 1 ? '' : `${p.title} — ${p.venue}, ${p.year}`}
          width={720}
          height={960}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
      </div>
      <p className="m-0 mt-3 line-clamp-2 text-[0.95rem] font-semibold leading-snug" style={{ color: 'var(--accent)' }}>
        {p.venue}
      </p>
      <p className="m-0 mt-0.5 text-[0.95rem] tabular-nums">{p.year}</p>
    </a>
  );

  return (
    <div style={face}>
      <div className="wrap flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            <T zh="论文成果" en="Publications" />
          </p>
          <h2 className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
            <T zh="代表论文" en="Selected Papers" />
          </h2>
        </div>
        {/* top right: total impact factor of the journal papers (shown once every journal has a
            checked JCR value in JOURNAL_IF) */}
        {totalIF !== null && (
          <div className="md:text-right">
            <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
              <T zh={`总影响因子（JCR ${IF_YEAR}）`} en={`Total impact factor (JCR ${IF_YEAR})`} />
            </p>
            <p className="m-0 mt-1 text-[2rem] font-bold leading-tight tracking-tight tabular-nums sm:text-[2.25rem]">
              {totalIF.toFixed(1)}
            </p>
          </div>
        )}
      </div>

      {/* Endless strip: two identical sets, the track slides by one set (-50%) and repeats */}
      <div className="paper-strip mt-12 overflow-hidden py-2">
        <div className="paper-track flex w-max" style={{ animationDuration: duration }}>
          {covers.map((p) => card(p, 0))}
          {covers.map((p) => card(p, 1))}
        </div>
      </div>

      {/* bottom: counts on the left, More on the right */}
      <div className="wrap mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className={`${text} m-0`}>
          <T
            zh={`国际期刊 ${n('journal')} 篇 · 国际会议 ${n('conference')} 篇 · 国内期刊 ${n('cn')} 篇`}
            en={`${n('journal')} journal papers · ${n('conference')} conference paper · ${n('cn')} in Chinese journals`}
          />
        </p>
        <a
          href="/publications"
          className={`${text} inline-flex items-center gap-2 font-semibold hover:underline`}
          style={{ color: 'var(--ink)' }}
        >
          <T zh={`更多（全部 ${total} 篇）`} en={`More (all ${total})`} />
          <ArrowRight className="h-4 w-4" style={{ color: 'var(--accent)' }} />
        </a>
      </div>
    </div>
  );
}
