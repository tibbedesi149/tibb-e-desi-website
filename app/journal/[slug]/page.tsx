import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductImage } from '@/components/products/ProductImage';
import { getPost, getPosts } from '@/lib/store';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function ArticlePage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <article>
      <header className="border-b border-line bg-leaf">
        <div className="wrap grid items-center gap-8 py-5 md:grid-cols-[1fr_16rem] md:gap-14 md:py-10">
          <div>
            <Link href="/journal" className="link">Journal</Link>
            <h1 className="mt-3 font-display text-[clamp(1.45rem,3.6vw,2.7rem)] leading-tight">{post.title}</h1>
            <p className="mt-2 text-sm text-ash md:mt-4">{[post.tag, post.date].filter(Boolean).join(', ')}</p>
          </div>
          <div className="mehrab relative hidden aspect-[4/5] bg-velvet-light md:block">
            <ProductImage src={post.image} name={post.tag} sizes="288px" preload />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[68ch] px-4 py-6 text-base md:py-14 md:text-[17px]">
        {post.excerpt && <p className="mb-5 text-[17px] font-semibold leading-snug md:mb-7 md:text-xl">{post.excerpt}</p>}
        {post.content.split(/\n\s*\n/).filter(Boolean).map((paragraph, i) => (
          <p key={i} className="mb-5 whitespace-pre-line">{paragraph}</p>
        ))}
        <p className="mt-10 border-t border-line pt-5 text-base text-ash">
          This article describes traditional use and is not medical advice. Do not stop prescribed
          medicine without asking your doctor.
        </p>
        <Link href="/shop" className="btn-green mt-7">See all remedies</Link>
      </div>
    </article>
  );
}
