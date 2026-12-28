import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProductGrid, ShopBrowser } from '@/components/products/ShopBrowser';
import { PAY_ONLINE } from '@/lib/pay';
import { getProducts } from '@/lib/store';

export const metadata: Metadata = {
  title: 'All remedies',
  description: 'Ayurvedic and Unani remedies for digestion, vitality, women’s health, blood sugar and immunity.',
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader title="All remedies" urdu="دوائیں">
        Search by remedy or by herb. {PAY_ONLINE ? 'Pay online or in cash on delivery.' : 'Every order is cash on delivery.'}
      </PageHeader>
      <div className="wrap py-3 md:py-9">
        <Suspense fallback={<ProductGrid products={products} />}>
          <ShopBrowser products={products} />
        </Suspense>
      </div>
    </>
  );
}
