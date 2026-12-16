import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Calendar, X } from 'lucide-react';
import { LAB_ALBUMS, LAB_PHOTOS, type AlbumKey, type LabPhoto } from '@/data/photos';
import { useSiteLang } from '@/lib/usePreferences';

interface Props {
  mode?: 'home' | 'full';
}

export default function PhotoGallery({ mode = 'full' }: Props) {
  const lang = useSiteLang();
  const [albumFilter, setAlbumFilter] = useState<'all' | AlbumKey>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos: LabPhoto[] =
    mode === 'home'
      ? LAB_PHOTOS.filter((p) => p.featuredOnHome)
      : albumFilter === 'all'
        ? LAB_PHOTOS
        : LAB_PHOTOS.filter((p) => p.album === albumFilter);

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

  const nanbeiHome = visiblePhotos.filter((p) => p.album === 'nanbei');
  const nanjingHome = visiblePhotos.filter((p) => p.album === 'nanjing');

  const openPhoto = (photo: LabPhoto) => {
    const idx = visiblePhotos.findIndex((p) => p.id === photo.id);
    if (idx >= 0) setLightboxIndex(idx);
  };

  return (
    <div>
      {mode === 'full' && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', en: `All Moments (${LAB_PHOTOS.length})`, zh: `全部瞬间 (${LAB_PHOTOS.length})` },
              {
                key: 'nanbei',
                en: 'Nanbei Lake Spring Outing (2026.04.19)',
                zh: '南北湖春游骑行与露营 (2026.04.19)',
              },
              {
                key: 'nanjing',
                en: 'Nanjing Multiphase Flow Conf. (2026)',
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
                className="min-h-[42px] cursor-pointer rounded-lg border px-4 text-sm font-medium transition-colors"
                style={{
                  borderColor: active ? 'var(--ink)' : 'var(--border-strong)',
                  backgroundColor: active ? 'var(--ink)' : 'var(--surface-raised)',
                  color: active ? 'var(--bg)' : 'var(--ink)',
                }}
              >
                {lang === 'zh' ? tab.zh : tab.en}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'home' ? (
        <div className="flex flex-col gap-12">
          {/* Album 1: Nanbei Lake Outing Editorial Spread */}
          <div>
            <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <div
                  className="mb-1.5 flex items-center gap-3 font-mono-tech text-xs"
                  style={{ color: 'var(--accent-field)' }}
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
                <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--ink)' }}>
                  {lang === 'zh' ? LAB_ALBUMS.nanbei.titleZh : LAB_ALBUMS.nanbei.titleEn}
                </h3>
              </div>
              <p className="m-0 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {lang === 'zh' ? LAB_ALBUMS.nanbei.blurbZh : LAB_ALBUMS.nanbei.blurbEn}
              </p>
            </div>

            {/* Clean balanced magazine grid — equal row heights, zero orphans */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
              {nanbeiHome.map((photo, idx) => {
                const spanClass =
                  idx === 0
                    ? 'sm:col-span-2 lg:col-span-7 aspect-[3/2] lg:aspect-auto lg:h-[360px]'
                    : idx === 1
                      ? 'sm:col-span-2 lg:col-span-5 aspect-[3/2] lg:aspect-auto lg:h-[360px]'
                      : 'lg:col-span-3 aspect-[4/3]';
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => openPhoto(photo)}
                    className={`photo-frame group relative block w-full cursor-pointer rounded-xl border p-0 text-left ${spanClass}`}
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
                        objectPosition: photo.id === 'nanbei-sunset-snacks' ? 'center 22%' : 'center',
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Album 2: Nanjing Conference Road Trip */}
          <div
            className="rounded-2xl border p-5 sm:p-7"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-raised)' }}
          >
            <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <div
                  className="mb-1.5 flex items-center gap-3 font-mono-tech text-xs"
                  style={{ color: 'var(--accent-flame)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {LAB_ALBUMS.nanjing.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {lang === 'zh' ? LAB_ALBUMS.nanjing.locationZh : LAB_ALBUMS.nanjing.locationEn}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold sm:text-2xl" style={{ color: 'var(--ink)' }}>
                  {lang === 'zh' ? LAB_ALBUMS.nanjing.titleZh : LAB_ALBUMS.nanjing.titleEn}
                </h3>
              </div>
              <p className="m-0 max-w-lg text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {lang === 'zh' ? LAB_ALBUMS.nanjing.blurbZh : LAB_ALBUMS.nanjing.blurbEn}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {nanjingHome.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openPhoto(photo)}
                  className="photo-frame relative block aspect-[3/2] w-full cursor-pointer rounded-xl border p-0"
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
                    />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Full /life page gallery */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openPhoto(photo)}
              className="photo-frame relative block aspect-[4/3] w-full cursor-pointer rounded-xl border p-0"
              style={{ borderColor: 'var(--border)' }}
              aria-label={lang === 'zh' ? photo.altZh : photo.altEn}
            >
              <img
                src={photo.thumb}
                alt={lang === 'zh' ? photo.altZh : photo.altEn}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
                style={{
                  objectPosition: photo.orientation === 'portrait' ? 'center 25%' : 'center',
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Full-Resolution Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'zh' ? activePhoto.altZh : activePhoto.altEn}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border bg-[#161513] text-[#f3f0e8]"
            style={{ borderColor: 'rgba(255,255,255,0.14)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs">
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
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                aria-label={lang === 'zh' ? '关闭预览' : 'Close viewer'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black/40 p-2 sm:p-4">
              <img
                src={activePhoto.src}
                alt={lang === 'zh' ? activePhoto.altZh : activePhoto.altEn}
                className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain"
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
