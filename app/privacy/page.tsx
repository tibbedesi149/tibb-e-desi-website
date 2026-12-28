import type { Metadata } from 'next';
import { PolicyPage } from '@/components/PolicyPage';
import { PAY_ONLINE } from '@/lib/pay';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What Tibb-e-Desi keeps about you, why, and how to have it corrected or removed.',
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      updated="28 December 2026"
      sections={[
        {
          title: 'What we keep',
          text: [
            'When you order: your name, mobile number, address, what you bought, any note you write, and your email if you give it.',
            'When you write to us: your name, contact details and message. This can include what you tell us about your health.',
            'When you join the mailing list: your email address.',
            PAY_ONLINE
              ? 'If you pay online, you give your card, UPI or bank details to Razorpay, our payment company. We never see or keep them. We keep only the payment number and whether it was paid.'
              : 'We do not ask for card or bank details to place an order.',
          ],
        },
        {
          title: 'Why we keep it',
          text: ['To deliver your order, answer you, handle returns, keep our accounts, and send offers if you joined the mailing list.'],
        },
        {
          title: 'Who sees it',
          text: [
            `Our team, the courier who brings your parcel, ${PAY_ONLINE ? 'Razorpay if you pay online, ' : ''}and the companies that host our website, database and email for us. They may store it outside India. We also share it if the law requires it.`,
            'If you contact us on WhatsApp, its own privacy policy applies too. We do not sell your details.',
          ],
        },
        { title: 'On your device', text: ['Your browser remembers your bag, so it is still there when you come back. We do not use advertising trackers.'] },
        {
          title: 'Your choices',
          text: ['Ask us to show, correct or remove your details, or to take you off the mailing list. We may have to keep some order records for tax and legal reasons.'],
        },
      ]}
    />
  );
}
