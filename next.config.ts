import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "jlrengogaquvztdryzkh.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    qualities: [60, 70, 75],
  },
};

export default nextConfig;
