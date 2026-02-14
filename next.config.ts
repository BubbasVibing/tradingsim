import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack config (Next.js 16 default bundler)
  turbopack: {},
  webpack: (config, { isServer }) => {
    // Enable Web Worker support
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        crypto: false,
      };
    }

    return config;
  },
  // Allow Vercel Blob URLs
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
  // Ensure API routes can handle larger payloads for OHLCV uploads
  serverExternalPackages: ["parquetjs-lite"],
};

export default nextConfig;
