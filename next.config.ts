import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: no `output: "export"` here on purpose. Static export can only
  // render the lot codes listed in generateStaticParams(), so any unknown
  // scan (e.g. /explorer/TORO-xyz) would throw "missing param" instead of
  // reaching the unverified-product warning. Without it, known lots are
  // still pre-rendered and unknown codes render on demand.
  // NOTE: `distDir` stays at the Next.js default (".next"). A custom dir
  // breaks Vercel deploys (it looks for `.next/routes-manifest.json`).
  images: {
    unoptimized: true,
  },
  experimental: {
    // Reuse recent page payloads on link navigation and retain recent page state.
    // Live Explorer data refreshes through its own API instead of a route refresh.
    staleTimes: { dynamic: 300 },
    routerBFCache: true,
  },
  // The Toro field app sandbox and its admin site are separate Vercel projects served under this domain.
  // /sandbox/monitor must come before /sandbox.
  async rewrites() {
    return [
      { source: "/sandbox/monitor", destination: "https://toro-sandbox-admin.vercel.app/sandbox/monitor" },
      { source: "/sandbox/monitor/:path*", destination: "https://toro-sandbox-admin.vercel.app/sandbox/monitor/:path*" },
      { source: "/sandbox", destination: "https://toro-sandbox.vercel.app/sandbox" },
      { source: "/sandbox/:path*", destination: "https://toro-sandbox.vercel.app/sandbox/:path*" },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
