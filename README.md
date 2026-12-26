# Tibb e Desi website

The cash-on-delivery shop for Tibb e Desi. Built with Next.js, Tailwind CSS, Zustand and Supabase.

## Set up

1. In the Supabase SQL editor, run `supabase/schema.sql`. It is safe to run again: it keeps your data and edits.
2. Install and configure:

   ```bash
   npm install
   cp .env.example .env.local
   ```

3. Fill in `.env.local` with the project URL, the anon key and the website's own address. The website does not need the service role key, so leave it out.
4. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

## How orders work

The database sets the prices, checks stock and coupons, and saves the order in one step (`place_order` in `supabase/schema.sql`). The browser never sends a price. Products, articles, phone number and delivery fee come from the admin panel and appear within about a minute. If the database cannot be reached, the shop still opens with the products in `data/products.ts`, but orders are refused with a clear message.

`supabase/schema.sql` is the same file in the admin repository. Change both together.
