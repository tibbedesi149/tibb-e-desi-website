-- ==============================================================================
-- TIBB E DESI (DAWAKHANA) - COMPLETE SUPABASE DATABASE SETUP & DATA MIGRATION
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. UPDATED_AT TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==============================================================================
-- 3. PRODUCTS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    urdu_name TEXT,
    tagline TEXT,
    description TEXT,
    benefits JSONB DEFAULT '[]'::jsonb,
    ingredients JSONB DEFAULT '[]'::jsonb,
    how_to_use TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    original_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    image TEXT,
    card_bg TEXT DEFAULT '#FFFFFF',
    accent_color TEXT DEFAULT '#111111',
    stock_quantity INTEGER DEFAULT 100,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Trigger for products updated_at
DROP TRIGGER IF EXISTS trigger_products_updated_at ON public.products;
CREATE TRIGGER trigger_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Products Policies: Public can read active products, service_role has full access
DROP POLICY IF EXISTS "Public can view active products" ON public.products;
CREATE POLICY "Public can view active products" 
    ON public.products 
    FOR SELECT 
    USING (is_active = true);

DROP POLICY IF EXISTS "Service role has full access to products" ON public.products;
CREATE POLICY "Service role has full access to products" 
    ON public.products 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- Convenient view matching exact frontend camelCase interface
CREATE OR REPLACE VIEW public.products_view AS
SELECT
    id,
    name,
    urdu_name AS "urduName",
    tagline,
    description,
    benefits,
    ingredients,
    how_to_use AS "howToUse",
    price,
    original_price AS "originalPrice",
    image,
    card_bg AS "cardBg",
    accent_color AS "accentColor",
    stock_quantity AS "stockQuantity",
    is_active AS "isActive",
    created_at AS "createdAt",
    updated_at AS "updatedAt"
FROM public.products;

-- ==============================================================================
-- 4. JOURNAL POSTS (BLOG ARTICLES) TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.journal_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    tag TEXT NOT NULL,
    excerpt TEXT,
    content TEXT,
    image TEXT,
    bg_color TEXT DEFAULT '#F5F5F5',
    published_date TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Trigger for journal_posts updated_at
DROP TRIGGER IF EXISTS trigger_journal_posts_updated_at ON public.journal_posts;
CREATE TRIGGER trigger_journal_posts_updated_at
    BEFORE UPDATE ON public.journal_posts
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;

-- Journal Policies
DROP POLICY IF EXISTS "Public can view published journal posts" ON public.journal_posts;
CREATE POLICY "Public can view published journal posts" 
    ON public.journal_posts 
    FOR SELECT 
    USING (is_published = true);

DROP POLICY IF EXISTS "Service role has full access to journal posts" ON public.journal_posts;
CREATE POLICY "Service role has full access to journal posts" 
    ON public.journal_posts 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- ==============================================================================
-- 5. CONTACT MESSAGES TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'unread',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Contact Messages Policies: Public can insert messages, service_role can view/update
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages" 
    ON public.contact_messages 
    FOR INSERT 
    WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to contact messages" ON public.contact_messages;
CREATE POLICY "Service role has full access to contact messages" 
    ON public.contact_messages 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- ==============================================================================
-- 6. NEWSLETTER SUBSCRIBERS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Newsletter Policies: Public can subscribe, service_role can manage
DROP POLICY IF EXISTS "Public can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Public can subscribe to newsletter" 
    ON public.newsletter_subscribers 
    FOR INSERT 
    WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Service role has full access to newsletter subscribers" 
    ON public.newsletter_subscribers 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- ==============================================================================
-- 7. ORDERS & ORDER ITEMS TABLES (E-COMMERCE CHECKOUT)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE DEFAULT 'TIBB-' || UPPER(SUBSTRING(gen_random_uuid()::text, 1, 8)),
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT,
    postal_code TEXT,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_method TEXT DEFAULT 'COD',
    payment_status TEXT DEFAULT 'pending',
    order_status TEXT DEFAULT 'processing',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Trigger for orders updated_at
DROP TRIGGER IF EXISTS trigger_orders_updated_at ON public.orders;
CREATE TRIGGER trigger_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Orders Policies: service_role can manage
-- Customers place orders through place_order() below, never by direct insert.
DROP POLICY IF EXISTS "Public can create orders" ON public.orders;

DROP POLICY IF EXISTS "Service role has full access to orders" ON public.orders;
CREATE POLICY "Service role has full access to orders" 
    ON public.orders 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

DROP POLICY IF EXISTS "Public can insert order items" ON public.order_items;

DROP POLICY IF EXISTS "Service role has full access to order items" ON public.order_items;
CREATE POLICY "Service role has full access to order items" 
    ON public.order_items 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- ==============================================================================
