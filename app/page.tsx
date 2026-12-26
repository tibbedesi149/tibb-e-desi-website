import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Newsletter } from '@/components/home/Newsletter';
import { JournalCard } from '@/components/JournalCard';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductImage } from '@/components/products/ProductImage';
import { categories } from '@/lib/categories';
import { rupees } from '@/lib/format';
import { herbName } from '@/lib/herbs';
import { deliveryText, getPosts, getProducts, getSettings } from '@/lib/store';

export default async function Home() {
  const [products, posts, settings] = await Promise.all([getProducts(), getPosts(), getSettings()]);
  const herbs = [...new Set(products.flatMap((p) => p.ingredients.map(herbName)))];
  const delivery = deliveryText(settings);
  // The photos at the top; phones show only the first. A remedy taken off sale drops out.
  const heroes = ['shahi-josh', 'ojas-churna', 'nari-amrit'].flatMap((id) => {
    const found = products.find((p) => p.id === id);
    return found?.image.startsWith('/') || found?.image.includes('/store-images/') ? [found] : [];
  });
  // Each need is shown with the photo of a remedy for it.
  const needs = categories.flatMap((c) => {
    const inCategory = products.filter((p) => p.category === c.id);
    const shown = inCategory.find((p) => p.image) ?? inCategory[0];
    return shown ? [{ ...c, shown }] : [];
  });

  const questions = [
    {
      q: 'How do I pay?',
      a: 'In cash, to the courier, when the parcel reaches you. Nothing is paid online.',
    },
    ...(delivery ? [{ q: 'What does delivery cost?', a: `${delivery}.` }] : []),
    {
      q: 'Where is my order?',
      a: (
        <>
          <Link href="/track" className="link text-ink">Track your order</Link> with the order number you get at
          checkout and your mobile number.
        </>
      ),
    },
    {
      q: 'Can I take these with my other medicines?',
      a: (
        <>
          Ask your doctor first, and do not stop a medicine they prescribed. You can also{' '}
          <Link href="/contact" className="link text-ink">tell us what you take</Link> before you order.
        </>
      ),
    },
  ];

  return (
    <>
      <section className="overflow-hidden bg-leaf">
        <div className="wrap grid grid-cols-[1.35fr_1fr] items-center gap-4 md:grid-cols-[1fr_1.15fr] md:gap-12">
          <div className="py-5 md:py-16">
            <p className="urdu text-base text-neem md:text-3xl" lang="ur">اصلی دوا، اصلی فائدہ</p>
            <h1 className="font-display text-[clamp(1.6rem,5vw,4rem)] leading-[1.08] tracking-[-0.03em]">
              Asli dawai, asli faida
            </h1>
            <p className="mt-1.5 max-w-md text-[13px] leading-snug text-ash md:mt-5 md:text-lg md:leading-relaxed">
              Ayurvedic and Unani remedies with every herb named. Pay when it reaches your door.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 md:mt-8">
              <Link href="/shop" className="btn-green">Shop remedies</Link>
              <Link href="/contact" className="link hidden md:inline">Ask for advice</Link>
            </div>
          </div>
          <ul className="flex h-full items-end gap-3 pt-5 md:gap-5 md:pt-12">
            {heroes.map((p, i) => (
              <li key={p.id} className={`flex-1 ${i === 0 ? 'md:order-2 md:flex-[1.25]' : i === 1 ? 'hidden md:order-1 md:block' : 'hidden md:order-3 md:block'}`}>
                <Link href={`/products/${p.id}`} className="group block">
                  <span className="hidden text-center md:mb-3 md:block">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="text-ash tabular-nums">{rupees(p.price)}</span>
                  </span>
                  <span className={`mehrab relative block overflow-hidden bg-velvet-light ${i === 0 ? 'aspect-[4/5.2] md:aspect-[4/6.2]' : 'aspect-[4/6]'}`}>
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      preload={i === 0}
                      sizes={i === 0 ? '(min-width: 768px) 280px, 42vw' : '(min-width: 768px) 220px, 1px'}
                      className="settle object-cover"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="needs" className="wrap pt-5 md:pt-16">
        <h2 id="needs" className="title">What do you need help with?</h2>
        <ul className="mt-3 grid grid-cols-5 gap-2 md:mt-8 md:gap-8">
          {needs.map(({ id, label, urdu, shown }) => (
            <li key={id}>
              <Link href={`/shop?category=${encodeURIComponent(id)}`} className="group block text-center">
                <span className="relative mx-auto block aspect-square max-w-36 overflow-hidden rounded-full bg-velvet-light ring-1 ring-line transition-shadow group-hover:ring-2 group-hover:ring-neem">
                  <ProductImage
                    src={shown.image}
                    name={shown.name}
                    sizes="(min-width: 768px) 144px, 64px"
                    className="transition-transform duration-700 group-hover:scale-110"
                  />
                </span>
                <span className="mt-1.5 block text-[11px] font-semibold leading-tight md:mt-3 md:text-base">{label}</span>
                <span className="urdu hidden text-lg text-neem md:block" lang="ur">{urdu}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="remedies" className="wrap py-6 md:py-16">
        <div className="mb-3 flex items-end justify-between gap-4 md:mb-7">
          <h2 id="remedies" className="title">Our remedies</h2>
          <Link href="/shop" className="link shrink-0 text-sm md:text-base">See all</Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 md:gap-x-5 md:gap-y-9 lg:grid-cols-4">
          {products.slice(0, 8).map((p) => (
            <li key={p.id} className="grid min-w-0"><ProductCard product={p} /></li>
          ))}
          {/* Fills the row, and helps people who have looked at everything and are still unsure. */}
          <li className="grid min-w-0">
            <Link
              href="/contact"
              className="group flex flex-col justify-between gap-4 rounded-xl bg-velvet p-3.5 text-paper transition-colors hover:bg-neem md:rounded-2xl md:p-6"
            >
              <span className="font-display text-base leading-snug md:text-2xl">Not sure which one is for you?</span>
              <span>
                <span className="block text-xs leading-snug text-paper/85 md:text-[15px]">
                  Tell us what is troubling you. We reply privately, before you spend anything.
                </span>
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-haldi md:mt-4 md:text-base">
                  Ask us <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {herbs.length > 0 && (
        <section aria-labelledby="herbs" className="bg-haldi text-velvet">
          <div className="wrap py-6 md:py-16">
            <h2 id="herbs" className="title">Jadi-booti, by name</h2>
            <p className="mt-0.5 max-w-lg text-[13px] md:mt-2 md:text-lg">Choose a herb to see which remedies contain it.</p>
            <ul className="mt-3 flex flex-wrap gap-1.5 md:mt-7 md:gap-2.5">
              {herbs.map((herb) => (
                <li key={herb}>
                  <Link
                    href={`/shop?q=${encodeURIComponent(herb)}`}
                    className="block rounded-full border border-velvet/30 px-3 py-1.5 text-[13px] font-semibold leading-snug transition-colors hover:bg-velvet hover:text-haldi md:px-5 md:py-2.5 md:text-base"
                  >
                    {herb}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="questions" className="wrap grid items-center py-6 md:grid-cols-2 md:gap-16 md:py-16">
        <div className="mehrab rise relative hidden aspect-[4/5] max-h-[560px] w-full bg-leaf md:block">
          <Image
            src="/images/mardana_taqat.jpg"
            alt="Mardana Taqat bottle with ashwagandha roots and a bowl of shilajit"
            fill
            sizes="(min-width: 768px) 50vw, 1px"
            className="object-cover object-[60%_50%]"
          />
        </div>
        <div>
          <h2 id="questions" className="title">Before you order</h2>
          <div className="mt-3 divide-y md:mt-5 divide-line border-y border-line">
            {questions.map(({ q, a }, i) => (
              <details key={q} name="questions" open={i === 0} className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-2 text-sm font-semibold md:min-h-14 md:py-3 md:text-lg [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown className="size-5 shrink-0 text-neem transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-3.5 pr-8 text-sm text-ash md:pb-5 md:text-base">{a}</p>
              </details>
            ))}
          </div>
          <Link href="/contact" className="btn-line mt-4 text-neem md:mt-7">Ask something else</Link>
        </div>
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="journal" className="overflow-hidden border-t border-line">
          <div className="wrap py-6 md:py-16">
            <div className="mb-3 flex items-end justify-between gap-4 md:mb-7">
              <h2 id="journal" className="title">From the journal</h2>
              <Link href="/journal" className="link shrink-0 text-sm md:text-base">All articles</Link>
            </div>
            <ul className="scroller gap-3 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible">
              {posts.slice(0, 3).map((post) => (
                <li key={post.slug} className="w-[62%] shrink-0 snap-start md:w-auto">
                  <JournalCard post={post} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="offer" className="bg-velvet-light text-paper">
        <div className="wrap grid gap-3.5 py-6 md:grid-cols-2 md:items-center md:gap-16 md:py-14">
          <div>
            <h2 id="offer" className="title">15% off your first order</h2>
            <p className="mt-1 max-w-md text-sm text-paper/85 md:text-base">Join our mailing list and the code appears right here.</p>
          </div>
          <Newsletter />
        </div>
      </section>
    </>
  );
}
