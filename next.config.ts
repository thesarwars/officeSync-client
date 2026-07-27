import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
  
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
        // port: "",
        pathname: "/**", 
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
    ],
  },
  
  reactCompiler: true,

  compiler: { removeConsole: { exclude: ["error"] } },
};

export default nextConfig;