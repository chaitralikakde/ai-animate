import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ['@ai-animate/core'],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
