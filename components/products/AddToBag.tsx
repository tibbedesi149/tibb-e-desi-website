'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '@/data/products';
import { rupees } from '@/lib/format';
import { MAX_QUANTITY, useCartStore } from '@/store/cartStore';

const limit = (product: Product) => Math.min(MAX_QUANTITY, product.stock ?? MAX_QUANTITY);

/** The small button on a product card. */
export function AddToBag({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  if (limit(product) <= 0) return <span className="text-xs font-semibold text-ash">Sold out</span>;
  return (
    <button
      type="button"
      onClick={() => addItem(product)}
      className="flex h-9 items-center gap-1 rounded-lg border border-neem bg-white px-3 text-[13px] font-bold text-neem transition hover:bg-neem hover:text-white active:scale-95 md:h-10 md:px-4 md:text-sm"
      aria-label={`Add ${product.name} to bag`}
    >
      <Plus className="size-3.5" strokeWidth={3} aria-hidden="true" /> Add
    </button>
  );
}

/** Quantity, "Add to bag" and "Buy now" on the product page, with a bar that stays in reach on phones. */
export function BuyBox({ product }: { product: Product }) {
  const { addItem, setItem } = useCartStore();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [passed, setPassed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const max = limit(product);

  useEffect(() => {
    if (!box.current) return;
    // Below the screen or above it: either way the buttons are out of reach.
    const watcher = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting), {
      rootMargin: '0px 0px -56px 0px',
    });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  if (max <= 0) {
    return (
      <button type="button" disabled className="btn w-full bg-leaf text-ash">
        Out of stock
      </button>
    );
  }

  return (
    <>
      <div ref={box} className="grid grid-cols-[auto_1fr] gap-2 md:gap-3">
        <div className="flex items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            aria-label="Fewer"
            disabled={quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
            className="grid h-11 w-10 md:h-12 place-items-center disabled:opacity-35"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="More"
            disabled={quantity >= max}
            onClick={() => setQuantity(quantity + 1)}
            className="grid h-11 w-10 md:h-12 place-items-center disabled:opacity-35"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <button type="button" onClick={() => addItem(product, quantity)} className="btn-green">
          <ShoppingBag className="size-4" /> Add to bag
        </button>
        <button
          type="button"
          onClick={() => {
            setItem(product, quantity);
            router.push('/checkout');
          }}
          className="btn-haldi col-span-2"
        >
          Buy now, pay on delivery
        </button>
      </div>

      <div
        data-buy-bar
        inert={!passed}
        className={`fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-2 shadow-[0_-10px_24px_-16px_rgb(12_38_32/0.5)] transition-transform duration-300 md:hidden ${passed ? '' : 'translate-y-[200%]'}`}
      >
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-xs text-ash">{product.name}</span>
          <span className="font-extrabold tabular-nums">{rupees(product.price * quantity)}</span>
        </p>
        <button type="button" onClick={() => addItem(product, quantity)} className="btn-green shrink-0">
          Add to bag
        </button>
      </div>
    </>
  );
}
