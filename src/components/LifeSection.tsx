import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import AccordionGallery from '@/components/rb/AccordionGallery';
import Stack from '@/components/rb/Stack';
import Lightbox from '@/components/Lightbox';
import T from '@/components/T';
import { CONF_2026, SPRING_2026, homePhotos, src, thumb, type Album } from '@/data/photos';
import { MEMBERS } from '@/data/members';

// Home page #people, in the plain style of the sections above (one typeface, white and the red
// accent), photos only, no captions:
//   spring outing: React Bits AccordionGallery, the panel under the pointer opens (desktop);
//                  a swipeable row of cards on phones and tablets
//   conference:    title on the left, React Bits Stack of all its photos on the right (drag or
//                  "next" to flip, click for full size)
// Bottom: member counts (left) and More (right) to /people (members and every photo).

export default function LifeSection() {
  const text = 'text-[1.0625rem] leading-[1.7] 2xl:text-[1.125rem]';
  const face = { fontFamily: 'var(--font-display)', color: 'var(--ink)' };
  const count = (r: string) => MEMBERS.filter((m) => m.role === r).length;

  const spring = homePhotos(SPRING_2026);
  const conf = homePhotos(CONF_2026);
  const [springOpen, setSpringOpen] = useState<number | null>(null);
  const [confOpen, setConfOpen] = useState<number | null>(null);
  const [confTop, setConfTop] = useState(0);
  const stackApi = useRef<{ next: () => void } | null>(null);

  const meta = (a: Album, cls = '') => (
    <p className={`${text} m-0 tabular-nums ${cls}`}>
      {a.date} · <T zh={a.placeZh} en={a.placeEn} />
    </p>
  );

  return (
    <div style={face}>
      {/* spring outing */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            <T zh="成员与团建" en="People" />
          </p>
          <h2 className="m-0 mt-2 text-[2.25rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
            <T zh={SPRING_2026.titleZh} en={SPRING_2026.titleEn} />
          </h2>
        </div>
        {meta(SPRING_2026, 'md:text-right')}
      </div>

      <div className="mt-10 hidden lg:block">
        <AccordionGallery
          items={spring.map((p) => ({ image: src(SPRING_2026, p), alt: '', position: SPRING_2026.pos?.[p.name] }))}
          defaultIndex={0}
          height={460}
          gap={12}
          radius={14}
          expandRatio={0.46}
          duration={0.5}
          ease="power3.out"
          tilt={0}
          parallax={0.25}
          grayscale={false}
          showLabels={false}
          overlayColor="#09090B"
          accentColor="#FF4D1C"
          trigger="hover"
          onItemClick={(i) => setSpringOpen(i)}
        />
      </div>
      <div className="-mx-1 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] lg:hidden">
        {spring.map((p, i) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setSpringOpen(i)}
            className="photo-card relative aspect-[4/3] w-[82%] shrink-0 snap-start overflow-hidden rounded-[14px] border-0 p-0 sm:w-[58%]"
            aria-label={`${SPRING_2026.titleZh} ${i + 1}`}
          >
            <img
              src={thumb(SPRING_2026, p)}
              alt=""
              loading="lazy"
              decoding="async"
              className="block h-full w-full object-cover"
              style={{ objectPosition: SPRING_2026.pos?.[p.name] ?? 'center' }}
            />
          </button>
        ))}
      </div>
      <Lightbox album={SPRING_2026} photos={spring} index={springOpen} onIndex={setSpringOpen} />

      {/* conference */}
      <div className="mt-20 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className={`${text} m-0 font-semibold`} style={{ color: 'var(--accent)' }}>
            <T zh="学术会议" en="Conferences" />
          </p>
          <h3 className="m-0 mt-2 text-balance text-[1.75rem] font-bold leading-tight tracking-tight sm:text-[2.25rem]">
            <T zh={CONF_2026.titleZh} en={CONF_2026.titleEn} />
          </h3>
          {meta(CONF_2026, 'mt-3')}
          <div className="mt-8 flex items-center gap-4">
            <button
              type="button"
              onClick={() => stackApi.current?.next()}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border bg-transparent transition-transform duration-150 active:scale-95"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
              aria-label="Next photo"
            >
              <ArrowRight className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            </button>
            <span className={`${text} tabular-nums`}>
              {confTop + 1} / {conf.length}
            </span>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="mx-auto aspect-[3/2] w-[88%] max-w-[620px] lg:mr-6">
            <Stack
              cards={conf.map((p) => (
                <div key={p.name} className="relative h-full w-full">
                  <img
                    src={thumb(CONF_2026, p)}
                    alt=""
                    draggable={false}
                    style={{ objectPosition: CONF_2026.pos?.[p.name] ?? 'center' }}
                  />
                  <span
                    className="pointer-events-none absolute inset-0"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10)', borderRadius: 'inherit' }}
                  />
                </div>
              ))}
              layout="fan"
              visible={3}
              spread={0.5}
              depth={0.5}
              radius={14}
              frame={0}
              shadow
              tilt={10}
              threshold={80}
              onChange={setConfTop}
              onCardClick={(i) => setConfOpen(i)}
              apiRef={stackApi}
            />
          </div>
        </div>
      </div>
      <Lightbox album={CONF_2026} photos={conf} index={confOpen} onIndex={setConfOpen} />

      <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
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
