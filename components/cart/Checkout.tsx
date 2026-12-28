'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { placeOrder, quoteOrder, type CheckoutDetails, type Quote } from '@/app/actions/store';
import { rupees } from '@/lib/format';
import { countItems, lineKey, sumItems, useCartStore } from '@/store/cartStore';

const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

export function Checkout() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const [ready, setReady] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState<{ key: string; data?: Quote; error?: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<{ order_number: string; total: number; phone: string } | null>(null);
  // Sent with the order so pressing the button twice cannot create two orders.
  // A changed bag is a different order, so it gets a new id.
  const [request, setRequest] = useState({ key: '', id: '' });

  const bag = items.map(({ id, variant = '', quantity }) => ({ id, variant, quantity }));
  const key = JSON.stringify([bag, coupon]);

  useEffect(() => {
    // The saved bag is loaded in the browser, after the first render.
    Promise.resolve(useCartStore.persist.rehydrate()).then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const [lines, code] = JSON.parse(key);
    if (lines.length === 0) return;
    let current = true;
    quoteOrder(lines, code)
      .catch(() => ({ ok: false as const, error: 'We could not load the current prices. Check your connection.' }))
      .then((r) => {
        if (current) setQuote(r.ok ? { key, data: r.data } : { key, error: r.error });
      });
    return () => {
      current = false;
    };
  }, [ready, key, attempt]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as unknown as CheckoutDetails;
    const id = request.key === key ? request.id : crypto.randomUUID();
    setRequest({ key, id });
    setBusy(true);
    setError('');
    const result = await placeOrder(id, f, bag, coupon).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      setError(
        result?.error ??
          'We lost the connection before your order was confirmed. Please press the button again. You will not get two orders.',
      );
      // Refused, for example for stock: show the current prices. If we simply lost
      // contact, leave the button ready, because the order may already be saved.
      if (result && !result.uncertain) setAttempt((n) => n + 1);
      return;
    }
    setPlaced({ ...result.data, phone: f.phone });
    clearCart();
    window.scrollTo({ top: 0 });
  }

  if (placed) {
    return (
      <div role="status" className="mx-auto max-w-xl text-center">
        <p className="urdu text-2xl md:text-4xl text-neem" lang="ur">شکریہ</p>
        <h2 className="font-display text-2xl md:text-3xl">Your order is placed</h2>
        <p className="mt-3 text-ash">Order number</p>
        <p className="font-display text-2xl text-kesar md:text-3xl">{placed.order_number}</p>
        <p className="mt-3 md:text-lg">
          Keep <strong>{rupees(placed.total)}</strong> in cash ready for the courier. Save the order number:
          you need it with your phone number to track the parcel.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href={`/track?order=${placed.order_number}`} className="btn-green">Track this order</Link>
          <Link href="/shop" className="btn-line">Keep shopping</Link>
        </div>
      </div>
    );
  }

  if (!ready) return <p className="py-16 text-center text-ash">Loading your bag…</p>;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-xl md:text-2xl">Your bag is empty</p>
        <Link href="/shop" className="btn-green mt-6">See all remedies</Link>
      </div>
    );
  }

  const current = quote?.key === key ? quote : null;
  const price = current?.data;
  const count = countItems(items);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <form id="checkout" onSubmit={submit} className="space-y-3.5 md:space-y-5">
        {/* On a phone the full order is below the form, so its total is shown here too. */}
        <p className="flex items-center justify-between gap-4 rounded-xl bg-leaf px-3.5 py-2 text-sm lg:hidden">
          <span>
            {count} {count === 1 ? 'item' : 'items'}, <strong>{rupees(price?.total ?? sumItems(items))}</strong>
          </span>
          <a href="#summary" className="link">See order</a>
        </p>
        <h2 className="font-display text-lg md:text-2xl">Where should we send it?</h2>
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" name="name" required maxLength={120} autoComplete="name" className="field" />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 md:gap-5">
          <div>
            <label htmlFor="phone" className="label">Mobile number</label>
            <input
              id="phone" name="phone" type="tel" required maxLength={17} autoComplete="tel"
              pattern="(\+?91[\s\-]?|0)?[6-9]\d{4}[\s\-]?\d{5}" title="A 10-digit Indian mobile number"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="email" className="label">Email <span className="font-normal text-ash">(optional)</span></label>
            <input id="email" name="email" type="email" maxLength={200} autoComplete="email" className="field" />
          </div>
        </div>
        <div>
          <label htmlFor="address" className="label">House, street and landmark</label>
          <textarea id="address" name="address" required rows={2} maxLength={500} autoComplete="street-address" className="field" />
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-5">
          <div>
            <label htmlFor="postal_code" className="label">PIN code</label>
            <input
              id="postal_code" name="postal_code" required inputMode="numeric" maxLength={6}
              pattern="[1-9][0-9]{5}" title="A 6-digit PIN code" autoComplete="postal-code" className="field"
            />
          </div>
          <div>
            <label htmlFor="city" className="label">City or town</label>
            <input id="city" name="city" required maxLength={100} autoComplete="address-level2" className="field" />
          </div>
          <div className="max-sm:col-span-2">
            <label htmlFor="state" className="label">State</label>
            <select id="state" name="state" required defaultValue="" autoComplete="address-level1" className="field h-[42px] md:h-[46px]">
              <option value="" disabled>Choose</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="notes" className="label">Note for us <span className="font-normal text-ash">(optional)</span></label>
          <textarea id="notes" name="notes" rows={2} maxLength={500} className="field" />
        </div>
      </form>

      <section aria-labelledby="summary" className="self-start rounded-2xl bg-leaf p-4 md:p-6 lg:sticky lg:top-24">
        <h2 id="summary" className="scroll-mt-24 font-display text-lg md:text-2xl">Your order</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {items.map((item) => {
            const line = price?.items.find((i) => lineKey(i) === lineKey(item));
            return (
              <li key={lineKey(item)} className="flex justify-between gap-4 py-2 md:py-3">
                <span>{item.name} × {item.quantity}</span>
                <span className="tabular-nums">{rupees(line?.total ?? item.price * item.quantity)}</span>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => useCartStore.getState().setOpen(true)} className="link mt-3 text-base">
          Change your bag
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setCoupon(couponInput.trim().toUpperCase());
          }}
          className="mt-3.5"
        >
          <label htmlFor="coupon" className="label">Coupon code</label>
          <div className="flex gap-2">
            <input
              id="coupon" value={couponInput} maxLength={20} autoComplete="off"
              onChange={(e) => setCouponInput(e.target.value)} className="field min-w-0 flex-1 uppercase"
            />
            <button className="btn-line">Apply</button>
          </div>
        </form>
        {coupon && (
          <p role="status" className="mt-2 text-base">
            {price?.coupon_error && <span className="text-kesar">{price.coupon_error} </span>}
            {price?.coupon && (
              <span className="text-neem">
                {price.coupon} applied{price.first_order_only && ', for a first order only'}.{' '}
              </span>
            )}
            <button type="button" onClick={() => { setCoupon(''); setCouponInput(''); }} className="link">Remove</button>
          </p>
        )}

        <dl className="mt-4 space-y-1 tabular-nums">
          <div className="flex justify-between">
            <dt>Subtotal</dt><dd>{rupees(price?.subtotal ?? sumItems(items))}</dd>
          </div>
          {price && price.discount > 0 && (
            <div className="flex justify-between text-neem">
              <dt>Discount</dt><dd>−{rupees(price.discount)}</dd>
            </div>
          )}
          {price && (
            <>
              <div className="flex justify-between">
                <dt>Delivery</dt><dd>{price.shipping ? rupees(price.shipping) : 'Free'}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2.5 text-lg font-bold md:text-xl">
                <dt>Pay on delivery</dt><dd>{rupees(price.total)}</dd>
              </div>
            </>
          )}
        </dl>

        {!current && <p role="status" className="mt-4 text-ash">Checking prices and stock…</p>}
        {current?.error && (
          <p role="alert" className="error-box mt-4 bg-white">
            {current.error}{' '}
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className="link">Try again</button>
          </p>
        )}
        {error && error !== current?.error && <p role="alert" className="error-box mt-4 bg-white">{error}</p>}

        <button
          form="checkout"
          disabled={busy || !price || Boolean(price.coupon_error)}
          className="btn-haldi mt-5 w-full"
        >
          {busy ? 'Placing your order…' : 'Place order, pay on delivery'}
        </button>
        <p className="mt-3 text-sm text-ash">
          By ordering you agree to our <Link href="/terms" className="link">terms</Link> and{' '}
          <Link href="/returns" className="link">returns policy</Link>.
        </p>
      </section>
    </div>
  );
}
