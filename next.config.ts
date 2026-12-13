import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The PDF summaries render on the server with these fonts.
  serverExternalPackages: ["@react-pdf/renderer"],
  outputFileTracingIncludes: {
    "/dashboard/summary": ["./src/assets/fonts/**"],
    "/dashboard/events/[id]/summary": ["./src/assets/fonts/**"],
  },
  images: {
    // Host photos uploaded to Supabase Storage (public bucket "event-media").
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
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
