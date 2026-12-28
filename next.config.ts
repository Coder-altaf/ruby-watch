import type { NextConfig } from "next";
import path from "node:path";

// ==========================================
// RUBY WATCH - NEXT.JS CONFIGURATION
// ==========================================

const nextConfig: NextConfig = {

  cacheComponents: false,

  partialPrefetching: false,

  turbopack: {
    root: path.resolve(process.cwd()),

    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;