import { ArrowRight } from 'lucide-react';
import PhotoRows from '@/components/PhotoRows';
import T from '@/components/T';
import { CONF_2026, SPRING_2026, homePhotos, type Album } from '@/data/photos';
import { MEMBERS } from '@/data/members';

// Home page #people, in the plain style of the sections above (one typeface, white and the red
// accent): the spring outing, then the conference, photos only. Bottom: member counts (left) and
// More (right) to /people, which has the members and every photo.

export default function LifeSection() {
  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };
  const count = (r: string) => MEMBERS.filter((m) => m.role === r).length;

  const meta = (a: Album) => (
    <p className={`${text} m-0 tabular-nums md:text-right`}>
      {a.date} · <T zh={a.placeZh} en={a.placeEn} />
    </p>
  );

  return (
    <div style={face}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            <T zh="成员与团建" en="People" />
          </p>
          <h2 className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
            <T zh={SPRING_2026.titleZh} en={SPRING_2026.titleEn} />
          </h2>
        </div>
        {meta(SPRING_2026)}
      </div>
      <div className="mt-10">
        <PhotoRows album={SPRING_2026} photos={homePhotos(SPRING_2026)} />
      </div>

      <div className="mt-16 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            <T zh="学术会议" en="Conferences" />
          </p>
          <h3 className="m-0 mt-2 text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2rem]">
            <T zh={CONF_2026.titleZh} en={CONF_2026.titleEn} />
          </h3>
        </div>
        {meta(CONF_2026)}
      </div>
      <div className="mt-8">
        <PhotoRows album={CONF_2026} photos={homePhotos(CONF_2026)} target={3.6} targetMobile={1.4} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className={`${text} m-0`}>
          <T
            zh={`导师 ${count('pi')} 人 · 博士研究生 ${count('phd')} 人 · 硕士研究生 ${count('master')} 人`}
            en={`${count('pi')} supervisor · ${count('phd')} PhD student · ${count('master')} master's students`}
          />
        </p>
        <a
          href="/people"
          className={`${text} inline-flex items-center gap-2 font-semibold hover:underline`}
          style={{ color: 'var(--ink)' }}
        >
          <T zh="更多（成员与全部照片）" en="More (members and all photos)" />
          <ArrowRight className="h-4 w-4" style={{ color: 'var(--accent)' }} />
        </a>
      </div>
    </div>
  );
}
