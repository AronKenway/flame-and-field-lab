import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { src, thumb, type Album, type Photo } from '@/data/photos';

// Photos in justified rows: every photo keeps its own aspect ratio (no cropping), the photos of a
// row share one height and the row fills the width. Rows are cut where the summed aspect ratios
// (width / height) reach `target`, separately for desktop and phone; a short last row is merged
// into the one before it. No captions. Click opens a plain viewer (arrows, Esc, counter).

const ratio = (p: Photo) => p.w / p.h;

function toRows(photos: Photo[], target: number) {
  const rows: Photo[][] = [];
  let cur: Photo[] = [];
  let sum = 0;
  for (const p of photos) {
    cur.push(p);
    sum += ratio(p);
    if (sum >= target) {
      rows.push(cur);
      cur = [];
      sum = 0;
    }
  }
  if (cur.length) {
    if (rows.length && sum < target / 2) rows[rows.length - 1].push(...cur);
    else rows.push(cur);
  }
  return rows;
}

interface Props {
  album: Album;
  photos: Photo[];
  target?: number; // desktop (md and up)
  targetMobile?: number;
}

export default function PhotoRows({ album, photos, target = 4.2, targetMobile = 2 }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const n = photos.length;

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? null : (i + 1) % n));
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? null : (i - 1 + n) % n));
    };
    window.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, n]);

  const rows = (t: number, cls: string) => (
    <div className={`${cls} flex-col gap-2 sm:gap-3`}>
      {toRows(photos, t).map((row, r) => {
        const sum = row.reduce((s, p) => s + ratio(p), 0);
        return (
          <div key={r} className="flex gap-2 sm:gap-3" style={{ width: `${(sum >= 0.75 * t ? 1 : sum / t) * 100}%` }}>
            {row.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setOpen(photos.indexOf(p))}
                className="block cursor-zoom-in overflow-hidden rounded-[3px] border-0 p-0 transition-opacity duration-200 hover:opacity-85"
                style={{ flex: `${ratio(p)} 1 0%`, backgroundColor: 'var(--surface)' }}
                aria-label={`${album.titleZh} ${photos.indexOf(p) + 1}`}
              >
                <img
                  src={thumb(album, p)}
                  alt=""
                  width={p.w}
                  height={p.h}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                  style={{ aspectRatio: `${p.w} / ${p.h}` }}
                />
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );

  const cur = open === null ? null : photos[open];

  return (
    <>
      {rows(target, 'hidden md:flex')}
      {rows(targetMobile, 'flex md:hidden')}

      {cur && open !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-10"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(null)}
        >
          <img
            src={src(album, cur)}
            alt=""
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <p
            className="absolute left-5 top-4 m-0 text-[0.95rem] tabular-nums text-white/80"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {open + 1} / {n}
          </p>
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="absolute right-4 top-3 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {n > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open - 1 + n) % n);
                }}
                className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white hover:bg-white/20"
                aria-label="Previous"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open + 1) % n);
                }}
                className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white hover:bg-white/20"
                aria-label="Next"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
