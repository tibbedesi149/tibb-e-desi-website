import type { ToPay } from '@/app/actions/pay';
import type { CheckoutDetails } from '@/lib/order-input';

interface Report {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: object) => { open(): void };
  }
}

let loading: Promise<void> | undefined;

/** Razorpay asks for its script to come from its own address, and only checkout needs it. */
function load() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error('Razorpay did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

/** Shows the payment window. Resolves to Razorpay's report, or null if it was closed unpaid. */
export async function openRazorpay(pay: ToPay, customer: CheckoutDetails) {
  await load();
  return new Promise<Report | null>((resolve) => {
    new window.Razorpay!({
      key: pay.key,
      order_id: pay.razorpay_order_id,
      amount: pay.paise,
      currency: 'INR',
      name: 'Tibb-e-Desi',
      prefill: { name: customer.name, email: customer.email, contact: customer.phone },
      theme: { color: '#0f4a38' },
      timeout: 900,
      handler: resolve,
      modal: { confirm_close: true, ondismiss: () => resolve(null) },
    }).open();
  });
}
