'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { ProductImage } from './ProductImage';

/** The product photo, with a button to watch the short film. */
export function Gallery({ src, video, name, urduName }: { src: string; video?: string; name: string; urduName?: string }) {
  const [film, setFilm] = useState(false);
  return (
    <div className="self-start md:sticky md:top-24">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-leaf md:rounded-3xl">
        <ProductImage src={src} name={name} urduName={urduName} sizes="(min-width: 768px) 50vw, 100vw" preload className="settle" />
        {film && video && (
          <video src={video} poster={src} autoPlay muted loop playsInline controls aria-label={`Short film of ${name}`} className="absolute inset-0 size-full object-cover object-[50%_30%]" />
        )}
      </div>
      {video && (
        <div className="mt-2.5 flex gap-2">
          {[false, true].map((v) => (
            <button key={String(v)} type="button" aria-pressed={film === v} onClick={() => setFilm(v)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-semibold aria-pressed:border-neem aria-pressed:bg-neem aria-pressed:text-white">
              {v ? <><Play className="size-4" aria-hidden="true" /> Video</> : 'Photo'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
