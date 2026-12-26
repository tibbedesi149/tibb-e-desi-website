import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Banknote, Leaf, PackageSearch, Truck } from 'lucide-react';
import { BuyBox } from '@/components/products/AddToBag';
import { Price } from '@/components/products/Price';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductImage } from '@/components/products/ProductImage';
import { categoryLabel } from '@/lib/categories';
import { phoneDigits } from '@/lib/format';
import { herbName } from '@/lib/herbs';
import { deliveryText, getProduct, getProducts, getSettings } from '@/lib/store';

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) return {};
  return {
    title: `${product.name}: ${product.tagline}`,
    description: product.description,
    openGraph: product.image ? { images: [product.image] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const [product, products, settings] = await Promise.all([getProduct(id), getProducts(), getSettings()]);
  if (!product) notFound();

  const delivery = deliveryText(settings);
  const related = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  const facts = [
    { icon: Banknote, title: 'Pay on delivery', text: 'Give the courier cash. Nothing is paid online.' },
    ...(delivery ? [{ icon: Truck, title: settings.shippingFee === 0 ? 'Free delivery' : 'Home delivery', text: `${delivery}.` }] : []),
    { icon: PackageSearch, title: 'Track parcel', text: 'Track it with your order number and phone.' },
  ];
  const question = `Hello, I have a question about ${product.name}.`;

  return (
    <>
      <div className="wrap grid gap-3.5 pb-6 pt-2.5 md:grid-cols-2 md:gap-10 md:pt-8 lg:gap-16 lg:pb-16">
        <nav aria-label="Breadcrumb" className="text-xs text-ash md:col-span-2 md:text-sm md:-mb-4">
          <Link href="/shop" className="hover:text-ink hover:underline">All remedies</Link>
          {product.category && (
            <>
              <span aria-hidden="true" className="mx-2">/</span>
              <Link
                href={`/shop?category=${encodeURIComponent(product.category)}`}
                className="hover:text-ink hover:underline"
              >
                {categoryLabel(product.category)}
              </Link>
            </>
          )}
        </nav>

        <div className="relative aspect-[4/3] self-start overflow-hidden rounded-2xl bg-leaf md:sticky md:top-24 md:aspect-square md:rounded-3xl">
          <ProductImage
            src={product.image}
            name={product.name}
            urduName={product.urduName}
            sizes="(min-width: 768px) 50vw, 100vw"
            preload
            className="settle"
          />
        </div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="font-display text-[clamp(1.4rem,3.4vw,2.6rem)] leading-tight">{product.name}</h1>
            {product.urduName && (
              <p className="urdu -mt-0.5 shrink-0 text-lg text-neem md:text-3xl" lang="ur">{product.urduName}</p>
            )}
          </div>
          <p className="text-sm text-ash md:mt-1 md:text-lg">{product.tagline}</p>
          <div className="mt-2 md:mt-4">
            <Price price={product.price} originalPrice={product.originalPrice} large />
          </div>
          {product.stock !== null && product.stock > 0 && product.stock <= 10 && (
            <p className="mt-1.5 text-sm font-semibold text-kesar">Only {product.stock} left</p>
          )}
          <div className="mt-3 md:mt-5">
            <BuyBox product={product} />
          </div>
          <ul className="mt-4 grid auto-cols-fr grid-flow-col gap-2 md:mt-6 md:block md:divide-y md:divide-line md:border-y md:border-line">
            {facts.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col items-center gap-1 rounded-xl bg-leaf px-1.5 py-2.5 text-center md:flex-row md:gap-4 md:rounded-none md:bg-transparent md:px-0 md:py-3 md:text-left">
                <Icon className="size-5 shrink-0 text-neem md:size-6" aria-hidden="true" />
                <p className="text-[11px] leading-tight md:text-[15px] md:leading-snug">
                  <strong className="block font-semibold">{title}</strong>
                  <span className="hidden text-ash md:inline">{text}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm md:mt-6 md:text-base">{product.description}</p>
          <p className="mt-2.5 text-sm md:mt-4 md:text-base">
            Not sure it suits you?{' '}
            {settings.whatsapp ? (
              <a
                href={`https://wa.me/${phoneDigits(settings.whatsapp)}?text=${encodeURIComponent(question)}`}
                target="_blank"
                rel="noreferrer"
                className="link"
              >
                Ask us on WhatsApp
              </a>
            ) : (
              <Link href="/contact" className="link">Ask us first</Link>
            )}
          </p>
        </div>
      </div>

      <div className="border-y border-line bg-leaf">
        <div className="wrap grid gap-3 py-4 md:grid-cols-2 md:gap-7 md:py-14">
          {product.howToUse && (
            <section aria-labelledby="use" className="rounded-2xl bg-velvet p-4 text-paper md:col-span-2 md:p-8">
              <h2 id="use" className="font-display text-base text-haldi md:text-2xl">How to take it</h2>
              <p className="mt-1 max-w-3xl text-sm md:mt-2 md:text-lg">{product.howToUse}</p>
            </section>
          )}
          {product.ingredients.length > 0 && (
            <section aria-labelledby="ingredients" className="panel p-4 md:p-7">
              <h2 id="ingredients" className="font-display text-base md:text-2xl">What is in it</h2>
              <ul className="mt-2.5 flex flex-wrap gap-1.5 md:mt-4 md:gap-2.5">
                {product.ingredients.map((i) => (
                  <li key={i}>
                    <Link
                      href={`/shop?q=${encodeURIComponent(herbName(i))}`}
                      className="block rounded-full bg-leaf px-3 py-1.5 text-[13px] font-medium leading-snug transition-colors hover:bg-neem hover:text-white md:px-4 md:py-2 md:text-[15px]"
                    >
                      {i}<span className="sr-only">: see remedies with this herb</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {product.benefits.length > 0 && (
            <section aria-labelledby="benefits" className="panel p-4 md:p-7">
              <h2 id="benefits" className="font-display text-base md:text-2xl">What it is traditionally used for</h2>
              <ul className="mt-2 space-y-1.5 md:mt-4 md:space-y-2.5">
                {product.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm md:text-base">
                    <Leaf className="mt-0.5 size-4 md:mt-1 shrink-0 text-neem" aria-hidden="true" /> {b}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="care" className="md:col-span-2">
            <h2 id="care" className="font-bold">Before you start</h2>
            <p className="mt-0.5 max-w-4xl text-[13px] leading-snug text-ash md:text-[15px]">
              Do not stop any medicine your doctor has prescribed. Speak to a doctor first if you are pregnant,
              breastfeeding, have a health condition or take medicine for sugar, blood pressure or the heart. Keep
              out of reach of children.
            </p>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related" className="wrap overflow-hidden py-6 md:py-16">
          <h2 id="related" className="title mb-3 md:mb-7">More remedies</h2>
          <ul className="scroller gap-3 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
            {related.map((p) => (
              <li key={p.id} className="grid w-40 shrink-0 snap-start md:w-auto"><ProductCard product={p} /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
