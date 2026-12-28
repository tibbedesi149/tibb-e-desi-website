import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

// Online payment. An order only counts as paid after Razorpay itself says so:
// nothing here believes the browser.

/** Uses the secret key, which skips row level security. Only for payments. */
export function getPaymentDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
  });
}

/** Whether `signature` is the HMAC of `text`, as Razorpay makes it. */
export function isSigned(text: string, signature: unknown, secret: string | undefined) {
  if (!secret || typeof signature !== 'string') return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(text).digest('hex'));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function razorpay<T>(path: string, body?: object): Promise<T> {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret } = process.env;
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      ...(body && { 'content-type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Razorpay ${path}: ${response.status} ${data?.error?.description ?? ''}`);
  return data as T;
}

export const createRazorpayOrder = (orderNumber: string, paise: number) =>
  razorpay<{ id: string }>('orders', { amount: paise, currency: 'INR', receipt: orderNumber });

interface Payment {
  id: string;
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  amount: number;
  currency: string;
}

/**
 * Asks Razorpay whether this order is paid, takes the money if the bank has only
 * set it aside, and records it. Safe to call any number of times. Returns null
 * when it is not paid, or is not one of our orders.
 */
export async function settle(razorpayOrderId: string) {
  if (!/^order_\w{1,40}$/.test(razorpayOrderId)) return null;
  const { items } = await razorpay<{ items: Payment[] }>(`orders/${razorpayOrderId}/payments`);
  let payment = items.find((p) => p.status === 'captured' || p.status === 'refunded');
  if (!payment) {
    const held = items.find((p) => p.status === 'authorized');
    if (!held) return null;
    payment = await razorpay<Payment>(`payments/${held.id}/capture`, { amount: held.amount, currency: held.currency });
    if (payment.status !== 'captured') return null;
  }
  const { data, error } = await getPaymentDb().rpc('confirm_payment', {
    p_razorpay_order_id: razorpayOrderId,
    p_payment_id: payment.id,
    p_paise: payment.amount,
  });
  if (error) throw error;
  return data as { order_number: string; total: number } | null;
}
