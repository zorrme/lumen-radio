import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a minimal standalone server (.next/standalone/server.js) for the
  // production Docker image.
  output: "standalone",
  experimental: {
    // Inline the stylesheet into the HTML <head> instead of loading it as a
    // separate render-blocking <link>. Removes the blocking CSS request from
    // the critical path (faster FCP/LCP). Worthwhile here because the bundle
    // is small (~10 KiB); revisit if the CSS grows much larger.
    inlineCss: true,
  },
  images: {
    // PLACEHOLDER photography via picsum (deterministic per seed). Swap for the
    // real station art / reviewer photos before launch, then update this host.
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "i.pravatar.cc" },
    ],
  },
};

export default nextConfig;
