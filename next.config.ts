import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
  // cacheComponents: true,
  // logging: {
  //   fetches: {
  //     fullUrl: true,
  //   },
  // },
  allowedDevOrigins: ["*"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.stage.officesyncpro.com",
      },
      {
        protocol: "https",
        hostname: "api.officesync.staging.saleque.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
      },
    ],
  },
  reactCompiler: true,
};

export default nextConfig;
