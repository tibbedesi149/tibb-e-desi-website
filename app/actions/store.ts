'use server';

import { dropPayment } from '@/app/actions/pay';
import { phoneDigits } from '@/lib/format';
import { cleanBag, cleanOrder, dbError, text, type BagItem, type CheckoutDetails, type Result } from '@/lib/order-input';
import { getSupabase } from '@/lib/supabase';

// These can be called by anyone. The database functions behind them set the
// prices and check the stock, so nothing here trusts an amount from the browser.

export interface Quote {
  items: { id: string; variant: string; name: string; quantity: number; unit_price: number; total: number }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon: string | null;
  coupon_error: string | null;
  first_order_only: boolean;
}

export interface TrackedOrder {
  order_number: string;
  status: 'awaiting_payment' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_status: string;
  total: number;
  courier: string | null;
  tracking_number: string | null;
  courier_status: string | null;
  created_at: string;
  items: { name: string; quantity: number }[];
}

async function call<T>(name: string, args: object, failure: string): Promise<Result<T>> {
  try {
    const { data, error } = await getSupabase().rpc(name, args);
    if (!error) return { ok: true, data: data as T };
    return dbError(name, error, failure);
  } catch (e) {
    console.error(`${name} failed:`, e);
  }
  return { ok: false, error: failure, uncertain: true };
}

export async function quoteOrder(items: BagItem[], coupon: string) {
  return call<Quote>(
    'quote_order',
    { p_items: cleanBag(items), p_coupon: text(coupon, 20) },
    'We could not load the current prices. Please try again in a minute.',
  );
}

export async function placeOrder(
  requestId: string,
  details: CheckoutDetails,
  items: BagItem[],
  coupon: string,
  /** An unpaid online order this one takes the place of */
  dropRequestId?: string,
): Promise<Result<{ order_number: string; total: number; paid?: boolean }>> {
  const paid = dropRequestId ? await dropPayment(dropRequestId) : null;
  if (paid) return { ok: true, data: paid };
  return call(
    'place_order',
    cleanOrder(requestId, details, items, coupon),
    'Your order was not confirmed. Your bag is saved, so please press the button again. You will not get two orders.',
  );
}

export async function trackOrder(orderNumber: string, phone: string): Promise<Result<TrackedOrder>> {
  const result = await call<TrackedOrder | null>(
    'track_order',
    { p_order_number: text(orderNumber, 30), p_phone: text(phone, 20) },
    'We could not check your order. Please try again in a minute.',
  );
  if (!result.ok) return result;
  if (!result.data) {
    return { ok: false, error: 'No order matches that number and phone. Check both and try again.' };
  }
  return { ok: true, data: result.data };
}

export async function sendMessage(form: {
  name: string;
  phone: string;
  email: string;
  message: string;
}): Promise<Result<null>> {
  const name = text(form?.name, 120);
  // Saved as ten digits, so the admin panel can match it to a customer.
  const digits = phoneDigits(text(form?.phone, 20));
  const phone = /^91[6-9]\d{9}$/.test(digits) ? digits.slice(2) : text(form?.phone, 20);
  const email = text(form?.email, 200);
  const message = text(form?.message, 3000);
  if (!name || !message) return { ok: false, error: 'Enter your name and message.' };
  if (!phone && !email) return { ok: false, error: 'Enter a phone number or email so we can reply.' };
  try {
    const { error } = await getSupabase()
      .from('contact_messages')
      .insert({ name, phone: phone || null, email: email || null, message });
    if (error) throw error;
    return { ok: true, data: null };
  } catch (e) {
    console.error('Could not save a contact message:', e);
    return { ok: false, error: 'Your message was not sent. Please try again in a minute.' };
  }
}

export async function subscribe(address: string): Promise<Result<null>> {
  const email = text(address, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  try {
    const { error } = await getSupabase().from('newsletter_subscribers').insert({ email });
    // 23505: this address is already on the list, which is what they wanted.
    if (error && error.code !== '23505') throw error;
    return { ok: true, data: null };
  } catch (e) {
    console.error('Could not save a subscriber:', e);
    return { ok: false, error: 'We could not sign you up. Please try again in a minute.' };
  }
}
