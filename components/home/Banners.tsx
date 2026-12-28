'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';

export interface Banner {
  href: string;
  title: string;
  text: string;
  action: string;
  wide: string;
  photo: string;
  alt: string;
  /** Shows while the wide picture loads */
  color: string;
}

/** One banner for each product. Moves on by itself until someone touches it. */
export function Banners({ banners }: { banners: [Banner, ...Banner[]] }) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);

  const show = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    if (!playing || banners.length === 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => show((current + 1) % banners.length), 6000);
    return () => clearTimeout(t);
  }, [playing, current, banners.length]);

  return (
    <section aria-label="Our products" className="relative">
      <ul
        ref={track}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={() => setPlaying(false)}
        onFocus={() => setPlaying(false)}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((b, i) => {
          const Title = i === 0 ? 'h1' : 'h2';
          return (
            <li key={b.href} className="relative w-full shrink-0 snap-start overflow-hidden md:aspect-[20/9] md:max-h-[640px]" style={{ backgroundColor: b.color }}>
              <Image src={b.wide} alt="" fill preload={i === 0} sizes="(min-width: 768px) 100vw, 1px" className="hidden object-cover object-[100%_60%] md:block" />
              <div className="wrap relative grid h-full grid-cols-[1.35fr_1fr] items-center gap-4 pb-8 md:flex md:pb-0">
                <div className="py-5 md:max-w-[50%] md:py-0">
                  <Title className="font-display text-[clamp(1.55rem,5vw,4.75rem)] leading-[1.06] tracking-[-0.035em]">{b.title}</Title>
                  <p className="mt-2 text-[13px] leading-snug md:mt-4 md:text-lg">{b.text}</p>
                  <Link href={b.href} className="btn-green mt-3 md:mt-6">{b.action}</Link>
                </div>
                <div className="mehrab relative mt-5 aspect-[4/5.2] self-end overflow-hidden md:hidden">
                  <Image src={b.photo} alt={b.alt} fill preload={i === 0} sizes="(min-width: 768px) 1px, 42vw" className="object-cover" />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className={`absolute inset-x-0 bottom-0 md:bottom-3 ${banners.length === 1 ? 'hidden' : ''}`}>
        <div className="wrap flex items-center">
          {banners.map((b, i) => (
            <button key={b.href} type="button" aria-label={`Show banner ${i + 1} of ${banners.length}`} aria-current={i === current}
              onClick={() => { setPlaying(false); show(i); }} className="group grid h-9 w-9 place-items-center first:-ml-1.5 md:h-11 md:w-11">
              <span className="h-2 w-2 rounded-full bg-velvet/45 transition-all group-aria-[current=true]:w-6 group-aria-[current=true]:bg-velvet" />
            </button>
          ))}
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Stop banners moving' : 'Let banners move'} className="grid h-9 w-9 place-items-center md:h-11 md:w-11">
            {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
