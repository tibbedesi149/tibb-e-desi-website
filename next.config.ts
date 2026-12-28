import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Online payment is on only when all four secrets are set. With Razorpay's test
// keys it stays hidden from customers: open /checkout?pay=test to try it.
const { RAZORPAY_KEY_ID = "", RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, SUPABASE_SERVICE_ROLE_KEY } = process.env;
const ready = RAZORPAY_KEY_SECRET && RAZORPAY_WEBHOOK_SECRET && SUPABASE_SERVICE_ROLE_KEY;
const payMode = !ready ? "" : RAZORPAY_KEY_ID.startsWith("rzp_live_") ? "live" : RAZORPAY_KEY_ID.startsWith("rzp_test_") ? "test" : "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_PAY_MODE: payMode },
  images: {
    // Photos uploaded in the admin panel are served from Supabase storage.
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/store-images/**", supabaseUrl)]
      : [],
  },
};

export default nextConfig;
