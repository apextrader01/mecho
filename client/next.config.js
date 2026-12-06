/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const VENDOR_URL = process.env.VENDOR_URL || 'http://localhost:3001';
const ADMIN_URL = process.env.ADMIN_URL || 'http://localhost:3002';

const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ['lucide-react']
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/api/:path*`
      },
      {
        source: '/socket.io/:path*',
        destination: `${BACKEND_URL}/socket.io/:path*`
      },
      {
        source: '/uploads/:path*',
        destination: `${BACKEND_URL}/uploads/:path*`
      },
      {
        source: '/vendor',
        destination: `${VENDOR_URL}/vendor`
      },
      {
        source: '/vendor/:path*',
        destination: `${VENDOR_URL}/vendor/:path*`
      },
      {
        source: '/admin',
        destination: `${ADMIN_URL}/admin`
      },
      {
        source: '/admin/:path*',
        destination: `${ADMIN_URL}/admin/:path*`
      }
    ];
  }
};

module.exports = nextConfig;
