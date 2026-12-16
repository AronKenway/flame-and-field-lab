import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Calendar, X, Hand } from 'lucide-react';
import AccordionGallery from '@/components/rb/AccordionGallery';
import Stack from '@/components/rb/Stack';
import { LAB_ALBUMS, LAB_PHOTOS, type AlbumKey, type LabPhoto } from '@/data/photos';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

interface Props {
  mode?: 'home' | 'full';
}

export default function PhotoGallery({ mode = 'full' }: Props) {
  const lang = useSiteLang();
  const theme = useSiteTheme();
  const [albumFilter, setAlbumFilter] = useState<'all' | AlbumKey>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [stackActiveIdx, setStackActiveIdx] = useState(0);

  const visiblePhotos: LabPhoto[] = useMemo(() => {
    if (mode === 'home') return LAB_PHOTOS;
    return albumFilter === 'all'
      ? LAB_PHOTOS
      : LAB_PHOTOS.filter((p) => p.album === albumFilter);
  }, [mode, albumFilter]);

  const nanbeiHighlights = useMemo(
    () => LAB_PHOTOS.filter((p) => p.album === 'nanbei' && p.featuredOnHome),
    []
  );

  // Interactive physical print stack: Nanjing conference shots + best candid Nanbei shots
  const deckPhotos = useMemo(() => {
    const ids = [
      'nanjing-talk',
      'nanjing-group-4',
      'nanjing-group-3',
      'nanbei-picnic-camera',
      'nanbei-vlog-smile',
      'nanbei-twilight-lake',
    ];
    return ids
      .map((id) => LAB_PHOTOS.find((p) => p.id === id))
      .filter((p): p is LabPhoto => Boolean(p));
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % visiblePhotos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, visiblePhotos.length]);

  const activePhoto = lightboxIndex !== null ? visiblePhotos[lightboxIndex] : null;
  const openPhoto = (photo: LabPhoto) => {
    const idx = visiblePhotos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const accordionItems = useMemo(
    () =>
      nanbeiHighlights.map((p) => ({
        image: p.thumb,
        alt: lang === 'zh' ? p.altZh : p.altEn,
        label: lang === 'zh' ? p.storyZh : p.storyEn,
      })),
    [nanbeiHighlights, lang]
  );

  const stackCards = useMemo(
    () =>
      deckPhotos.map((p) => (
        <div key={p.id} className="relative h-full w-full overflow-hidden bg-zinc-100">
          <img
            src={p.thumb}
            alt={lang === 'zh' ? p.altZh : p.altEn}
            className="h-full w-full select-none object-cover pointer-events-none"
            style={{
              objectPosition: p.orientation === 'portrait' ? 'center 22%' : 'center',
            }}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-4 pt-10 pb-3.5 text-white">
            <div className="font-mono-tech text-[10px] uppercase tracking-wider text-white/75">
              {p.date} · {lang === 'zh' ? p.locationZh : p.locationEn}
            </div>
            <div className="mt-0.5 text-xs font-medium leading-snug">
              {lang === 'zh' ? p.storyZh : p.storyEn}
            </div>
          </div>
        </div>
      )),
    [deckPhotos, lang]
  );

  const currentDeckPhoto = deckPhotos[stackActiveIdx % Math.max(1, deckPhotos.length)];

  return (
    <div>
      {mode === 'home' ? (
        <div className="flex flex-col gap-16">
          {/* 1. Nanbei Lake Interactive React Bits AccordionGallery */}
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <div
                  className="mb-2 flex items-center gap-3 font-mono-tech text-xs"
                  style={{ color: 'var(--subtle)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {LAB_ALBUMS.nanbei.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {lang === 'zh' ? LAB_ALBUMS.nanbei.locationZh : LAB_ALBUMS.nanbei.locationEn}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold sm:text-3xl" style={{ color: 'var(--ink)' }}>
                  {lang === 'zh' ? LAB_ALBUMS.nanbei.titleZh : LAB_ALBUMS.nanbei.titleEn}
                </h3>
              </div>
              <p className="m-0 max-w-md text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {lang === 'zh' ? LAB_ALBUMS.nanbei.blurbZh : LAB_ALBUMS.nanbei.blurbEn}
              </p>
            </div>

            {/* Desktop: Fluid GSAP Expanding Accordion Gallery */}
            <div className="hidden md:block">
              <AccordionGallery
                items={accordionItems}
                defaultIndex={0}
                height={470}
                gap={10}
                radius={18}
                expandRatio={0.5}
                tilt={3}
                parallax={0.35}
                grayscale={false}
                showLabels={true}
                accentColor="#FF4D1C"
                overlayColor="#09090B"
                textColor="#FFFFFF"
                trigger="hover"
                onItemClick={(i) => {
                  const p = nanbeiHighlights[i];
                  if (p) openPhoto(p);
                }}
              />
            </div>

            {/* Mobile: Crisp 2-col responsive photo grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
              {nanbeiHighlights.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openPhoto(photo)}
                  className="photo-frame block aspect-[4/3] w-full cursor-pointer rounded-2xl border p-0"
                  style={{ borderColor: 'var(--border)' }}
                  aria-label={lang === 'zh' ? photo.altZh : photo.altEn}
                >
                  <img
                    src={photo.thumb}
                    alt={lang === 'zh' ? photo.altZh : photo.altEn}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* 2. Interactive Draggable Photo Stack: Nanjing Conference & Candid Prints */}
          <div
            className="grid grid-cols-1 items-center gap-10 rounded-3xl border p-6 sm:p-10 lg:grid-cols-12"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <div className="lg:col-span-6">
              <div
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-tech text-[11px]"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--muted)',
                }}
              >
                <Hand className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {lang === 'zh' ? '可拖拽 / 点击翻牌' : 'Drag or click the photo stack'}
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold sm:text-3xl" style={{ color: 'var(--ink)' }}>
                {lang === 'zh' ? LAB_ALBUMS.nanjing.titleZh : LAB_ALBUMS.nanjing.titleEn}
              </h3>

              <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--muted)' }}>
                {lang === 'zh' ? LAB_ALBUMS.nanjing.blurbZh : LAB_ALBUMS.nanjing.blurbEn}
              </p>

              {currentDeckPhoto && (
                <div
                  className="mt-6 rounded-2xl border p-4"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
                >
                  <div className="flex items-center justify-between font-mono-tech text-[11px]" style={{ color: 'var(--subtle)' }}>
                    <span>
                      {currentDeckPhoto.date} ·{' '}
                      {lang === 'zh' ? currentDeckPhoto.locationZh : currentDeckPhoto.locationEn}
                    </span>
                    <span>
                      {(stackActiveIdx % deckPhotos.length) + 1} / {deckPhotos.length}
                    </span>
                  </div>
                  <p className="mt-1.5 mb-0 text-sm font-medium" style={{ color: 'var(--ink)' }}>
                    {lang === 'zh' ? currentDeckPhoto.storyZh : currentDeckPhoto.storyEn}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href="/life" className="btn-pill-dark">
                  {lang === 'zh' ? '浏览全部 15 张照片' : 'Open Full Gallery (15)'}
                </a>
                {currentDeckPhoto && (
                  <button
                    type="button"
                    onClick={() => openPhoto(currentDeckPhoto)}
                    className="btn-pill-ghost"
                  >
                    {lang === 'zh' ? '查看当前高清大图' : 'Inspect Full Res'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-center py-6 lg:col-span-6">
              <div className="h-[340px] w-full max-w-[420px] sm:h-[380px]">
                <Stack
                  cards={stackCards}
                  layout="fan"
                  visible={4}
                  spread={14}
                  radius={20}
                  frame={6}
                  frameColor={theme === 'dark' ? '#1c1c20' : '#ffffff'}
                  shadow={true}
                  tilt={6}
                  sendToBackOnClick={true}
                  onChange={(idx) => setStackActiveIdx(idx)}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Full /life page: Filter Pills + Clean Editorial Photo Grid */
        <div>
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', en: `All Moments (${LAB_PHOTOS.length})`, zh: `全部瞬间 (${LAB_PHOTOS.length})` },
                {
                  key: 'nanbei',
                  en: 'Nanbei Lake Outing (2026.04.19)',
                  zh: '南北湖春游骑行露营 (2026.04.19)',
                },
                {
                  key: 'nanjing',
                  en: 'Nanjing Conference (2026)',
                  zh: '南京 · 多相流学术会议 (2026)',
                },
              ] as const
            ).map((tab) => {
              const active = albumFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setAlbumFilter(tab.key);
                    setLightboxIndex(null);
                  }}
                  className="min-h-[40px] cursor-pointer rounded-full border px-4 text-sm font-medium transition-all"
                  style={{
                    borderColor: active ? 'var(--ink)' : 'var(--border-strong)',
                    backgroundColor: active ? 'var(--ink)' : 'var(--bg)',
                    color: active ? 'var(--bg)' : 'var(--ink)',
                  }}
                >
                  {lang === 'zh' ? tab.zh : tab.en}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openPhoto(photo)}
                className="photo-frame group relative block aspect-[4/3] w-full cursor-pointer rounded-2xl border p-0 text-left"
                style={{ borderColor: 'var(--border)' }}
                aria-label={lang === 'zh' ? photo.altZh : photo.altEn}
              >
                <img
                  src={photo.thumb}
                  alt={lang === 'zh' ? photo.altZh : photo.altEn}
                  width={photo.width}
                  height={photo.height}
                  decoding="async"
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: photo.orientation === 'portrait' ? 'center 22%' : 'center',
                  }}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-4 pt-8 pb-3 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="font-mono-tech text-[10px] text-white/80">
                    {photo.date} · {lang === 'zh' ? photo.locationZh : photo.locationEn}
                  </div>
                  <div className="mt-0.5 text-xs font-medium">
                    {lang === 'zh' ? photo.storyZh : photo.storyEn}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full-Resolution Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'zh' ? activePhoto.altZh : activePhoto.altEn}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border bg-[#0e0e10] text-white"
            style={{ borderColor: 'rgba(255,255,255,0.12)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-3 font-mono-tech text-white/75">
                <span>{activePhoto.date}</span>
                <span>·</span>
                <span>{lang === 'zh' ? activePhoto.locationZh : activePhoto.locationEn}</span>
                <span>·</span>
                <span>
                  {lightboxIndex + 1} / {visiblePhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label={lang === 'zh' ? '关闭预览' : 'Close viewer'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black/50 p-3 sm:p-5">
              <img
                src={activePhoto.src}
                alt={lang === 'zh' ? activePhoto.altZh : activePhoto.altEn}
                className="max-h-[68vh] w-auto max-w-full rounded-xl object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length)
                }
                className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label={lang === 'zh' ? '上一张' : 'Previous photo'}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % visiblePhotos.length)}
                className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label={lang === 'zh' ? '下一张' : 'Next photo'}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="border-t border-white/10 px-5 py-3.5 text-sm text-white/85">
              {lang === 'zh' ? activePhoto.storyZh : activePhoto.storyEn}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
