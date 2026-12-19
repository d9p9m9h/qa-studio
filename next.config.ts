import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Guide Markdown is imported as a plain string at build time, so the
      // preview never needs a runtime network request for its content.
      "*.md": { type: "text" },
    },
  },
};

export default nextConfig;
