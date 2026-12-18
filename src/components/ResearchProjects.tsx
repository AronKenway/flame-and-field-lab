import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PROJECTS, type ResearchProject } from '@/data/projects';
import { useSiteLang } from '@/lib/usePreferences';

// Research projects, in the hero's plain style: one typeface, white and the red accent. Each
// row: period and status, funder (red) and title, and the project's span on a time axis (red =
// led, white = participant) with a thin red line at today.
//   scope 'led' (home page, #research): only the projects the team leads, with "More" below
//   scope 'all' (/projects): every project, page heading as h1

// Date the page was written for: used until the browser's own date is known (same on the server
// and on the first client render, so hydration matches), then replaced by today
const AS_OF = Date.UTC(2026, 11, 18);

const ym = (s: string) => {
  const [y, m] = s.split('-').map(Number);
  return { y, m };
};
const status = (p: ResearchProject, t: number): 'upcoming' | 'ongoing' | 'completed' => {
  const s = ym(p.start);
  const e = ym(p.end);
  if (t < Date.UTC(s.y, s.m - 1, 1)) return 'upcoming';
  if (t >= Date.UTC(e.y, e.m, 1)) return 'completed';
  return 'ongoing';
};
const period = (p: ResearchProject) => `${p.start.replace('-', '.')} – ${p.end.replace('-', '.')}`;

// Axis fitted to the projects shown: from the first start year to the year after the last end,
// widened to even years; ticks every 2 years on a short axis, every 4 on a long one
const axisFor = (list: ResearchProject[]) => {
  const y0 = Math.min(...list.map((p) => ym(p.start).y));
  const y1 = Math.max(...list.map((p) => ym(p.end).y)) + 1;
  const from = y0 - (y0 % 2);
  const to = y1 + (y1 % 2);
  const step = to - from > 8 ? 4 : 2;
  const ticks: number[] = [];
  for (let y = from; y <= to; y += step) ticks.push(y);
  if (ticks[ticks.length - 1] !== to) ticks.push(to);
  return { from, to, ticks };
};

const LABELS = {
  zh: { pi: '主持', participant: '参与', upcoming: '即将开展', ongoing: '在研', completed: '已结题' },
  en: { pi: 'Led', participant: 'Participant', upcoming: 'Upcoming', ongoing: 'Ongoing', completed: 'Completed' },
} as const;

export default function ResearchProjects({ scope = 'led' }: { scope?: 'led' | 'all' }) {
  const lang = useSiteLang();
  const zh = lang === 'zh';
  const L = zh ? LABELS.zh : LABELS.en;
  const [now, setNow] = useState(AS_OF);
  useEffect(() => setNow(Date.now()), []);

  const all = scope === 'all';
  const list = all ? PROJECTS : PROJECTS.filter((p) => p.role === 'pi');
  const { from, to, ticks } = axisFor(list);
  const at = (years: number) => (years - from) / (to - from);
  const pos = (s: string, after = false) => {
    const { y, m } = ym(s);
    return at(y + (m - 1 + (after ? 1 : 0)) / 12);
  };
  const d = new Date(now);
  const today = Math.min(1, Math.max(0, at(d.getUTCFullYear() + (d.getUTCMonth() + d.getUTCDate() / 31) / 12)));

  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };
  const led = PROJECTS.filter((p) => p.role === 'pi').length;
  const Heading = all ? 'h1' : 'h2';

  return (
    <div style={face}>
      {/* Section head */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            {zh ? '研究方向' : 'Research'}
          </p>
          <Heading className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
            {all ? (zh ? '全部科研项目' : 'All Research Projects') : zh ? '主持科研项目' : 'Projects We Lead'}
          </Heading>
        </div>
        {all && (
          <p className={`${text} m-0`}>
            {zh
              ? `主持 ${led} 项 · 参与 ${PROJECTS.length - led} 项`
              : `Led ${led} · Participated in ${PROJECTS.length - led}`}
          </p>
        )}
      </div>

      {/* Axis header (desktop): legend on the left, years over the time column */}
      <div className="mt-12 hidden grid-cols-12 gap-8 pb-3 lg:grid">
        <div className="col-span-8 flex items-center gap-6">
          <span className={`${text} inline-flex items-center gap-2`}>
            <span className="inline-block h-1.5 w-6 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            {L.pi}
          </span>
          {all && (
            <span className={`${text} inline-flex items-center gap-2`}>
              <span className="inline-block h-1.5 w-6 rounded-full" style={{ backgroundColor: 'var(--ink)' }} />
              {L.participant}
            </span>
          )}
          <span className={`${text} inline-flex items-center gap-2`}>
            <span className="inline-block h-4 w-px" style={{ backgroundColor: 'var(--accent)' }} />
            {zh ? '今天' : 'Today'}
          </span>
        </div>
        <div className="relative col-span-4 h-7">
          {/* end labels sit inside the axis, the others are centred on their year */}
          {ticks.map((y, i) => (
            <span
              key={y}
              className={`${text} absolute top-0 tabular-nums ${
                i === 0 ? '' : i === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
              }`}
              style={{ left: `${at(y) * 100}%` }}
            >
              {y}
            </span>
          ))}
        </div>
      </div>

      <ol className="m-0 mt-8 list-none border-t p-0 lg:mt-0" style={{ borderColor: 'var(--border)' }}>
        {list.map((p) => {
          const st = status(p, now);
          const x0 = pos(p.start);
          const x1 = pos(p.end, true);
          const color = p.role === 'pi' ? 'var(--accent)' : 'var(--ink)';
          return (
            <li
              key={p.start + p.titleEn}
              className="grid grid-cols-1 gap-x-8 gap-y-2 border-b py-6 lg:grid-cols-12 lg:items-center"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="lg:col-span-2">
                <p className={`${text} m-0 tabular-nums`}>{period(p)}</p>
                <p className={`${text} m-0 font-semibold`} style={{ color: st === 'completed' ? 'var(--ink)' : 'var(--accent)' }}>
                  {L[p.role]} · {L[st]}
                </p>
              </div>
              <div className="lg:col-span-6">
                <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
                  {zh ? p.funderZh : p.funderEn}
                </p>
                <p className="m-0 mt-1 text-[1.25rem] font-semibold leading-snug 2xl:text-[1.375rem]">
                  {zh ? p.titleZh : p.titleEn}
                </p>
              </div>
              {/* span on the time axis, with today's line */}
              <div className="relative hidden min-h-12 lg:col-span-4 lg:block lg:self-stretch" aria-hidden="true">
                <span
                  className="absolute top-1/2 h-px w-full -translate-y-1/2"
                  style={{ backgroundColor: 'var(--border)' }}
                />
                <span
                  className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full"
                  style={{ left: `${x0 * 100}%`, width: `${(x1 - x0) * 100}%`, backgroundColor: color }}
                />
                <span
                  className="absolute -bottom-6 -top-6 w-px"
                  style={{ left: `${today * 100}%`, backgroundColor: 'var(--accent)', opacity: 0.7 }}
                />
              </div>
            </li>
          );
        })}
      </ol>

      {/* Home page: "More" bottom right, to the full list */}
      {!all && (
        <div className="mt-8 flex justify-end">
          <a
            href="/projects"
            className={`${text} inline-flex items-center gap-2 font-semibold hover:underline`}
            style={{ color: 'var(--ink)' }}
          >
            {zh ? `更多（全部 ${PROJECTS.length} 项）` : `More (all ${PROJECTS.length})`}
            <ArrowRight className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          </a>
        </div>
      )}
    </div>
  );
}
