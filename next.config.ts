import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
};

export default nextConfig;
