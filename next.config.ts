import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  async redirects() {
    return [{ source: '/', destination: '/vinos/ventas', permanent: false }];
  },
};

export default config;
