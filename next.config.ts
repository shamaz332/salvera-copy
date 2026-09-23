import type { NextConfig } from "next";

// The Hostinger deploy workflow builds a static export (marketing/catalog pages
// only — the plan has no Node.js hosting, so the API routes/checkout can't ship
// there; see .github/workflows/deploy-hostinger.yml) by setting this env var.
// Unset (the default, used by `npm run dev` and the Vercel deployment) keeps the
// normal server build, where the API routes and next/image optimization work.
const staticExport = process.env.HOSTINGER_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport
    ? {
        output: "export" as const,
        // Apache serves a requested directory's index.html automatically, but has
        // nothing to match a route with no file extension (e.g. `/about`) unless it
        // resolves to an actual `about/index.html` — this makes Next export routes
        // that way instead of flat `about.html` files.
        trailingSlash: true,
      }
    : {}),
  turbopack: {
    root: __dirname,
  },
  experimental: {
    serverActions: {
      // Default is 1MB, too small for a product photo uploaded from the admin
      // dashboard (see src/app/actions/admin.ts createProductAction).
      bodySizeLimit: "8mb",
    },
  },
  images: {
    qualities: [75, 85],
    // Restricts what next/image will optimize. `search: ""` forbids query strings,
    // so product photos carry their cache-busting version as a path segment
    // instead (see productImageUrl in src/lib/products.ts).
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/api/product-image/**", search: "" },
    ],
    remotePatterns: [{ protocol: "https", hostname: "images.ctfassets.net" }],
    unoptimized: staticExport,
  },
};

export default nextConfig;
