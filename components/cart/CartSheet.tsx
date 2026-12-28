'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { ProductImage } from '@/components/products/ProductImage';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { rupees } from '@/lib/format';
import { PAY_ONLINE } from '@/lib/pay';
import { countItems, lineKey, MAX_QUANTITY, sumItems, useCartStore, type CartItem } from '@/store/cartStore';

function BagLine({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCartStore();
  return (
    <li className="flex gap-3 py-3">
      <div className="relative size-18 shrink-0 overflow-hidden rounded-xl bg-leaf">
        <ProductImage src={item.image} name={item.name} sizes="80px" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <p className="font-semibold leading-snug">{item.name}</p>
          <p className="font-bold tabular-nums">{rupees(item.price * item.quantity)}</p>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-xl border border-line bg-white">
            <button
              type="button"
              aria-label={`One less ${item.name}`}
              disabled={item.quantity <= 1}
              onClick={() => updateQuantity(item, item.quantity - 1)}
              className="grid size-9 place-items-center disabled:opacity-35"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-7 text-center font-semibold tabular-nums">{item.quantity}</span>
            <button
              type="button"
              aria-label={`One more ${item.name}`}
              disabled={item.quantity >= MAX_QUANTITY}
              onClick={() => updateQuantity(item, item.quantity + 1)}
              className="grid size-9 place-items-center disabled:opacity-35"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => removeItem(item)}
            className="grid size-9 place-items-center text-ash hover:text-kesar"
          >
            <Trash2 className="size-5" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function CartSheet() {
  const { items, isOpen, setOpen } = useCartStore();
  const count = countItems(items);

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}
        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 hover:text-haldi"
      >
        <ShoppingBag className="size-5" />
        <span className="hidden sm:inline">Bag</span>
        {count > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-haldi px-1.5 text-sm font-bold text-velvet tabular-nums">
            {count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent className="z-[100] gap-0 p-0 text-base data-[side=right]:w-full data-[side=right]:sm:max-w-[420px]">
        <SheetHeader className="border-b border-line px-4 py-3.5 md:px-6">
          <SheetTitle className="font-display text-lg font-bold md:text-xl">Your bag</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <LogoMark className="h-14 w-auto text-leaf" ink="var(--color-neem)" />
            <p className="text-ash">Your bag is empty.</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="btn-green">
              See all remedies
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-4 md:px-6">
              {items.map((item) => (
                <BagLine key={lineKey(item)} item={item} />
              ))}
            </ul>
            <div className="border-t border-line px-4 py-3.5 md:px-6 md:py-5">
              <p className="mb-3 flex justify-between">
                Subtotal <span className="font-bold tabular-nums">{rupees(sumItems(items))}</span>
              </p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-haldi w-full">
                Go to checkout
              </Link>
              <p className="mt-2 text-center text-[13px] text-ash">{PAY_ONLINE ? 'Pay online, or in cash when your order arrives.' : 'Pay cash when your order arrives.'}</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
