import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The site covered only Uttar Pradesh at first, so addresses without a state mean UP. Some
  // pages were also merged into fewer, longer ones; old links land on the right part.
  async redirects() {
    return [
      ...["/story", "/2027", "/voters", "/learn", "/party", "/party/:code", "/seat/:slug"].map((source) => ({
        source,
        destination: `/up${source}`,
        permanent: true,
      })),
      { source: "/swing", destination: "/up/2027#swing", permanent: true },
      { source: "/news", destination: "/up/2027#coverage", permanent: true },
      { source: "/people", destination: "/up/voters#who", permanent: true },
      { source: "/lok-sabha", destination: "/up/voters#lok-sabha", permanent: true },
      { source: "/mlas", destination: "/up/party#mlas", permanent: true },
      { source: "/how-up-votes", destination: "/up/learn#how", permanent: true },
      { source: "/quiz", destination: "/up/learn#quiz", permanent: true },
    ];
  },
  partialPrefetching: true,
  // Left out of the server functions, which Vercel stores with every deployment: the backdrop photos
  // are served as static files, and nothing here resizes images on the server.
  outputFileTracingExcludes: {
    "/*": ["./public/images/places/**/*", "./node_modules/sharp/**/*", "./node_modules/@img/**/*"],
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