-- 8. DATA TRANSFER: PRODUCTS (ONLY IF MISSING)
-- ==============================================================================
INSERT INTO public.products (
    id,
    name,
    urdu_name,
    tagline,
    description,
    benefits,
    ingredients,
    how_to_use,
    price,
    original_price,
    image,
    card_bg,
    accent_color,
    stock_quantity,
    is_active
) VALUES 
(
    'jigar-gold',
    'Jigar Gold',
    'جگر گولڈ',
    'Liver Detox & Digestive Wellness',
    'A powerful Ayurvedic liver support formula made with Kutki, Bhumiamalaki and pure Haldi. Cleanses the liver, improves digestion, and restores natural energy from within.',
    '["Deep liver cleansing & detox", "Improves digestion & reduces bloating", "Boosts natural energy levels", "Supports healthy bile production", "Protects liver from daily toxins"]'::jsonb,
    '["Kutki", "Bhumiamalaki", "Pure Haldi (Turmeric)", "Punarnava", "Makoy"]'::jsonb,
    'Take 2 drops in warm water every morning on an empty stomach. Continue for 30 days for best results.',
    999,
    1499,
    '/images/jigar_gold.jpg',
    '#E8F5E9',
    '#2E7D32',
    150,
    true
),
(
    'mard-e-kamil',
    'Mard e Kamil',
    'مرد کامل',
    'Men''s Vitality & Sexual Wellness',
    'A royal Ayurvedic formula trusted for generations. Ashwagandha, pure Shilajit and Safed Musli work together to restore mardana taqat, boost stamina, and bring back real confidence.',
    '["Long-lasting strength & stamina", "Improves hardness & performance", "Reduces stress & mental fatigue", "Boosts testosterone naturally", "Improves overall vitality & mood"]'::jsonb,
    '["Ashwagandha Root Extract", "Pure Himalayan Shilajit", "Safed Musli", "Kesar (Saffron)", "Akarkara"]'::jsonb,
    'Take 2 capsules with warm milk at bedtime. Use consistently for 60 days for best results.',
    1599,
    2299,
    '/images/mard_e_kamil.jpg',
    '#FFF3E0',
    '#E65100',
    120,
    true
),
(
    'madhumehari',
    'Madhumehari',
    'مدھومیہاری',
    'Blood Sugar Support Formula',
    'An authentic Ayurvedic blend to naturally support healthy blood sugar levels. Karela, Methi and Jamun seed powder work synergistically for balanced glucose management.',
    '["Supports healthy blood sugar levels", "Reduces sugar cravings naturally", "Improves insulin sensitivity", "Supports weight management", "Boosts energy without sugar spikes"]'::jsonb,
    '["Karela (Bitter Gourd) Extract", "Methi Dana (Fenugreek)", "Jamun Seed Powder", "Gudmar", "Vijaysar"]'::jsonb,
    'Take 1 capsule twice daily before meals with water. Complement with a balanced diet.',
    1199,
    1799,
    '',
    '#E3F2FD',
    '#1565C0',
    200,
    true
),
(
    'nari-amrit',
    'Nari Amrit',
    'ناری امرت',
    'Women''s Hormonal & Reproductive Health',
    'Complete Ayurvedic tonic formulated for women. Enriched with Shatavari, Ashoka and Lodhra to regulate cycles, relieve cramps, and support hormonal balance.',
    '["Balances hormonal fluctuations", "Regulates menstrual cycles", "Relieves cramps & PMS discomfort", "Nourishes skin & hair health", "Enhances stamina & daily vitality"]'::jsonb,
    '["Shatavari", "Ashoka Bark", "Lodhra", "Dashamool", "Ghritkumari (Aloe Vera)"]'::jsonb,
    'Take 2 teaspoons (10ml) twice daily with equal quantity of water after meals.',
    899,
    1299,
    '/images/nari_amrit.jpg',
    '#FCE4EC',
    '#C2185B',
    100,
    true
),
(
    'shahi-josh',
    'Shahi Josh',
    'شاہی جوش',
    'Royal Stamina & Energy Booster',
    'A legendary Mughlai herbal formula infused with Gold Bhasma, Salab Misri, and Kesar for supreme physical vigor, endurance, and performance.',
    '["Extreme physical stamina & endurance", "Rapid recovery from fatigue", "Enhanced vigor and drive", "Supports muscle tone & strength", "Pure herbal formulation"]'::jsonb,
    '["Swarna Bhasma (Gold Bhasma)", "Salab Misri", "Kesar (Pure Saffron)", "Gokshura", "Kaunch Beej"]'::jsonb,
    'Take 1 capsule every night with sweetened warm milk.',
    1899,
    2799,
    '/images/shahi_josh.jpg',
    '#FFF8E1',
    '#F57F17',
    80,
    true
),
(
    'ojas-churna',
    'Ojas Churna',
    'اوجس چورن',
    'Immunity & Deep Rejuvenation',
    'A fine Rasayana powder crafted with Amla, Giloy, and Tulsi to build Ojas (vital life force), strengthen the immune system, and promote longevity.',
    '["Builds inner vitality (Ojas)", "Strengthens immunity against seasonal illnesses", "Promotes cellular longevity", "Aids digestion and nutrient absorption", "Reduces oxidative stress"]'::jsonb,
    '["Amalaki (Indian Gooseberry)", "Guduchi (Giloy)", "Tulsi Extract", "Yashtimadhu (Licorice)", "Pippali"]'::jsonb,
    'Take 1 teaspoon (3g) with warm water or honey twice daily.',
    699,
    999,
    '/images/ojas_churna.jpg',
    '#E0F2F1',
    '#00796B',
    150,
    true
),
(
    'mardana-taqat',
    'Mardana Taqat Prash',
    'مردانہ طاقت',
    'Traditional Herbal Vitality Paste',
    'Time-tested Unani and Ayurvedic prash enriched with dried fruits, herbs, and natural extracts for holistic male vitality and sustained power.',
    '["Traditional Unani herbal power formula", "Improves blood circulation and nerve strength", "Enhances stamina and vigor", "Combats weakness and lethargy", "Natural aphrodisiac blend"]'::jsonb,
    '["Pure Shilajit", "Majeeth", "Maghz Badam (Almond Extract)", "Maghz Akhrot (Walnut Extract)", "Zafran"]'::jsonb,
    'Take 1 spoonful (5g) every night with 250ml warm milk.',
    1499,
    2199,
    '/images/mardana_taqat.jpg',
    '#FBE9E7',
    '#D84315',
    90,
    true
)
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 9. DATA TRANSFER: JOURNAL POSTS (ONLY IF MISSING)
-- ==============================================================================
INSERT INTO public.journal_posts (
    slug,
    title,
    tag,
    excerpt,
    content,
    image,
    bg_color,
    published_date,
    is_published
) VALUES 
(
    'jigar-ki-safai-kyon-zaruri-hai',
    'Jigar ki safai kyon zaruri hai? Kutki aur Haldi ka raaz',
    'Liver Health',
    'Discover why liver detoxification is the foundation of Ayurvedic health. Learn how ancient herbs like Kutki and Haldi work together to restore energy levels and digestion naturally.',
    'Ayurveda considers the liver (Yakrit) as the primary seat of fire and metabolism (Pitta dosha). When daily toxins accumulate, it leads to fatigue, bloating, and dull skin. Classical herbs like Kutki and Haldi flush out accumulated impurities, tone bile secretion, and revitalize your digestive system.',
    '/images/jigar_gold.jpg',
    '#E8F5E9',
    'Aug 20, 2025',
    true
),
(
    'mardana-taqat-ashwagandha-vs-shilajit',
    'Mardana taqat: Ashwagandha vs Shilajit — kaunsa behtar hai?',
    'Men''s Wellness',
    'Both Ashwagandha and Shilajit are legendary in Ayurveda, but which one should you choose for vitality? A deep dive into their distinct benefits and why combining them works best.',
    'Ashwagandha is a renowned adaptogen that calms mental stress and cortisol while fueling physical stamina. Shilajit, harvested from the high Himalayas, supplies 84+ ionic trace minerals and fulvic acid for ATP cellular energy. When taken in synergy, they provide comprehensive male rejuvenation.',
    '/images/mard_e_kamil.jpg',
    '#FFF3E0',
    'Jul 15, 2025',
    true
),
(
    'blood-sugar-control-karela-methi',
    'Blood sugar control karein — Karela aur Methi ka sahi tarika',
    'Sugar Management',
    'Managing blood sugar spikes doesn''t have to be complicated. Learn the traditional methods of preparing and consuming Karela and Methi for optimal glucose balance.',
    'Karela contains natural compounds that act like insulin in facilitating cellular glucose uptake. Methi dana provides concentrated soluble mucilaginous fiber that moderates carbohydrate breakdown. This dual action helps keep blood sugar steady throughout the day.',
    '',
    '#E3F2FD',
    'Jun 10, 2025',
    true
),
(
    'ayurvedic-supplements-kab-lene-chahiye',
    'Ayurvedic supplements kab lene chahiye? Subah ya raat?',
    'Ayurveda Basics',
    'Timing is everything in Ayurveda. From liver detox on an empty stomach to calming herbs before bed, here is your definitive guide to supplement timing.',
    'In Ayurvedic pharmacology (Bhaishajya Kalpana), timing (Kaala) dramatically affects efficacy. Cleansing drops like Jigar Gold yield maximum results when consumed on an empty stomach in the morning. Rejuvenating vitality capsules should be consumed with warm milk before sleep for deep nighttime assimilation.',
    '/images/jigar_gold.jpg',
    '#F5F5F5',
    'May 22, 2025',
    true
)
ON CONFLICT (slug) DO NOTHING;

