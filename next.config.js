/** @type {import('next').NextConfig} */
const nextConfig = {
  // ─── Core Performance Flags (Trigger Vercel Build) ───────────────────────
  reactStrictMode: true,
  compress: true,                  // Enable gzip/brotli compression at the edge
  poweredByHeader: false,          // Remove X-Powered-By header (minor security + header savings)
  
  // ─── SWC Minification & Bundling ─────────────────────────────────────────
  
  // ─── Optimized Image Delivery ─────────────────────────────────────────────
  images: {
    formats: ['image/avif', 'image/webp'], // AVIF first (50% smaller), fallback WebP
    minimumCacheTTL: 86400,                // 24h CDN cache for transformed images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // ─── Package Import Optimization (Tree-shaking) ──────────────────────────
  // Instead of bundling entire lucide-react & framer-motion, only used icons/modules ship
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
    ],
  },
  // ─── Legacy SEO Redirects (301 Permanent Redirects for Google Index) ─────
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/about.html',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/contact.html',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/privacy-policy.html',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/terms-conditions.html',
        destination: '/terms-conditions',
        permanent: true,
      },
      {
        source: '/cookie-policy.html',
        destination: '/cookie-policy',
        permanent: true,
      },
      {
        source: '/disclaimer.html',
        destination: '/disclaimer',
        permanent: true,
      },
      {
        source: '/whatsnew.html',
        destination: '/whatsnew',
        permanent: true,
      },
      {
        source: '/login.html',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/signup.html',
        destination: '/signup',
        permanent: true,
      },
      {
        source: '/admin.html',
        destination: '/admin',
        permanent: true,
      },
      {
        source: '/blog.html',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/ai-tools/:toolId.html',
        destination: '/ai-tools/:toolId',
        permanent: true,
      },
      {
        source: '/ai-tools/index.html',
        destination: '/ai-tools',
        permanent: true,
      },
      // Single-step 301 redirects for legacy category paths (prevents 2-step redirect loops)
      {
        source: '/utility/:path*',
        destination: '/utility-tools/:path*',
        permanent: true,
      },
      {
        source: '/pdf/:path*',
        destination: '/pdf-tools/:path*',
        permanent: true,
      },
      {
        source: '/image/:path*',
        destination: '/image-tools/:path*',
        permanent: true,
      },
      {
        source: '/ai/:path*',
        destination: '/ai-tools/:path*',
        permanent: true,
      },
      {
        source: '/student/:path*',
        destination: '/student-tools/:path*',
        permanent: true,
      },
      {
        source: '/audio/:path*',
        destination: '/audio-tools/:path*',
        permanent: true,
      },
      {
        source: '/survey/:path*',
        destination: '/survey-builder/:path*',
        permanent: true,
      },
      {
        source: '/expense/:path*',
        destination: '/expense-tracker/:path*',
        permanent: true,
      },
      {
        source: '/:category/:toolId.html',
        destination: '/:category/:toolId',
        permanent: true,
      },
      {
        source: '/:toolId.html',
        destination: '/tools',
        permanent: true,
      },
    ];
  },

  // ─── HTTP Headers (CDN Caching + Security) ────────────────────────────────
  async headers() {
    return [
      // ── Public images & icons ─────────────────────────────────────────────
      {
        source: '/:path*.png',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/:path*.svg',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/:path*.ico',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800' },
        ],
      },
      // ── HTML pages: short cache with stale-while-revalidate ───────────────
      {
        source: '/:path((?!_next).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=600',
          },
          // Security headers
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
           { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
           { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.gstatic.com https://apis.google.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://js.puter.com https://www.clarity.ms https://*.clarity.ms https://c.bing.com https://pagead2.googlesyndication.com https://adservice.google.com https://www.googletagservices.com https://tpc.googlesyndication.com https://*.googlesyndication.com https://*.googleadservices.com https://*.doubleclick.net; worker-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://*.supabase.co https://*.firebasestorage.app https://*.firebaseapp.com https://lh3.googleusercontent.com https://api.qrserver.com https://images.unsplash.com https://text.pollinations.ai https://pollinations.ai https://image.pollinations.ai https://*.puter.com https://c.clarity.ms https://c.bing.com https://pagead2.googlesyndication.com https://adservice.google.com https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' blob: https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://*.supabase.co https://*.firebaseio.com https://*.googleapis.com https://*.firestore.googleapis.com https://*.firebasestorage.app https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.openai.com https://api.pwnedpasswords.com https://text.pollinations.ai https://pollinations.ai https://image.pollinations.ai https://openrouter.ai https://api.imgbb.com https://api.remove.bg https://*.puter.com wss://*.puter.com https://www.clarity.ms https://*.clarity.ms https://c.bing.com https://*.bing.com https://pagead2.googlesyndication.com https://adservice.google.com https://*.googlesyndication.com https://*.doubleclick.net https://*.googleadservices.com; frame-src 'self' https://*.firebaseapp.com https://*.firebase.com https://*.puter.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://*.googlesyndication.com https://*.doubleclick.net; media-src 'self' blob: data: https://*.firebasestorage.app; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests;" }
        ],
      },
    ];
  },
};

module.exports = nextConfig;
