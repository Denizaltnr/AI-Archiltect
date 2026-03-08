import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "https://*.replit.dev",
    "https://*.janeway.replit.dev",
    "https://*.repl.co",
  ],
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://0.0.0.0:8000/:path*",
      },
    ];
  },
};

export default nextConfig;
