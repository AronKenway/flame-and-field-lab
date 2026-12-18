import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { src, type Album, type Photo } from '@/data/photos';

// Full-size photo viewer: the photo, a counter, close and previous/next (also Esc and the arrow
// keys). No captions. Focus returns to whatever opened it.
interface Props {
  album: Album;
  photos: Photo[];
  index: number | null;
  onIndex: (i: number | null) => void;
}

export default function Lightbox({ album, photos, index, onIndex }: Props) {
  const n = photos.length;
  const opener = useRef<Element | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onIndex(null);
      if (e.key === 'ArrowRight') onIndex((index + 1) % n);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, n, onIndex]);

  if (index === null) return null;
  const cur = photos[index];
  const round =
    'absolute inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white/10 text-white transition-colors duration-150 hover:bg-white/20';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-12"
      role="dialog"
      aria-modal="true"
      onClick={() => onIndex(null)}
    >
      <img
        src={src(album, cur)}
        alt=""
        className="max-h-full max-w-full rounded-[6px] object-contain"
        onClick={(e) => e.stopPropagation()}
      />
      <p
        className="absolute left-5 top-4 m-0 text-[0.95rem] tabular-nums text-white/80"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {index + 1} / {n}
      </p>
      <button ref={closeRef} type="button" onClick={() => onIndex(null)} className={`${round} right-4 top-3`} aria-label="Close">
        <X className="h-5 w-5" />
      </button>
      {n > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index - 1 + n) % n);
            }}
            className={`${round} left-3 top-1/2 -translate-y-1/2`}
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index + 1) % n);
            }}
            className={`${round} right-3 top-1/2 -translate-y-1/2`}
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
