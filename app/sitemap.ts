import type { MetadataRoute } from 'next';
import { getPosts, getProducts } from '@/lib/store';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return [];
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);
  return [
    '/', '/shop', '/journal', '/about', '/contact',
    ...products.map((p) => `/products/${p.id}`),
    ...posts.map((p) => `/journal/${p.slug}`),
  ].map((path) => ({ url: new URL(path, site).href }));
}
