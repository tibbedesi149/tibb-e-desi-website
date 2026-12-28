import 'server-only';
import { cache } from 'react';
import { products as fallbackProducts, type Product } from '@/data/products';
import { posts as fallbackPosts, type Post } from '@/data/posts';
import { getSupabase } from '@/lib/supabase';

export interface StoreSettings {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  /** null when the settings could not be loaded */
  shippingFee: number | null;
  freeShippingAbove: number | null;
}

/* eslint-disable @typescript-eslint/no-explicit-any -- rows come untyped from the database */
const toProduct = (row: any): Product => ({
  id: row.id,
  name: row.name,
  urduName: row.urdu_name ?? '',
  tagline: row.tagline ?? '',
  description: row.description ?? '',
  benefits: Array.isArray(row.benefits) ? row.benefits : [],
  ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
  howToUse: row.how_to_use ?? '',
  price: Number(row.price),
  originalPrice: Number(row.original_price),
  image: row.image ?? '',
  category: row.category ?? '',
  care: row.care || undefined,
  video: row.video || undefined,
  variants: (Array.isArray(row.variants) ? row.variants : []).map((v: any) => ({
    id: v.id,
    name: v.name,
    price: Number(v.price),
    originalPrice: Number(v.original_price ?? v.price),
    units: Number(v.units) || 1,
  })),
  stock: row.unlimited_stock ? null : (row.stock_quantity ?? 0),
});

const toPost = (row: any): Post => ({
  slug: row.slug,
  title: row.title,
  tag: row.tag,
  date: row.published_date ?? '',
  excerpt: row.excerpt ?? '',
  content: row.content ?? '',
  image: row.image ?? '',
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export const getProducts = cache(async (): Promise<Product[]> => {
  try {
    const { data, error } = await getSupabase()
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at')
      .order('id')
      .retry(false);
    if (error) throw error;
    return data.map(toProduct);
  } catch (e) {
    console.error('Could not load products, using the built-in list:', e);
    return fallbackProducts;
  }
});

export async function getProduct(id: string) {
  return (await getProducts()).find((p) => p.id === id) ?? null;
}

export const getPosts = cache(async (): Promise<Post[]> => {
  try {
    const { data, error } = await getSupabase()
      .from('journal_posts')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .order('slug')
      .retry(false);
    if (error) throw error;
    return data.map(toPost);
  } catch (e) {
    console.error('Could not load articles, using the built-in list:', e);
    return fallbackPosts;
  }
});

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

export const getSettings = cache(async (): Promise<StoreSettings> => {
  try {
    const { data, error } = await getSupabase().from('store_settings').select('*').retry(false).single();
    if (error) throw error;
    return {
      phone: data.phone || null,
      whatsapp: data.whatsapp || null,
      email: data.email || null,
      address: data.address || null,
      hours: data.hours || null,
      shippingFee: Number(data.shipping_fee),
      freeShippingAbove: Number(data.free_shipping_above),
    };
  } catch (e) {
    console.error('Could not load store settings:', e);
    return {
      phone: null, whatsapp: null, email: 'support@tibbedesi.in', address: null, hours: null,
      shippingFee: null, freeShippingAbove: null,
    };
  }
});

export function deliveryText(s: StoreSettings) {
  if (s.shippingFee === null) return null;
  if (s.shippingFee === 0) return 'Free delivery on every order';
  const fee = `Delivery ₹${s.shippingFee.toLocaleString('en-IN')}`;
  return s.freeShippingAbove
    ? `${fee}, free on orders of ₹${s.freeShippingAbove.toLocaleString('en-IN')} or more`
    : `${fee} per order`;
}
