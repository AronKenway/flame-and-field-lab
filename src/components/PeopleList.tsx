import type { ReactNode } from 'react';
import PhotoRows from '@/components/PhotoRows';
import T from '@/components/T';
import { ALBUMS, type Album } from '@/data/photos';
import { MEMBERS, PI_INFO, type Member } from '@/data/members';
import { SITE_CONFIG } from '@/config/site';

// /people: detail page of the home page's #people section, in the /publications layout (section
// heading with the count in red). Supervisor; PhD students; master's students, by cohort (older
// first); then every photo of each album, without captions.

export default function PeopleList() {
  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };

  const of = (r: Member['role']) => MEMBERS.filter((m) => m.role === r);
  const pi = of('pi')[0];

  const portrait = (m: Member) => (
    <div className="photo-card relative aspect-[3/4] w-full overflow-hidden rounded-[12px]" style={{ backgroundColor: 'var(--surface)' }}>
      <img
        src={m.photo}
        alt={m.nameZh}
        width={m.w}
        height={m.h}
        loading="lazy"
        decoding="async"
        className="block h-full w-full object-cover"
      />
    </div>
  );

  const card = (m: Member) => (
    <li key={m.id} id={m.id} className="scroll-mt-24">
      {portrait(m)}
      <p className="m-0 mt-4 text-[1.375rem] font-bold leading-tight">
        <T zh={m.nameZh} en={m.nameEn} />
      </p>
    </li>
  );

  // members of one degree, one row per cohort, cohort on the left (desktop)
  const byCohort = (list: Member[]) =>
    [...new Set(list.map((m) => m.cohort!))]
      .sort((a, b) => a - b)
      .map((y) => (
        <div key={y} className="grid grid-cols-1 gap-x-8 pt-8 lg:grid-cols-12">
          <p className="m-0 mb-4 text-[1.5rem] font-bold tabular-nums lg:col-span-2">
            <T zh={`${y} 级`} en={`Entered ${y}`} />
          </p>
          <ol className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-10 p-0 sm:grid-cols-3 lg:col-span-10 lg:grid-cols-4">
            {list.filter((m) => m.cohort === y).map(card)}
          </ol>
        </div>
      ));

  // heading: grey rule across, a red rule as wide as title + count on top of it (.rule-head);
  // the date/place sits at the right end on wider screens, under the rule on phones
  const section = (label: ReactNode, count: number, body: ReactNode, aside?: ReactNode) => (
    <section className="mt-16">
      <div className="flex items-baseline border-b pb-4" style={{ borderColor: 'var(--border)' }}>
        <h2 className="rule-head m-0 inline-flex items-baseline gap-4 text-[1.75rem] font-bold tracking-tight">
          {label}
          <span className={`${text} font-semibold`} style={{ color: 'var(--accent)' }}>
            {count}
          </span>
        </h2>
        {aside && <span className={`${text} ml-auto hidden font-normal tabular-nums sm:inline`}>{aside}</span>}
      </div>
      {aside && <p className={`${text} m-0 mt-4 tabular-nums sm:hidden`}>{aside}</p>}
      {body}
    </section>
  );

  const album = (a: Album) =>
    section(
      a.kind === 'conference' ? <T zh="学术会议" en="Conferences" /> : <T zh={a.titleZh} en={a.titleEn} />,
      a.photos.length,
      <div className="pt-8">
        {a.kind === 'conference' && (
          <p className="m-0 mb-6 text-[1.25rem] font-semibold">
            <T zh={a.titleZh} en={a.titleEn} />
          </p>
        )}
        {/* the 5 conference photos as 2 + 3 rows rather than one flat row */}
        <PhotoRows album={a} photos={a.photos} target={a.kind === 'conference' ? 2.8 : 3.4} />
      </div>,
      <>
        {a.date} · <T zh={a.placeZh} en={a.placeEn} />
      </>,
    );

  return (
    <div style={face}>
      <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
        <T zh="成员与团建" en="People" />
      </p>
      <h1 className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
        <T zh="小组成员" en="Team Members" />
      </h1>

      {section(
        <T zh="导师" en="Supervisor" />,
        1,
        <div id={pi.id} className="grid grid-cols-1 gap-x-8 gap-y-6 pt-8 sm:grid-cols-[minmax(0,220px)_1fr] lg:grid-cols-12">
          <div className="w-[60%] sm:w-full lg:col-span-3 lg:col-start-3">{portrait(pi)}</div>
          <div className="lg:col-span-7">
            <p className="m-0 text-[2rem] font-bold leading-tight">
              <T zh={pi.nameZh} en={pi.nameEn} />
            </p>
            <p className={`${text} m-0 mt-3`}>
              <T zh={PI_INFO.unitZh} en={PI_INFO.unitEn} />
            </p>
            <p className={`${text} m-0 mt-3`}>
              <span className="font-semibold">
                <T zh="研究方向：" en="Research: " />
              </span>
              <T zh={PI_INFO.researchZh} en={PI_INFO.researchEn} />
            </p>
            <a
              href={`mailto:${SITE_CONFIG.urls.contactEmail}`}
              className={`${text} mt-3 inline-block font-semibold hover:underline`}
              style={{ color: 'var(--accent)' }}
            >
              {SITE_CONFIG.urls.contactEmail}
            </a>
          </div>
        </div>,
      )}
      {section(<T zh="博士研究生" en="PhD Students" />, of('phd').length, byCohort(of('phd')))}
      {section(<T zh="硕士研究生" en="Master's Students" />, of('master').length, byCohort(of('master')))}

      {ALBUMS.map((a) => (
        <div key={a.slug} id={a.slug} className="scroll-mt-24">
          {album(a)}
        </div>
      ))}
    </div>
  );
}
