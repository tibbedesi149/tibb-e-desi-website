import type { Metadata } from 'next';
import { JournalCard } from '@/components/JournalCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { getPosts } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Articles on Ayurvedic and Unani herbs, how they are used and when to take them.',
};

export default async function JournalPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHeader title="Journal" urdu="حکمت">
        How the herbs are used, and when to take them.
      </PageHeader>
      <div className="wrap py-4 md:py-12">
        {posts.length === 0 && <p className="py-16 text-center text-lg text-ash">New articles are on the way.</p>}
        <ul className="grid gap-x-7 gap-y-4 md:gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}><JournalCard post={post} list /></li>
          ))}
        </ul>
      </div>
    </>
  );
}
