/** @type {import('next').NextConfig} */
const nextConfig = {
     experimental: {
    serverActions: true,
  },
  images: {
    domains: ['upload.wikimedia.org'],
  },
  // Required for OpenAI on Vercel
  webpack: (config) => {
    config.resolve.fallback = { 
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false
    }
    return config
  }
import 'dotenv/config';

const nextConfig = {
  env: {
    COSMOS_DB_ENDPOINT: process.env.COSMOS_DB_ENDPOINT,
    COSMOS_DB_KEY: process.env.COSMOS_DB_KEY,
    COSMOS_DB_DATABASE: process.env.COSMOS_DB_DATABASE,
    COSMOS_DB_CONTAINER: process.env.COSMOS_DB_CONTAINER,
  },
};

export default nextConfig;
