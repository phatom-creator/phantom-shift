import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sideshift.ai",
        pathname: "/api/v2/coins/icon/**",
      },
    ],
  },
};

export default nextConfig;
