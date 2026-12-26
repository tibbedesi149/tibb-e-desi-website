import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    // Photos uploaded in the admin panel are served from Supabase storage.
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/store-images/**", supabaseUrl)]
      : [],
  },
};

export default nextConfig;
