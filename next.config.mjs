/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
  },
  // three.js ships untranspiled ESM that older bundlers choke on; Next 15 is fine,
  // but transpiling keeps it safe across versions.
  transpilePackages: ["three"],
  eslint: {
    // Don't fail production builds on lint errors (useful for a fast first deploy).
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Lets the app run/deploy immediately. Tighten types over time, then set to false
    // to enforce strict type-checking in CI/production builds.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
