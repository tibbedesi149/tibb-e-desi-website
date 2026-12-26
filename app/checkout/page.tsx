import type { Metadata } from 'next';
import { Checkout } from '@/components/cart/Checkout';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="Checkout" />
      <div className="wrap py-3.5 md:py-12">
        <Checkout />
      </div>
    </>
  );
}
