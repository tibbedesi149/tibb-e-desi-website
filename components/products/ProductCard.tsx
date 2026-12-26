import Link from 'next/link';
import type { Product } from '@/data/products';
import { AddToBag } from './AddToBag';
import { percentOff, Price } from './Price';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: Product }) {
  const off = percentOff(product.price, product.originalPrice);
  return (
    <article className="group relative flex min-w-0 flex-col">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-leaf md:rounded-2xl">
        <ProductImage
          src={product.image}
          name={product.name}
          urduName={product.urduName}
          sizes="(min-width: 1024px) 290px, (min-width: 768px) 33vw, 50vw"
          className="transition-transform duration-700 group-hover:scale-105"
        />
        {off > 0 && (
          <span className="absolute left-0 top-0 rounded-br-xl bg-kesar px-2 py-1 text-[11px] font-bold leading-none text-white md:px-3 md:py-1.5 md:text-xs">
            {off}% off
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-2 md:pt-3">
        <h3 className="text-sm font-semibold leading-snug decoration-haldi decoration-2 underline-offset-4 group-hover:underline md:text-[17px]">
          {/* The link covers the whole card; the button sits above it. */}
          <Link href={`/products/${product.id}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="truncate text-xs text-ash md:text-sm">{product.tagline}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1.5 md:pt-2.5">
          <Price price={product.price} originalPrice={product.originalPrice} />
          <div className="relative">
            <AddToBag product={product} />
          </div>
        </div>
      </div>
    </article>
  );
}
