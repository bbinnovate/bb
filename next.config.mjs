/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  // blog covers live in Firebase Storage once Firestore is connected
  images: { remotePatterns: [{ protocol: 'https', hostname: 'firebasestorage.googleapis.com' }, { protocol: 'https', hostname: 'storage.googleapis.com' }], formats: ['image/avif', 'image/webp'], deviceSizes: [420, 760, 1080, 1440, 1920], imageSizes: [160, 280] },
  // Old addresses your current site still redirects.
  async redirects() {
    return Object.entries({ about: 'aboutus', career: 'join-our-team', contact: 'contactus', 'our-clients': 'clients', 'our-team': 'teams', 'website-design': 'services/website-development', 'seo-services': 'services/seo-services', 'design-branding': 'services/design-branding', 'social-media': 'services/social-media-marketing', 'performance-marketing': 'services/performance-marketing', 'generative-engine-optimization-service-geo': 'services/geo-services' })
      .map(([a, b]) => ({ source: `/${a}`, destination: `/${b}`, permanent: true }));
  },
  async headers() {
    return [{ source: '/lp/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] }];
  }
};
