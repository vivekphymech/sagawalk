/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable compression to prevent SSE (Server-Sent Events) stream buffering.
  // Next.js gzip compression buffers the entire response before sending,
  // which breaks real-time streaming of intro text, processing steps, and completion events.
  compress: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.BACKEND_URL
          ? `${process.env.BACKEND_URL}/api/:path*`
          : 'http://localhost:5000/api/:path*',
      }
    ];
  },
  // Next 14+ proxy timeout (prevents 60s stream timeouts)
  experimental: {
    proxyTimeout: 180000,
  }
};

export default nextConfig;
