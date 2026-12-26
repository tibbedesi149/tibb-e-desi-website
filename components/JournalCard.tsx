import Link from 'next/link';
import { ProductImage } from '@/components/products/ProductImage';
import type { Post } from '@/data/posts';

/** `list` puts the photo beside the text on phones. */
export function JournalCard({ post, list }: { post: Post; list?: boolean }) {
  return (
    <article className={`group relative h-full ${list ? 'grid grid-cols-[6.5rem_1fr] items-center gap-3 sm:block' : ''}`}>
      <div className={`relative overflow-hidden rounded-xl bg-leaf md:aspect-[4/3] md:rounded-2xl ${list ? 'aspect-square sm:aspect-[16/10]' : 'aspect-[16/10]'}`}>
        <ProductImage
          src={post.image}
          name={post.tag}
          sizes="(min-width: 768px) 400px, 80vw"
          className="transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div>
      <p className={`text-xs text-ash md:mt-4 md:text-sm ${list ? 'sm:mt-2.5' : 'mt-2.5'}`}>{[post.tag, post.date].filter(Boolean).join(', ')}</p>
      <h3 className="mt-0.5 font-display text-[15px] leading-snug md:mt-1 decoration-haldi decoration-2 underline-offset-4 group-hover:underline md:text-xl">
        <Link href={`/journal/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
      </h3>
      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ash md:mt-2 md:text-[15px]">{post.excerpt}</p>
      </div>
    </article>
  );
}
