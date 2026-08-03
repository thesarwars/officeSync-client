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
      // Local dev: backend serves avatars from http://localhost:4000/auth/avatar/:userId.
      // Omitting `port` matches any port, so this covers the client (:3000) too.
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/**",
      },
    ],
  },
  
  reactCompiler: true,

  compiler: { removeConsole: { exclude: ["error"] } },
};

export default nextConfig;