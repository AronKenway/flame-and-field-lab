import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PAPERS, PATENTS, type Paper, type Patent } from '@/data/papers';
import T from '@/components/T';

// /publications: every paper and patent, plain hero style (one typeface, white and the red
// accent). Sections: international journals, conference, Chinese journals, patents; each grouped
// by year (year on the left on desktop). Paper rows: first page (if we have it), title, authors
// (the PI's name in red), venue and DOI. Rows carry the paper id as anchor (home covers link here).

const PI = /(Zhitian Niu[#*]?|牛志田[#*]?)/;

function Authors({ s }: { s: string }) {
  return (
    <>
      {s.split(PI).map((part, i) =>
        PI.test(part) ? (
          <span key={i} className="font-semibold" style={{ color: 'var(--accent)' }}>
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function PaperList() {
  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };
  const titleCls = 'm-0 text-[1.125rem] font-semibold leading-snug 2xl:text-[1.25rem]';

  const of = (k: Paper['kind']) => PAPERS.filter((p) => p.kind === k);
  const journals = of('journal');
  const conf = of('conference');
  const cn = of('cn');

  const paper = (p: Paper) => (
    <li
      key={p.id}
      id={p.id}
      className="grid scroll-mt-24 grid-cols-[56px_1fr] gap-x-5 border-b py-6 sm:grid-cols-[72px_1fr] sm:gap-x-7"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* first page, or an empty frame of the same size */}
      <div
        className="aspect-[3/4] w-full overflow-hidden rounded-[2px]"
        style={p.cover ? { backgroundColor: '#fff' } : { border: '1px solid var(--border)' }}
      >
        {p.cover && (
          <img
            src={p.cover}
            alt=""
            width={720}
            height={960}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
        )}
      </div>
      <div className="min-w-0">
        <p className={titleCls}>{p.title}</p>
        <p className={`${text} m-0 mt-2`}>
          <Authors s={p.authors} />
        </p>
        <p className={`${text} m-0 mt-1`}>
          <span className="font-semibold">{p.venue}</span>, {p.year}, {p.cite}
          {p.doi && (
            <a
              href={`https://doi.org/${p.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-3 inline-flex items-center gap-1 font-semibold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              DOI
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </p>
      </div>
    </li>
  );

  const patent = (t: Patent) => (
    <li key={t.id} id={t.id} className="scroll-mt-24 border-b py-6" style={{ borderColor: 'var(--border)' }}>
      <p className={titleCls}>
        <T zh={t.titleZh} en={t.titleEn} />
      </p>
      <p className={`${text} m-0 mt-2`}>
        <T zh={<Authors s={t.inventorsZh} />} en={<Authors s={t.inventorsEn} />} />
      </p>
      <p className={`${text} m-0 mt-1`}>
        <span className="font-semibold">{t.number}</span>
        {' · '}
        {t.status === 'granted' ? <T zh="已授权" en="Granted" /> : <T zh="已公开" en="Published" />}
        {' · '}
        <T zh={t.applicantZh} en={t.applicantEn} />, {t.date}
      </p>
    </li>
  );

  // grouped by year: the year on the left (desktop), the items on the right
  const byYear = <T extends { year: number }>(items: T[], render: (x: T) => ReactNode) =>
    [...new Set(items.map((x) => x.year))]
      .sort((a, b) => b - a)
      .map((y) => (
        <div key={y} className="grid grid-cols-1 gap-x-8 lg:grid-cols-12">
          <p className="m-0 pt-6 text-[1.5rem] font-bold tabular-nums lg:col-span-2">{y}</p>
          <ol className="m-0 list-none p-0 lg:col-span-10">{items.filter((x) => x.year === y).map(render)}</ol>
        </div>
      ));

  const section = (label: ReactNode, count: number, body: ReactNode) => (
    <section className="mt-16">
      <h2
        className="m-0 flex items-baseline gap-4 border-b pb-4 text-[1.75rem] font-bold tracking-tight"
        style={{ borderColor: 'var(--border)' }}
      >
        {label}
        <span className={`${text} font-semibold`} style={{ color: 'var(--accent)' }}>
          {count}
        </span>
      </h2>
      {body}
    </section>
  );

  return (
    <div style={face}>
      <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
        <T zh="论文成果" en="Publications" />
      </p>
      <h1 className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
        <T zh="全部论文与专利" en="All Papers and Patents" />
      </h1>

      {section(<T zh="国际期刊论文" en="Journal Papers" />, journals.length, byYear(journals, paper))}
      {section(<T zh="国际会议论文" en="Conference Paper" />, conf.length, byYear(conf, paper))}
      {section(<T zh="国内期刊论文" en="Papers in Chinese Journals" />, cn.length, byYear(cn, paper))}
      {section(<T zh="发明专利" en="Invention Patents" />, PATENTS.length, byYear(PATENTS, patent))}
    </div>
  );
}
