import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 *
 * Preview (project page): NEXT_PUBLIC_BASE_PATH=/grapheway-website
 * Production (custom domain): NEXT_PUBLIC_BASE_PATH=""
 * Local dev with no env: served from the root.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
