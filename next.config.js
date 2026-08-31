/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
    
  },
  allowedDevOrigins: ['local-origin.dev', '*.local-origin.dev','192.168.0.13'],
};

module.exports = nextConfig;
