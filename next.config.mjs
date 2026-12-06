/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "backend.pfst.hr",
      },
    ],
  },

  // Hero video files never change in place — a new cut gets a new file
  // name — so browsers may keep them for a year instead of re-checking on
  // every visit (public/ files default to max-age=0).
  async headers() {
    return [
      {
        source: "/video/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },

  // The old site had category and goal archives under /novosti/. Taxonomies
  // are now query filters on the one news archive (CLAUDE.md § News).
  async redirects() {
    return [
      {
        source: "/novosti/kategorije/:slug",
        destination: "/novosti?kategorija=:slug",
        permanent: true,
      },
      {
        source: "/novosti/ciljevi/:slug",
        destination: "/novosti?cilj=:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
