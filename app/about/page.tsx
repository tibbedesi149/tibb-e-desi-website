import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = {
  title: 'About us',
  description: 'Tibb e Desi makes Ayurvedic and Unani remedies easy to understand and order at home.',
};

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About our dawakhana" urdu="ہمارا دواخانہ" />
      <div className="wrap grid items-center gap-5 py-5 md:grid-cols-2 md:gap-16 md:py-16">
        <div className="mehrab relative aspect-[4/5] max-h-[640px] w-full max-md:mx-auto max-md:max-w-[220px] bg-leaf">
          <Image
            src="/images/ojas_churna.jpg"
            alt="A jar of Ojas Churna on a wooden board with roots, cardamom and cloves"
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="max-w-xl space-y-3.5 md:space-y-5 md:text-[17px]">
          <p className="font-display text-xl leading-snug md:text-3xl">
            Every family deserves access to the wisdom of Ayurveda, without confusion and without shame.
          </p>
          <p>
            Tibb means medicine. Desi means ours. We bring together Ayurvedic and Unani formulas for
            the problems people often find hard to talk about: digestion, strength, women’s health and
            blood sugar.
          </p>
          <p>
            We list the herbs in every remedy and explain how to take it. If you are unsure, ask before
            you order. If it is not right for you, we would rather you did not buy it.
          </p>
          <p>Nothing is paid online. You pay the courier when your parcel arrives.</p>
          <div className="flex flex-wrap gap-3 pt-3">
            <Link href="/shop" className="btn-green">See the remedies</Link>
            <Link href="/contact" className="btn-line">Ask a question</Link>
          </div>
        </div>
      </div>
    </>
  );
}
