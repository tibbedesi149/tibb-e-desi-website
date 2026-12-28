import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { TrackOrder } from '@/components/TrackOrder';

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Check where your Tibb-e-Desi parcel is.',
};

export default function TrackPage() {
  return (
    <>
      <PageHeader title="Track your order">Use the order number and the phone number you ordered with.</PageHeader>
      <div className="wrap max-w-2xl py-4 md:py-14">
        <Suspense>
          <TrackOrder />
        </Suspense>
      </div>
    </>
  );
}
