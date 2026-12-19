import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
