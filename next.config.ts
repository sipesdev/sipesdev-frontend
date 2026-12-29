import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
