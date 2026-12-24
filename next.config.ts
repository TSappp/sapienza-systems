import type { NextConfig } from "next";
import path from "path";

// Addresses from the old consulting site, and where each one goes now.
// Temporary redirects, so a browser doesn't remember them if a page comes back.
const moved: Record<string, string[]> = {
  "/#hire": ["/contact", "/services", "/industries", "/shift-systems-audit"],
  "/#background": ["/about"],
  "/#projects": ["/houselist"],
  "/": ["/insights", "/insights/:slug", "/index.html"],
  "/#resume": ["/resume"],
  // The trainer's files use relative paths, so its page needs its full address.
  "/bartender-trainer/index.html": ["/bartender-trainer"],
};

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    return Object.entries(moved).flatMap(([destination, sources]) =>
      sources.map((source) => ({ source, destination, permanent: false })),
    );
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/index.html" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
