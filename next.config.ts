import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The Board page became Our Leadership in December 2026. Keep old links,
      // bookmarks and search results working.
      { source: "/our-board", destination: "/our-leadership", permanent: true },
    ];
  },
};

export default nextConfig;
