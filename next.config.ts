import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Pages merged into fewer, longer ones; old links land on the right part.
  async redirects() {
    return [
      { source: "/swing", destination: "/2027#swing", permanent: true },
      { source: "/news", destination: "/2027#coverage", permanent: true },
      { source: "/people", destination: "/voters#who", permanent: true },
      { source: "/lok-sabha", destination: "/voters#lok-sabha", permanent: true },
      { source: "/mlas", destination: "/party#mlas", permanent: true },
      { source: "/how-up-votes", destination: "/learn#how", permanent: true },
      { source: "/quiz", destination: "/learn#quiz", permanent: true },
    ];
  },
  partialPrefetching: true,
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
