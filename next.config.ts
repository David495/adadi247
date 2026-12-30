import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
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
