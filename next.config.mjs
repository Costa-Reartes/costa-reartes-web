/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Vercel maneja el output de forma nativa; "standalone" solo hace falta para
  // la imagen Docker (ver Dockerfile). Vercel define VERCEL=1 durante el build.
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
};

export default nextConfig;
