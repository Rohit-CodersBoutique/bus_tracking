/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      // Proxy telemetry and backend API calls
      {
        source: '/telemetry/:path*',
        destination: `${process.env.NEXT_PUBLIC_TELEMETRY_API || 'http://localhost:3001'}/:path*`,
      },
      {
        source: '/api/backend/:path*',
        destination: `${process.env.NEXT_PUBLIC_BACKEND_API || 'http://localhost:3001/api'}/:path*`,
      },
      // Proxy AI services
      {
        source: '/ai/:path*',
        destination: `${process.env.NEXT_PUBLIC_AI_API_URL || 'http://localhost:5000'}/:path*`,
      },
      {
        source: '/camera/:path*',
        destination: `${process.env.NEXT_PUBLIC_CAMERA_API_URL || 'http://localhost:5001'}/:path*`,
      },
    ];
  },
};

export default nextConfig;
