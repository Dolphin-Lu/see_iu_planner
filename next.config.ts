import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.36'],
  async redirects() {
    return [
      {
        source: '/see_iu_curriculum_planner.html',
        destination: '/',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
