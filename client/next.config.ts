import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mock-data prototype: keep rendering simple and predictable.
  // Re-enable cacheComponents once real data fetching lands.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
