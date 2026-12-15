'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import NextImage from 'next/image';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { PropertyPhoto } from '../types/firestore';
import { IK, ikUrl } from '../utils/imagekit';

/**
 * Photo slideshow for the property page: crossfade, arrows, "1 / 12" counter,
 * thumbnail strip, swipe, and a full-screen lightbox.
 */
export default function PropertyCarousel({ photos, title }: { photos: PropertyPhoto[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const count = photos.length;

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  // Keyboard controls and scroll lock while the lightbox is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, go]);

  // Keep the active thumbnail in view.
  useEffect(() => {
    const el = thumbs.current?.children[index] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
  };

  const arrow =
    'absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 backdrop-blur-md text-lavender-grey-950 flex items-center justify-center shadow-sm hover:bg-white transition-colors';

  if (!count) {
    return <div className="aspect-[16/10] rounded-2xl bg-lavender-grey-100" role="img" aria-label="Sin fotos disponibles" />;
  }

  return (
    <div>
      <div
        className="relative aspect-[4/3] md:aspect-[16/10] rounded-2xl overflow-hidden bg-lavender-grey-100"
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        {photos.map((photo, i) => (
          <div
            key={photo.fileId ?? photo.url}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          >
            <NextImage
              src={ikUrl(photo.url, IK.hero)}
              alt={`${title}, foto ${i + 1} de ${count}`}
              fill
              priority={i === 0}
              unoptimized
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}

        <button type="button" onClick={() => setOpen(true)} aria-label="Ver en pantalla completa" className="absolute inset-0 cursor-zoom-in" />

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className={`${arrow} left-4`}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Foto siguiente" className={`${arrow} right-4`}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <span className="absolute bottom-4 left-4 bg-lavender-grey-950/60 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full">
          {index + 1} / {count}
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Pantalla completa"
          className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/80 backdrop-blur-md text-lavender-grey-950 flex items-center justify-center hover:bg-white transition-colors"
        >
          <Expand className="w-4 h-4" />
        </button>
      </div>

      {count > 1 && (
        <div ref={thumbs} className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {photos.map((photo, i) => (
            <button
              key={photo.fileId ?? photo.url}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
              className={`relative shrink-0 w-20 h-14 md:w-24 md:h-16 rounded-lg overflow-hidden bg-lavender-grey-100 transition-opacity ${
                i === index ? 'ring-2 ring-periwinkle-600 opacity-100' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <NextImage src={ikUrl(photo.url, IK.thumb)} alt="" fill unoptimized sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label={`Fotos de ${title}`} className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10">
          <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
          <p className="absolute top-6 left-6 text-white/70 text-sm">{index + 1} / {count}</p>
          <div className="relative w-full h-full max-w-6xl max-h-[85vh]" onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)} onTouchEnd={onTouchEnd}>
            <NextImage key={index} src={ikUrl(photos[index].url, IK.lightbox)} alt={`${title}, foto ${index + 1} de ${count}`} fill unoptimized sizes="100vw" className="object-contain" />
          </div>
          {count > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Foto siguiente" className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
