import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap py-14 md:py-24 text-center">
      <h1 className="font-display text-2xl md:text-4xl">We could not find that page</h1>
      <p className="mt-2 text-ash">The remedy or article may have been removed.</p>
      <Link href="/shop" className="btn-green mt-5">See all remedies</Link>
    </div>
  );
}
