import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-hosted on Hostinger via a plain Node process (not Vercel), so the build
  // needs to produce a standalone server bundle with a pruned node_modules rather
  // than relying on the full workspace + a platform-managed `next start`.
  output: "standalone",
  turbopack: {
    root: __dirname,
  },
  images: {
    qualities: [75, 85],
    remotePatterns: [{ protocol: "https", hostname: "images.ctfassets.net" }],
  },
};

export default nextConfig;