-- ==============================================================================
-- 10. STORE & CRM: SETTINGS, CUSTOMERS, COUPONS, ORDER HANDLING
-- The whole file is safe to run again: it only adds what is missing.
-- ==============================================================================

-- The view must follow the row security of the table under it, otherwise it
-- shows hidden products to the public.
ALTER VIEW public.products_view SET (security_invoker = true);

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS category TEXT;
UPDATE public.products AS p SET category = c.category
FROM (VALUES
    ('jigar-gold', 'Liver & Gut'),
    ('mard-e-kamil', 'Men''s Health'),
    ('madhumehari', 'Blood Sugar'),
    ('nari-amrit', 'Women''s Health'),
    ('shahi-josh', 'Men''s Health'),
    ('ojas-churna', 'Immunity & Detox'),
    ('mardana-taqat', 'Men''s Health')
) AS c(id, category)
WHERE p.id = c.id AND p.category IS NULL;

-- This file was a copy of the Nari Amrit photo, so Madhumehari showed the
-- wrong bottle. Upload the real photo in the admin panel.
UPDATE public.products SET image = '' WHERE image = '/images/madhumehari.jpg';
UPDATE public.journal_posts SET image = '' WHERE image = '/images/madhumehari.jpg';

ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.contact_messages ALTER COLUMN email DROP NOT NULL;

