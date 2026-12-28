import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage } from '@/components/PolicyPage';
import { PAY_ONLINE } from '@/lib/pay';

export const metadata: Metadata = {
  title: 'Terms',
  description: 'The terms for ordering from Tibb-e-Desi.',
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms"
      updated="28 December 2026"
      sections={[
        {
          title: 'Ordering',
          text: [
            'Please give your correct name, address and mobile number. We may call or message you to confirm your order before we send it.',
            'We may cancel an order if an item is not available, we cannot deliver to your address, the price shown was clearly a mistake, or we cannot reach you. ' +
              (PAY_ONLINE ? 'We will tell you if we can, and return anything you have paid.' : 'We will tell you if we can, and you will not be charged.'),
          ],
        },
        { title: 'Prices and payment', text: [`Prices are in Indian rupees. Checkout shows the total, and you pay it ${PAY_ONLINE ? 'online through Razorpay or in cash on delivery. An online order is placed once the payment goes through' : 'in cash on delivery'}. A coupon works only under the conditions shown with it.`] },
        {
          title: 'Using our products',
          text: [
            'Read the label and the advice on the product page before use. Our products do not replace medical treatment, and results differ from person to person.',
            'Ask a doctor first if you are pregnant or breastfeeding, have an allergy or health condition, take other medicine, or are buying for a baby or child.',
          ],
        },
        {
          title: 'Delivery, returns and privacy',
          text: [<>See <Link href="/delivery" className="link">delivery</Link>, <Link href="/returns" className="link">returns and refunds</Link> and <Link href="/privacy" className="link">privacy</Link>.</>],
        },
        { title: 'Law', text: ['Indian law applies. Nothing here takes away any right you have under consumer law.'] },
      ]}
    />
  );
}
