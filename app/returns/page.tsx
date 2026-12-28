import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';

export const metadata: Metadata = {
  title: 'Returns and refunds',
  description: 'What to do if your Tibb-e-Desi parcel arrives damaged or has the wrong item.',
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns and refunds"
      updated="28 December 2026"
      sections={[
        {
          title: 'Damaged or wrong item',
          text: [
            'Tell us within 48 hours of delivery by phone, WhatsApp or email. Give your order number and send a clear photo of the item and the parcel.',
            'We will send the right item or give your money back. Keep the item and its packing until we reply, because we may need to collect it.',
          ],
        },
        {
          title: 'Other returns',
          text: ['For hygiene and safety, we do not take back items for any other reason, whether opened or not. If you are unsure about a product, ask us before you order.'],
        },
        {
          title: 'How you get your money',
          text: ['You pay in cash on delivery, so we send refunds by UPI or bank transfer. We will ask you for the details. Never share a PIN, password or OTP with anyone, including us.'],
        },
        {
          title: 'Cancelling an order',
          text: ['Contact us before the parcel is sent and we will cancel it. You will have paid nothing.'],
        },
        {
          title: 'If a product does not suit you',
          text: ['Stop using it and see a doctor if you feel unwell. Please tell us too.'],
        },
        { title: 'Your rights', text: ['This policy does not take away any right you have under Indian consumer law.'] },
      ]}
    />
  );
}