-- Store settings: one row, edited in the admin panel, read by the website.
CREATE TABLE IF NOT EXISTS public.store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    address TEXT,
    hours TEXT,
    shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
    free_shipping_above NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (free_shipping_above >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO public.store_settings (id, email, hours)
VALUES (1, 'support@tibbedesi.in', 'Mon–Sat: 10:00 AM – 6:30 PM IST')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read store settings" ON public.store_settings;
CREATE POLICY "Public can read store settings" ON public.store_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service role manages store settings" ON public.store_settings;
CREATE POLICY "Service role manages store settings" ON public.store_settings
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Indian mobile numbers are stored as 10 digits so one person is one customer.
CREATE OR REPLACE FUNCTION public.normalize_phone(p_phone TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
    SELECT CASE
        WHEN length(d) = 12 AND left(d, 2) = '91' THEN right(d, 10)
        WHEN length(d) = 11 AND left(d, 1) = '0' THEN right(d, 10)
        ELSE d
    END
    FROM (SELECT regexp_replace(coalesce(p_phone, ''), '\D', '', 'g') AS d) AS x
$$;

CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    follow_up_on DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS trigger_customers_updated_at ON public.customers;
CREATE TRIGGER trigger_customers_updated_at BEFORE UPDATE ON public.customers
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE IF NOT EXISTS public.customer_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customer_notes_customer_idx ON public.customer_notes (customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.coupons (
    code TEXT PRIMARY KEY CHECK (code = upper(code) AND code ~ '^[A-Z0-9]{3,20}$'),
    percent_off INTEGER NOT NULL CHECK (percent_off BETWEEN 1 AND 90),
    min_order NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (min_order >= 0),
    first_order_only BOOLEAN NOT NULL DEFAULT false,
    max_uses INTEGER CHECK (max_uses > 0),
    used_count INTEGER NOT NULL DEFAULT 0,
    expires_on DATE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- The 15% first-order offer the website already advertises.
INSERT INTO public.coupons (code, percent_off, first_order_only) VALUES ('TIBB15', 15, true)
ON CONFLICT (code) DO NOTHING;

ALTER TABLE public.orders ALTER COLUMN customer_email DROP NOT NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS request_id UUID UNIQUE;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS subtotal NUMERIC(10, 2);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS courier TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_number TEXT;
-- True while this order holds stock, so cancelling returns it exactly once.
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stock_deducted BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS orders_created_idx ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_customer_idx ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON public.order_items (order_id);

CREATE TABLE IF NOT EXISTS public.order_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    event TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_events_order_idx ON public.order_events (order_id, id);

-- Private tables: only the admin panel's service role may touch them.
DO $$
DECLARE t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['customers', 'customer_notes', 'coupons', 'order_events'] LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
        EXECUTE format('DROP POLICY IF EXISTS "Service role only" ON public.%I', t);
        EXECUTE format('CREATE POLICY "Service role only" ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)', t);
    END LOOP;
END $$;

-- Bring customers in from orders placed before this section existed.
INSERT INTO public.customers (phone, name, email, address, city, state, postal_code, created_at)
SELECT DISTINCT ON (public.normalize_phone(customer_phone))
    public.normalize_phone(customer_phone), customer_name,
    CASE WHEN customer_email LIKE '%@customer.tibbedesi.in' THEN NULL ELSE customer_email END,
    shipping_address, city, state, postal_code, created_at
FROM public.orders
WHERE customer_id IS NULL AND public.normalize_phone(customer_phone) <> ''
ORDER BY public.normalize_phone(customer_phone), created_at DESC
ON CONFLICT (phone) DO NOTHING;
UPDATE public.orders AS o SET customer_id = c.id
FROM public.customers AS c
WHERE o.customer_id IS NULL AND c.phone = public.normalize_phone(o.customer_phone);

CREATE OR REPLACE VIEW public.customer_summary WITH (security_invoker = true) AS
SELECT c.*,
    count(o.id) AS order_count,
    coalesce(sum(o.total_amount) FILTER (WHERE o.order_status <> 'cancelled'), 0) AS total_spent,
    max(o.created_at) AS last_order_at
FROM public.customers AS c
LEFT JOIN public.orders AS o ON o.customer_id = c.id
GROUP BY c.id;

-- Works out what a bag costs using the prices in the products table. Problems
-- with the coupon are returned in coupon_error; problems with items are raised.
CREATE OR REPLACE FUNCTION public.price_order(p_items JSONB, p_coupon TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_line RECORD;
    v_lines JSONB := '[]'::jsonb;
    v_subtotal NUMERIC := 0;
    v_discount NUMERIC := 0;
    v_shipping NUMERIC := 0;
    v_code TEXT := nullif(upper(trim(coalesce(p_coupon, ''))), '');
    v_coupon public.coupons;
    v_error TEXT;
    v_settings public.store_settings;
BEGIN
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array'
       OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
        RAISE EXCEPTION 'Your bag is empty.';
    END IF;

    FOR v_line IN
        SELECT i.id, i.quantity, p.name, p.price, p.is_active, coalesce(p.stock_quantity, 0) AS stock
        FROM (
            SELECT x.id, sum(x.quantity)::int AS quantity
            FROM jsonb_to_recordset(p_items) AS x(id TEXT, quantity INTEGER) GROUP BY x.id
        ) AS i
        LEFT JOIN public.products AS p ON p.id = i.id
        ORDER BY i.id
    LOOP
        IF v_line.name IS NULL OR v_line.is_active IS NOT TRUE THEN
            RAISE EXCEPTION '% is no longer available. Please remove it from your bag.', coalesce(v_line.name, 'An item');
        ELSIF v_line.quantity IS NULL OR v_line.quantity NOT BETWEEN 1 AND 20 THEN
            RAISE EXCEPTION 'You can order 1 to 20 of %.', v_line.name;
        ELSIF v_line.stock <= 0 THEN
            RAISE EXCEPTION '% is out of stock. Please remove it from your bag.', v_line.name;
        ELSIF v_line.quantity > v_line.stock THEN
            RAISE EXCEPTION 'Only % of % left in stock.', v_line.stock, v_line.name;
        END IF;
        v_subtotal := v_subtotal + v_line.price * v_line.quantity;
        v_lines := v_lines || jsonb_build_object(
            'id', v_line.id, 'name', v_line.name, 'quantity', v_line.quantity,
            'unit_price', v_line.price, 'total', v_line.price * v_line.quantity);
    END LOOP;

    IF v_code IS NOT NULL THEN
        SELECT * INTO v_coupon FROM public.coupons WHERE code = v_code;
        IF v_coupon.code IS NULL OR NOT v_coupon.is_active THEN
            v_error := 'This coupon code is not valid.';
        ELSIF v_coupon.expires_on < (now() AT TIME ZONE 'Asia/Kolkata')::date THEN
            v_error := 'This coupon has expired.';
        ELSIF v_coupon.used_count >= v_coupon.max_uses THEN
            v_error := 'This coupon has been fully used.';
        ELSIF v_subtotal < v_coupon.min_order THEN
            v_error := format('This coupon needs an order of at least ₹%s.', v_coupon.min_order::int);
        ELSE
            v_discount := round(v_subtotal * v_coupon.percent_off / 100);
        END IF;
    END IF;

    SELECT * INTO v_settings FROM public.store_settings WHERE id = 1;
    v_shipping := coalesce(v_settings.shipping_fee, 0);
    IF v_settings.free_shipping_above > 0 AND v_subtotal - v_discount >= v_settings.free_shipping_above THEN
        v_shipping := 0;
    END IF;

    RETURN jsonb_build_object(
        'items', v_lines, 'subtotal', v_subtotal, 'discount', v_discount,
        'shipping', v_shipping, 'total', v_subtotal - v_discount + v_shipping,
        'coupon', CASE WHEN v_error IS NULL THEN v_code END, 'coupon_error', v_error,
        'first_order_only', coalesce(v_error IS NULL AND v_coupon.first_order_only, false));
END $$;

CREATE OR REPLACE FUNCTION public.quote_order(p_items JSONB, p_coupon TEXT DEFAULT NULL)
RETURNS JSONB LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
    SELECT public.price_order(p_items, p_coupon)
$$;

-- Saves an order, its items, the customer and the stock change together, or
-- nothing at all. Sending the same p_request_id twice returns the first order.
CREATE OR REPLACE FUNCTION public.place_order(p_request_id UUID, p_customer JSONB, p_items JSONB, p_coupon TEXT DEFAULT NULL)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_phone TEXT := public.normalize_phone(p_customer->>'phone');
    v_name TEXT := left(trim(coalesce(p_customer->>'name', '')), 120);
    v_email TEXT := nullif(left(trim(coalesce(p_customer->>'email', '')), 200), '');
    v_address TEXT := left(trim(coalesce(p_customer->>'address', '')), 500);
    v_city TEXT := left(trim(coalesce(p_customer->>'city', '')), 100);
    v_state TEXT := nullif(left(trim(coalesce(p_customer->>'state', '')), 100), '');
    v_pin TEXT := trim(coalesce(p_customer->>'postal_code', ''));
    v_notes TEXT := nullif(left(trim(coalesce(p_customer->>'notes', '')), 500), '');
    v_order public.orders;
    v_customer_id UUID;
    v_price JSONB;
BEGIN
    IF p_request_id IS NULL THEN RAISE EXCEPTION 'Please refresh the page and try again.'; END IF;
    IF v_phone !~ '^[6-9][0-9]{9}$' THEN RAISE EXCEPTION 'Enter a valid 10-digit mobile number.'; END IF;
    IF v_name = '' OR v_address = '' OR v_city = '' THEN RAISE EXCEPTION 'Enter your name, address and city.'; END IF;
    IF v_pin !~ '^[1-9][0-9]{5}$' THEN RAISE EXCEPTION 'Enter a valid 6-digit PIN code.'; END IF;

    -- One order at a time per phone number, so the checks below cannot race.
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_phone));

    SELECT * INTO v_order FROM public.orders WHERE request_id = p_request_id;
    IF v_order.id IS NOT NULL THEN
        RETURN jsonb_build_object('order_number', v_order.order_number, 'total', v_order.total_amount);
    END IF;

    IF (SELECT count(*) FROM public.orders
        WHERE customer_phone = v_phone AND created_at > now() - interval '1 hour') >= 5 THEN
        RAISE EXCEPTION 'Too many orders from this number. Please try again later.';
    END IF;

    -- Lock in a fixed order so two customers cannot buy the same last bottle.
    PERFORM 1 FROM public.products
        WHERE id IN (SELECT x.id FROM jsonb_to_recordset(p_items) AS x(id TEXT)) ORDER BY id FOR UPDATE;
    PERFORM 1 FROM public.coupons WHERE code = upper(trim(coalesce(p_coupon, ''))) FOR UPDATE;

    v_price := public.price_order(p_items, p_coupon);
    IF v_price->>'coupon_error' IS NOT NULL THEN RAISE EXCEPTION '%', v_price->>'coupon_error'; END IF;
    IF (v_price->>'first_order_only')::boolean AND EXISTS (
        SELECT 1 FROM public.orders
        WHERE public.normalize_phone(customer_phone) = v_phone AND order_status <> 'cancelled'
    ) THEN
        RAISE EXCEPTION 'This coupon is only for a first order. Please remove it to continue.';
    END IF;

    INSERT INTO public.customers AS c (phone, name, email, address, city, state, postal_code)
    VALUES (v_phone, v_name, v_email, v_address, v_city, v_state, v_pin)
    ON CONFLICT (phone) DO UPDATE SET
        name = EXCLUDED.name, email = coalesce(EXCLUDED.email, c.email), address = EXCLUDED.address,
        city = EXCLUDED.city, state = coalesce(EXCLUDED.state, c.state), postal_code = EXCLUDED.postal_code
    RETURNING id INTO v_customer_id;

    INSERT INTO public.orders (
        request_id, customer_id, customer_name, customer_email, customer_phone, shipping_address,
        city, state, postal_code, notes, subtotal, discount_amount, shipping_fee, total_amount,
        coupon_code, stock_deducted
    ) VALUES (
        p_request_id, v_customer_id, v_name, v_email, v_phone, v_address,
        v_city, v_state, v_pin, v_notes, (v_price->>'subtotal')::numeric, (v_price->>'discount')::numeric,
        (v_price->>'shipping')::numeric, (v_price->>'total')::numeric, v_price->>'coupon', true
    ) RETURNING * INTO v_order;

    INSERT INTO public.order_items (order_id, product_id, product_name, quantity, unit_price, total_price)
    SELECT v_order.id, x.id, x.name, x.quantity, x.unit_price, x.total
    FROM jsonb_to_recordset(v_price->'items') AS x(id TEXT, name TEXT, quantity INTEGER, unit_price NUMERIC, total NUMERIC);

    UPDATE public.products AS p SET stock_quantity = p.stock_quantity - x.quantity
    FROM jsonb_to_recordset(v_price->'items') AS x(id TEXT, quantity INTEGER) WHERE p.id = x.id;

    UPDATE public.coupons SET used_count = used_count + 1 WHERE code = v_price->>'coupon';
    INSERT INTO public.order_events (order_id, event) VALUES (v_order.id, 'Order placed on the website');

    RETURN jsonb_build_object('order_number', v_order.order_number, 'total', v_order.total_amount);
END $$;

-- Order tracking for customers. Needs both the order number and the phone
-- number, and never returns the name or address.
CREATE OR REPLACE FUNCTION public.track_order(p_order_number TEXT, p_phone TEXT)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    SELECT jsonb_build_object(
        'order_number', o.order_number, 'status', o.order_status, 'payment_status', o.payment_status,
        'total', o.total_amount, 'courier', o.courier, 'tracking_number', o.tracking_number,
        'created_at', o.created_at,
        'items', coalesce((SELECT jsonb_agg(jsonb_build_object('name', i.product_name, 'quantity', i.quantity))
                           FROM public.order_items AS i WHERE i.order_id = o.id), '[]'::jsonb))
    FROM public.orders AS o
    WHERE o.order_number = upper(trim(p_order_number))
      AND public.normalize_phone(o.customer_phone) = public.normalize_phone(p_phone)
$$;

-- Changes an order's status. Cancelling returns the stock and the coupon use;
-- reopening a cancelled order takes them again.
CREATE OR REPLACE FUNCTION public.set_order_status(p_order_id UUID, p_status TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_order public.orders;
    v_short TEXT;
BEGIN
    IF p_status IS NULL OR p_status NOT IN ('processing', 'shipped', 'delivered', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid status';
    END IF;
    SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
    IF v_order.id IS NULL THEN RAISE EXCEPTION 'Order not found'; END IF;
    IF v_order.order_status = p_status THEN RETURN; END IF;

    PERFORM 1 FROM public.products
        WHERE id IN (SELECT product_id FROM public.order_items WHERE order_id = p_order_id) ORDER BY id FOR UPDATE;

    IF p_status = 'cancelled' AND v_order.stock_deducted THEN
        UPDATE public.products AS p SET stock_quantity = coalesce(p.stock_quantity, 0) + i.quantity
        FROM (SELECT product_id, sum(quantity)::int AS quantity FROM public.order_items
              WHERE order_id = p_order_id GROUP BY product_id) AS i
        WHERE p.id = i.product_id;
        UPDATE public.coupons SET used_count = greatest(used_count - 1, 0) WHERE code = v_order.coupon_code;
        UPDATE public.orders SET stock_deducted = false WHERE id = p_order_id;
    ELSIF v_order.order_status = 'cancelled' THEN
        SELECT string_agg(p.name, ', ') INTO v_short
        FROM (SELECT product_id, sum(quantity) AS quantity FROM public.order_items
              WHERE order_id = p_order_id GROUP BY product_id) AS i
        JOIN public.products AS p ON p.id = i.product_id
        WHERE coalesce(p.stock_quantity, 0) < i.quantity;
        IF v_short IS NOT NULL THEN RAISE EXCEPTION 'Not enough stock to reopen this order: %', v_short; END IF;
        UPDATE public.products AS p SET stock_quantity = p.stock_quantity - i.quantity
        FROM (SELECT product_id, sum(quantity)::int AS quantity FROM public.order_items
              WHERE order_id = p_order_id GROUP BY product_id) AS i
        WHERE p.id = i.product_id;
        UPDATE public.coupons SET used_count = used_count + 1 WHERE code = v_order.coupon_code;
        UPDATE public.orders SET stock_deducted = true WHERE id = p_order_id;
    END IF;

    UPDATE public.orders SET order_status = p_status WHERE id = p_order_id;
    INSERT INTO public.order_events (order_id, event)
    VALUES (p_order_id, 'Status changed from ' || coalesce(v_order.order_status, 'none') || ' to ' || p_status);
END $$;

-- Every dashboard number in one call. Days are counted in Indian time.
CREATE OR REPLACE FUNCTION public.dashboard_stats()
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
    WITH today AS (SELECT (now() AT TIME ZONE 'Asia/Kolkata')::date AS d),
    live AS (
        SELECT *, (created_at AT TIME ZONE 'Asia/Kolkata')::date AS day
        FROM public.orders WHERE order_status <> 'cancelled'
    )
    SELECT jsonb_build_object(
        'orders_today', (SELECT count(*) FROM live, today WHERE day = d),
        'sales_today', (SELECT coalesce(sum(total_amount), 0) FROM live, today WHERE day = d),
        'orders_30d', (SELECT count(*) FROM live, today WHERE day > d - 30),
        'sales_30d', (SELECT coalesce(sum(total_amount), 0) FROM live, today WHERE day > d - 30),
        'cash_to_collect', (SELECT coalesce(sum(total_amount), 0) FROM live WHERE payment_status IS DISTINCT FROM 'paid'),
        'cash_collected', (SELECT coalesce(sum(total_amount), 0) FROM live WHERE payment_status = 'paid'),
        'by_status', (SELECT coalesce(jsonb_object_agg(order_status, n), '{}'::jsonb)
                      FROM (SELECT order_status, count(*) AS n FROM public.orders GROUP BY 1) AS s),
        'daily', (SELECT jsonb_agg(jsonb_build_object('day', g.day, 'sales', coalesce(s.sales, 0), 'orders', coalesce(s.n, 0)) ORDER BY g.day)
                  FROM (SELECT d - n AS day FROM today, generate_series(0, 29) AS n) AS g
                  LEFT JOIN (SELECT day, sum(total_amount) AS sales, count(*) AS n FROM live GROUP BY day) AS s ON s.day = g.day),
        'top_products', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM (
            SELECT i.product_name AS name, sum(i.quantity) AS quantity, sum(i.total_price) AS sales
            FROM public.order_items AS i JOIN live AS l ON l.id = i.order_id, today
            WHERE l.day > d - 30 GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 5) AS t),
        'low_stock', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM (
            SELECT id, name, coalesce(stock_quantity, 0) AS stock FROM public.products
            WHERE is_active AND coalesce(stock_quantity, 0) < 20 ORDER BY 3, 2 LIMIT 8) AS t),
        'follow_ups', (SELECT coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) FROM (
            SELECT id, name, phone, follow_up_on FROM public.customers, today
            WHERE follow_up_on <= d ORDER BY follow_up_on, name LIMIT 8) AS t),
        'customers', (SELECT count(*) FROM public.customers),
        'unread_messages', (SELECT count(*) FROM public.contact_messages WHERE status = 'unread'),
        'subscribers', (SELECT count(*) FROM public.newsletter_subscribers))
$$;

-- Supabase lets everyone call new functions, so close them all and then open
-- only the three the website needs.
REVOKE ALL ON FUNCTION public.price_order(JSONB, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.quote_order(JSONB, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.place_order(UUID, JSONB, JSONB, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.track_order(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_order_status(UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.dashboard_stats() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quote_order(JSONB, TEXT) TO anon, service_role;
GRANT EXECUTE ON FUNCTION public.place_order(UUID, JSONB, JSONB, TEXT) TO anon, service_role;
GRANT EXECUTE ON FUNCTION public.track_order(TEXT, TEXT) TO anon, service_role;
GRANT EXECUTE ON FUNCTION public.set_order_status(UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.dashboard_stats() TO service_role;

-- Table access, spelled out because newer Supabase projects do not give it
-- automatically. The admin panel can use everything. The public website can read
-- the shop's content and send in a message or an email address, nothing more.
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
REVOKE ALL ON public.products, public.products_view, public.journal_posts, public.store_settings,
    public.contact_messages, public.newsletter_subscribers, public.orders, public.order_items,
    public.order_events, public.customers, public.customer_notes, public.customer_summary, public.coupons
    FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.products, public.products_view, public.journal_posts, public.store_settings TO anon, authenticated;
GRANT INSERT ON public.contact_messages, public.newsletter_subscribers TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin sign-in: at most 10 wrong passwords in 10 minutes from one visitor.
-- Kept here because the panel may run as several copies that share no memory.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
    visitor TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_login_attempts_visitor ON public.admin_login_attempts (visitor, at);
ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;

-- Counts the attempt before the password is checked, so many at once cannot slip through.
CREATE OR REPLACE FUNCTION public.allow_admin_login(p_visitor TEXT) RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('admin_login:' || p_visitor));
    DELETE FROM public.admin_login_attempts WHERE at < pg_catalog.now() - INTERVAL '10 minutes';
    IF (SELECT pg_catalog.count(*) FROM public.admin_login_attempts WHERE visitor = p_visitor) >= 10 THEN
        RETURN FALSE;
    END IF;
    INSERT INTO public.admin_login_attempts (visitor) VALUES (p_visitor);
    RETURN TRUE;
END;
$$;

REVOKE ALL ON public.admin_login_attempts FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.allow_admin_login(TEXT) FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.admin_login_attempts TO service_role;
GRANT EXECUTE ON FUNCTION public.allow_admin_login(TEXT) TO service_role;

-- Public storage for product and article photos uploaded in the admin panel.
DO $$
BEGIN
    IF to_regclass('storage.buckets') IS NOT NULL THEN
        INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
        VALUES ('store-images', 'store-images', true, 4194304, ARRAY['image/jpeg', 'image/png', 'image/webp'])
        ON CONFLICT (id) DO NOTHING;
    END IF;
END $$;

NOTIFY pgrst, 'reload schema';
