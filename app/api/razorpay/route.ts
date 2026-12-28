import { getPaymentDb, isSigned, settle } from '@/lib/razorpay';

// Razorpay calls this when a payment or refund happens, so an order is marked paid
// even if the customer closes the page. An error answer makes Razorpay try again.
export async function POST(request: Request) {
  const body = await request.text();
  if (!isSigned(body, request.headers.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET)) {
    return new Response('Bad signature', { status: 401 });
  }
  try {
    const { event, payload } = JSON.parse(body);
    if (event === 'refund.processed') {
      const refund = payload.refund.entity;
      const payment = payload.payment?.entity;
      const { error } = await getPaymentDb().rpc('record_refund', {
        p_payment_id: refund.payment_id,
        p_refund_id: refund.id,
        p_paise: refund.amount,
        p_full: payment ? payment.amount_refunded >= payment.amount : false,
      });
      if (error) throw error;
    } else if (['payment.authorized', 'payment.captured', 'order.paid'].includes(event)) {
      const orderId = payload.payment?.entity?.order_id;
      if (orderId) await settle(orderId);
    }
    return new Response('ok');
  } catch (e) {
    console.error('Razorpay message failed:', e);
    return new Response('Failed', { status: 500 });
  }
}
