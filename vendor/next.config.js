/** @type {import('next').NextConfig} */
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

const nextConfig = {
  basePath: '/vendor',
  reactStrictMode: false,
  async redirects() {
    return [
      {
        source: '/',
        destination: '/vendor',
        basePath: false,
        permanent: false
      }
    ];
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
      }
    ];
  }
};

module.exports = nextConfig;
