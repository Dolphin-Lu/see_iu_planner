import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Cho phép chạy thêm server dev riêng (cổng khác) với thư mục build riêng khi cần kiểm thử.
  distDir: process.env.NEXT_DIST_DIR || '.next',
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
