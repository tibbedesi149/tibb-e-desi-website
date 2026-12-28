'use server';

import { cleanOrder, dbError, type BagItem, type CheckoutDetails, type Result } from '@/lib/order-input';
import { PAY_MODE } from '@/lib/pay';
import { createRazorpayOrder, getPaymentDb, isSigned, settle } from '@/lib/razorpay';

// These can be called by anyone. The request id is a random value only the
// customer's own browser knows, so it stands for "my order".

export interface Paid {
  paid: true;
  order_number: string;
  total: number;
  /** The bank said yes, but Razorpay has not finished confirming it to us. */
  pending?: boolean;
}

export interface ToPay {
  paid: false;
  key: string;
  razorpay_order_id: string;
  paise: number;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const NOT_OPENED = 'Online payment could not be opened. No money was taken. Try again in a minute, or choose cash on delivery.';

/** The paid order behind a request id, or null if it is not paid. */
async function findPaid(requestId: string): Promise<Paid | null> {
  if (!PAY_MODE || !UUID.test(requestId)) return null;
  const { data, error } = await getPaymentDb().from('orders')
    .select('order_number, total_amount, payment_status, razorpay_order_id').eq('request_id', requestId).maybeSingle();
  if (error) throw error;
  if (!data?.razorpay_order_id) return null;
  if (data.payment_status === 'paid') return { paid: true, order_number: data.order_number, total: Number(data.total_amount) };
  const settled = await settle(data.razorpay_order_id);
  return settled && { paid: true, ...settled };
}

/** Gives up on an unpaid order. If it turns out to be paid, returns it instead. */
export async function dropPayment(requestId: string): Promise<Paid | null> {
  try {
    const paid = await findPaid(requestId);
    if (paid || !PAY_MODE || !UUID.test(requestId)) return paid;
    const { error } = await getPaymentDb().rpc('drop_unpaid_order', { p_request_id: requestId });
    if (error) throw error;
  } catch (e) {
    // It gives itself up after two hours.
    console.error('Could not drop an unpaid order:', e);
  }
  return null;
}

/** After the payment window closes: did the money arrive anyway? */
export async function checkPayment(requestId: string): Promise<Paid | null> {
  return findPaid(String(requestId)).catch((e) => {
    console.error('Could not check a payment:', e);
    return null;
  });
}

/** Saves the order as waiting for payment and returns what the payment window needs. */
export async function startPayment(
  requestId: string, details: CheckoutDetails, items: BagItem[], coupon: string,
  /** An unpaid order this one takes the place of */
  dropRequestId?: string,
): Promise<Result<Paid | ToPay>> {
  if (!PAY_MODE) return { ok: false, error: 'Online payment is not available. Please choose cash on delivery.' };
  try {
    const earlier = dropRequestId && dropRequestId !== requestId ? await dropPayment(dropRequestId) : null;
    if (earlier) return { ok: true, data: earlier };
    const db = getPaymentDb();
    const released = await db.rpc('release_unpaid_orders');
    if (released.error) console.error('Could not release unpaid orders:', released.error);

    const { data: order, error } = await db.rpc('place_online_order', {
      ...cleanOrder(requestId, details, items, coupon),
      p_test: PAY_MODE === 'test',
    });
    if (error) return dbError('place_online_order', error, NOT_OPENED);
    if (order.payment_status === 'paid') {
      return { ok: true, data: { paid: true, order_number: order.order_number, total: Number(order.total) } };
    }
    if (order.status !== 'awaiting_payment') {
      return { ok: false, error: 'This order waited too long for payment. Press the button again to start a new one.' };
    }

    const paise = Math.round(Number(order.total) * 100);
    let razorpayOrderId: string | null = order.razorpay_order_id;
    if (razorpayOrderId) {
      const paid = await findPaid(requestId);
      if (paid) return { ok: true, data: paid };
    } else {
      const created = await createRazorpayOrder(order.order_number, paise);
      const saved = await db.from('orders').update({ razorpay_order_id: created.id })
        .eq('request_id', requestId).is('razorpay_order_id', null).select('razorpay_order_id');
      if (saved.error) throw saved.error;
      // Two presses at once: only the first one's payment order is kept.
      if (saved.data.length === 0) return { ok: false, error: NOT_OPENED, uncertain: true };
      razorpayOrderId = created.id;
    }
    return { ok: true, data: { paid: false, key: process.env.RAZORPAY_KEY_ID!, razorpay_order_id: razorpayOrderId!, paise } };
  } catch (e) {
    console.error('Could not start a payment:', e);
    return { ok: false, error: NOT_OPENED, uncertain: true };
  }
}

/** The payment window reports success. The signature shows the report is genuine. */
export async function confirmPayment(
  requestId: string,
  report: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string },
): Promise<Result<Paid>> {
  const signed = isSigned(
    `${report?.razorpay_order_id}|${report?.razorpay_payment_id}`, report?.razorpay_signature, process.env.RAZORPAY_KEY_SECRET,
  );
  const unsure = 'We could not confirm your payment yet. Do not pay again. Contact us and we will check it for you.';
  if (!PAY_MODE || !signed) return { ok: false, error: unsure };
  try {
    const settled = await settle(report.razorpay_order_id);
    if (settled) return { ok: true, data: { paid: true, ...settled } };
  } catch (e) {
    console.error('Could not confirm a payment:', e);
  }
  // Razorpay's own message to us will finish the job. Tell the customer their order number now.
  try {
    const { data } = await getPaymentDb().from('orders').select('order_number, total_amount')
      .eq('request_id', String(requestId)).eq('razorpay_order_id', report.razorpay_order_id).maybeSingle();
    if (data) {
      return { ok: true, data: { paid: true, pending: true, order_number: data.order_number, total: Number(data.total_amount) } };
    }
  } catch (e) {
    console.error('Could not read a paid order:', e);
  }
  return { ok: false, error: unsure };
}
