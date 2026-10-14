import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* CampaignX is an authenticated, time-dependent dashboard: every route is
     rendered per request (see `dynamic = "force-dynamic"` in the root layout)
     while client-side TanStack Query caching keeps navigation instant. */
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
