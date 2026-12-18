import { useState } from 'react';
import Lightbox from '@/components/Lightbox';
import { thumb, type Album, type Photo } from '@/data/photos';

// /people albums: photos in justified rows. Every photo keeps its own aspect ratio (no cropping),
// the photos of a row share one height and the row fills the width. Rows are cut where the summed
// aspect ratios (width / height) reach `target`, separately for desktop and phone; a short last
// row is merged into the one before it. Cards: 12px corners, hairline inner edge, the photo zooms
// a little inside its frame on hover. No captions; click opens the viewer.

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

export default function PhotoRows({ album, photos, target = 3.4, targetMobile = 2 }: Props) {
  const [open, setOpen] = useState<number | null>(null);

  const rows = (t: number, cls: string) => (
    <div className={`${cls} flex-col gap-3 sm:gap-4`}>
      {toRows(photos, t).map((row, r) => {
        const sum = row.reduce((s, p) => s + ratio(p), 0);
        return (
          <div key={r} className="flex gap-3 sm:gap-4" style={{ width: `${(sum >= 0.75 * t ? 1 : sum / t) * 100}%` }}>
            {row.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setOpen(photos.indexOf(p))}
                className="photo-card group relative block cursor-zoom-in overflow-hidden rounded-[12px] border-0 p-0"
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

  return (
    <>
      {rows(target, 'hidden md:flex')}
      {rows(targetMobile, 'flex md:hidden')}
      <Lightbox album={album} photos={photos} index={open} onIndex={setOpen} />
    </>
  );
}
