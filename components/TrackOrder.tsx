'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { trackOrder, type TrackedOrder } from '@/app/actions/store';
import { rupees } from '@/lib/format';

const STEPS = [
  { status: 'processing', label: 'Being packed' },
  { status: 'shipped', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
];

function Details({ order }: { order: TrackedOrder }) {
  const at = STEPS.findIndex((s) => s.status === order.status);
  return (
    <section aria-live="polite" className="panel mt-6 p-4 md:mt-10 md:p-6">
      <h2 className="font-display text-xl md:text-2xl">{order.order_number}</h2>
      <p className="text-ash">
        Ordered {new Date(order.created_at).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}
      </p>
      {order.status === 'awaiting_payment' ? (
        <p className="mt-5 text-lg font-semibold">
          We are waiting for your online payment. If you have just paid, check again in a few minutes. Do not pay twice.
        </p>
      ) : order.status === 'cancelled' ? (
        <p className="mt-5 text-xl font-bold text-kesar">This order was cancelled.</p>
      ) : (
        <ol className="mt-4 grid grid-cols-3 gap-2 text-[13px] md:mt-6 md:text-base">
          {STEPS.map((s, i) => (
            <li
              key={s.status}
              aria-current={i === at ? 'step' : undefined}
              className={`border-t-4 pt-2 ${i <= at ? 'border-neem font-semibold' : 'border-line text-ash'}`}
            >
              {s.label}
            </li>
          ))}
        </ol>
      )}
      {order.tracking_number && (
        <p className="mt-6">
          {order.courier || 'Courier'} tracking number: <strong className="break-all">{order.tracking_number}</strong>
        </p>
      )}
      {order.courier_status && order.status !== 'cancelled' && <p className="mt-1">Courier update: {order.courier_status}</p>}
      <ul className="mt-4 border-t border-line pt-3">
        {order.items.map((i) => <li key={i.name}>{i.name} × {i.quantity}</li>)}
      </ul>
      {!['cancelled', 'awaiting_payment'].includes(order.status) && (
        <p className="mt-4 font-bold">
          {order.payment_status === 'paid' ? 'Paid' : order.payment_status === 'refunded' ? 'Refunded' : 'Pay on delivery'}: {rupees(order.total)}
        </p>
      )}
    </section>
  );
}

export function TrackOrder() {
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    setOrder(null);
    const result = await trackOrder(String(form.get('order')), String(form.get('phone'))).catch(() => null);
    setBusy(false);
    if (result?.ok) setOrder(result.data);
    else setError(result?.error ?? 'We could not check your order. Please try again in a minute.');
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-3.5 md:space-y-5">
        <div>
          <label htmlFor="order" className="label">Order number</label>
          <input
            id="order" name="order" required maxLength={30} autoComplete="off" placeholder="TIBB-XXXXXXXX"
            defaultValue={params.get('order') ?? ''} className="field uppercase placeholder:normal-case"
          />
        </div>
        <div>
          <label htmlFor="phone" className="label">Mobile number</label>
          <input id="phone" name="phone" type="tel" required maxLength={20} autoComplete="tel" className="field" />
        </div>
        {error && <p role="alert" className="error-box">{error}</p>}
        <button disabled={busy} className="btn-green w-full sm:w-auto">{busy ? 'Checking…' : 'Find my order'}</button>
      </form>
      {order && <Details order={order} />}
    </>
  );
}
