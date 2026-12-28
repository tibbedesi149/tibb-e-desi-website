'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product, Variant } from '@/data/products';
import { rupees } from '@/lib/format';
import { PAY_ONLINE } from '@/lib/pay';
import { MAX_QUANTITY, useCartStore } from '@/store/cartStore';
import { Price } from './Price';

const limit = (product: Product, variant: Variant | undefined) =>
  Math.min(MAX_QUANTITY, Math.floor((product.stock ?? Infinity) / (variant?.units ?? 1)));

/** The small button on a product card. */
export function AddToBag({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  if (limit(product, product.variants[0]) <= 0) return <span className="text-xs font-semibold text-ash">Sold out</span>;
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

/** Price, choices, quantity, "Add to bag" and "Buy now" on the product page, with a bar that stays in reach on phones. */
export function BuyBox({ product }: { product: Product }) {
  const { addItem, setItem } = useCartStore();
  const router = useRouter();
  const [chosen, setChosen] = useState(0);
  const [wanted, setQuantity] = useState(1);
  const [passed, setPassed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const variant = product.variants[chosen];
  const { price, originalPrice } = variant ?? product;
  const max = limit(product, variant);
  const quantity = Math.max(1, Math.min(wanted, max));

  useEffect(() => {
    if (!box.current) return;
    // Below the screen or above it: either way the buttons are out of reach.
    const watcher = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting), {
      rootMargin: '0px 0px -56px 0px',
    });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <>
      <Price price={price} originalPrice={originalPrice} large />
      {product.stock !== null && product.stock > 0 && product.stock <= 10 && (
        <p className="mt-1.5 text-sm font-semibold text-kesar">Only {product.stock} left</p>
      )}
      {product.variants.length > 1 && (
        <fieldset className="mt-3 md:mt-5">
          <legend className="mb-1.5 text-sm font-semibold md:text-base">Choose</legend>
          <div className="grid grid-cols-2 gap-2 md:gap-3">
            {product.variants.map((v, i) => (
              <label
                key={v.id}
                className="flex min-h-14 cursor-pointer flex-col justify-center rounded-xl border border-line bg-white px-3 py-2 leading-tight has-checked:border-neem has-checked:bg-leaf has-checked:ring-1 has-checked:ring-neem has-focus-visible:outline-3 has-focus-visible:outline-haldi md:px-4"
              >
                <input type="radio" name="choice" checked={i === chosen} onChange={() => setChosen(i)} className="sr-only" />
                <span className="text-sm font-semibold md:text-base">{v.name}</span>
                <span className="text-[13px] tabular-nums text-ash md:text-sm">
                  {limit(product, v) > 0 ? rupees(v.price) : 'Out of stock'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div ref={box} className="mt-3 md:mt-5">
        {max <= 0 ? (
          <button type="button" disabled className="btn w-full bg-leaf text-ash">Out of stock</button>
        ) : (
      <div className="grid grid-cols-[auto_1fr] gap-2 md:gap-3">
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
        <button type="button" onClick={() => addItem(product, quantity, variant)} className="btn-green">
          <ShoppingBag className="size-4" /> Add to bag
        </button>
        <button
          type="button"
          onClick={() => {
            setItem(product, quantity, variant);
            router.push('/checkout');
          }}
          className="btn-haldi col-span-2"
        >
          {PAY_ONLINE ? 'Buy now' : 'Buy now, pay on delivery'}
        </button>
      </div>
        )}
      </div>

      <div
        data-buy-bar
        inert={!passed || max <= 0}
        className={`fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-2 shadow-[0_-10px_24px_-16px_rgb(12_38_32/0.5)] transition-transform duration-300 md:hidden ${passed && max > 0 ? '' : 'translate-y-[200%]'}`}
      >
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-xs text-ash">{variant ? `${product.name}, ${variant.name}` : product.name}</span>
          <span className="font-extrabold tabular-nums">{rupees(price * quantity)}</span>
        </p>
        <button type="button" onClick={() => addItem(product, quantity, variant)} className="btn-green shrink-0">
          Add to bag
        </button>
      </div>
    </>
  );
}
