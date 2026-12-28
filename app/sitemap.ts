import type { MetadataRoute } from 'next';
import { policies } from '@/lib/policies';
import { getPosts, getProducts } from '@/lib/store';

// Without this the list would stay as it was when the website was last built.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return [];
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);
  return [
    '/', '/shop', '/journal', '/about', '/contact', ...policies.map((p) => p.href),
    ...products.map((p) => `/products/${p.id}`),
    ...posts.map((p) => `/journal/${p.slug}`),
  ].map((path) => ({ url: new URL(path, site).href }));
}
