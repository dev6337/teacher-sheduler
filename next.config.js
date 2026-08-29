/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  allowedDevOrigins:[
    'local-origin.dev', '*.local-origin.dev','192.168.1.2'
  ]
};

module.exports = nextConfig;
