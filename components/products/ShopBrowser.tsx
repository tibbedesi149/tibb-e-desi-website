'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChevronDown, Search } from 'lucide-react';
import type { Product } from '@/data/products';
import { categories, categoryLabel } from '@/lib/categories';
import { ProductCard } from './ProductCard';

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 md:gap-x-5 md:gap-y-9 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ShopBrowser({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const category = params.get('category') ?? '';
  const query = params.get('q') ?? '';
  const sort = params.get('sort') ?? '';

  // The search button at the top of other pages leads here.
  useEffect(() => {
    if (window.location.hash === '#search') search.current?.focus();
  }, []);

  // Filters live in the address, so a filtered page can be shared or reloaded.
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, '', next.size ? `?${next}` : '/shop');
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = products.filter((p) => {
    if (category && p.category !== category) return false;
    const text = [p.name, p.urduName, p.tagline, p.description, p.category, ...p.ingredients].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });
  if (sort === 'low') shown.sort((a, b) => a.price - b.price);
  if (sort === 'high') shown.sort((a, b) => b.price - a.price);

  // Categories added in the admin panel appear here as well.
  const known: string[] = categories.map((c) => c.id);
  const extra = [...new Set(products.map((p) => p.category))].filter((c) => c && !known.includes(c));
  const options = [...known.filter((id) => products.some((p) => p.category === id)), ...extra];

  return (
    <>
      <div className="mb-2.5 grid gap-2.5 md:mb-5 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-6">
        <label className="relative block lg:order-2 lg:w-72">
          <span className="sr-only">Search remedies or herbs</span>
          <Search className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ash" />
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search a remedy or herb"
            className="field pl-11"
          />
        </label>
        <div role="group" aria-label="Filter by need" className="scroller gap-1.5 md:gap-2 md:py-1 lg:flex-wrap">
          {['', ...options].map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={category === id}
              onClick={() => setFilter('category', id)}
              className="chip"
            >
              {id ? categoryLabel(id) : 'All'}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[13px] md:mb-4 md:text-[15px]">
        <p role="status" className="text-ash">
          {shown.length} {shown.length === 1 ? 'remedy' : 'remedies'}
        </p>
        <label className="relative flex items-center gap-2">
          <span className="text-ash max-sm:sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => setFilter('sort', e.target.value)}
            className="min-h-9 min-w-0 appearance-none rounded-lg border border-line bg-white pl-3 pr-8 md:min-h-11 md:rounded-xl font-semibold"
          >
            <option value="">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 size-4" aria-hidden="true" />
        </label>
      </div>
      {shown.length > 0 ? (
        <ProductGrid products={shown} />
      ) : (
        <div className="py-12 text-center">
          <p className="font-display text-xl md:text-3xl">No remedy matches that</p>
          <p className="mt-2 text-ash">Try a herb such as Ashwagandha, or see the full list.</p>
          <button
            type="button"
            onClick={() => window.history.replaceState(null, '', '/shop')}
            className="btn-green mt-6"
          >
            Show all remedies
          </button>
        </div>
      )}
    </>
  );
}
