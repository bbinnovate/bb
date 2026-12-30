/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  // blog covers live in Firebase Storage
  images: {
    remotePatterns: [
      ...(process.env.FIREBASE_STORAGE_EMULATOR_HOST
        ? [{ protocol: "http", hostname: "127.0.0.1" }]
        : []),
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "storage.googleapis.com" },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 760, 1080, 1440, 1920],
    imageSizes: [160, 280],
  },
  // Old addresses your current site still redirects.
  async redirects() {
    return Object.entries({
      about: "aboutus",
      career: "join-our-team",
      contact: "contactus",
      "our-clients": "clients",
      "our-team": "teams",
      "website-design": "services/website-development",
      "seo-services": "services/seo-services",
      "design-branding": "services/design-branding",
      "social-media": "services/social-media-marketing",
      "performance-marketing": "services/performance-marketing",
      "generative-engine-optimization-service-geo": "services/geo-services",
    }).map(([a, b]) => ({
      source: `/${a}`,
      destination: `/${b}`,
      permanent: true,
    }));
  },
  async headers() {
    const noStore = [{ key: "Cache-Control", value: "private, no-store" }];
    return [
      ...["lp", "ads"].map((d) => ({
        source: `/${d}/:path*`,
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      })),
      // signed-in pages: a cached redirect to /login would stick after signing in
      ...["/admin", "/admin/:path*", "/login", "/api/cms/:path*"].map(
        (source) => ({ source, headers: noStore }),
      ),
      // the same security headers as before the redesign
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Frame-Options": "SAMEORIGIN",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Strict-Transport-Security":
            "max-age=63072000; includeSubDomains; preload",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
