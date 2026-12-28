import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage } from '@/components/PolicyPage';
import { PAY_ONLINE } from '@/lib/pay';
import { deliveryText, getSettings } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Delivery',
  description: 'How long Tibb-e-Desi orders take, what delivery costs, and how to pay.',
};

export default async function DeliveryPage() {
  const cost = deliveryText(await getSettings());
  return (
    <PolicyPage
      title="Delivery"
      updated="28 December 2026"
      sections={[
        {
          title: 'How long it takes',
          text: [
            'Local orders usually take about 3 days. Orders to other states usually take about 7 days.',
            'Bad weather, holidays or courier problems can add time. If your parcel is late, contact us and we will check it.',
          ],
        },
        { title: 'Where we deliver', text: ['We deliver within India only.'] },
        { title: 'What it costs', text: [cost ? `${cost}. Checkout shows the full amount before you order.` : 'Checkout shows the delivery cost before you order.'] },
        { title: 'Paying', text: [PAY_ONLINE ? 'Pay online at checkout, or give the courier cash when the parcel reaches you.' : 'Pay the courier in cash when the parcel reaches you. Nothing is paid online.'] },
        {
          title: 'Following your parcel',
          text: [<>Use your order number and mobile number to <Link href="/track" className="link">track your order</Link>.</>],
        },
        {
          title: 'When it arrives',
          text: [<>If something is damaged or wrong, take a photo and tell us within 48 hours. See <Link href="/returns" className="link">returns and refunds</Link>.</>],
        },
      ]}
    />
  );
}
