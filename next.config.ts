import type { NextConfig } from "next";

/**
 * Static export for Vercel.
 *
 * Vercel serves the site from the domain root, previews included, so there is
 * no basePath. The custom domain is not configured here.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
