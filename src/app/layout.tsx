import React from 'react';
import type { Metadata } from 'next';
import Script from 'next/script';
import { ThemeProvider } from '../components/layout/ThemeProvider';
import ClientLayout from '../components/layout/ClientLayout';
import '../styles/globals.css';

export const metadata: Metadata = {
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' }
    ],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }]
  },
  title: 'InfinityKit | Free Online Tools & Web Utilities Hub',
  description: 'Access over 150+ secure, client-side digital tools for document conversion, visual editing, and advanced AI utilities. Engineered for ultimate client privacy and absolute zero server tracking.',
  metadataBase: new URL('https://infinitykit.online'),
  openGraph: {
    title: 'InfinityKit | Premium Free Online Tools Suite',
    description: 'Access over 150+ secure, client-side digital tools for document conversion, visual editing, and advanced AI utilities. Engineered for ultimate client privacy and absolute zero server tracking.',
    url: 'https://infinitykit.online',
    siteName: 'InfinityKit',
    images: [
      {
        url: 'https://infinitykit.online/icon-512.png',
        width: 512,
        height: 512,
        alt: 'InfinityKit Premium Tools Suite'
      }
    ],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InfinityKit | Premium Free Online Tools Suite',
    description: 'Access over 150+ secure, client-side digital tools for document conversion, visual editing, and advanced AI utilities. Engineered for ultimate client privacy and absolute zero server tracking.',
    images: ['https://infinitykit.online/icon-512.png']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Global Organization Schema
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'InfinityKit',
    'url': 'https://infinitykit.online',
    'logo': {
      '@type': 'ImageObject',
      'url': 'https://infinitykit.online/icon-512.png',
      'width': 512,
      'height': 512
    },
    'sameAs': ['https://github.com/ananduep93/Infinity_Kit'],
    'contactPoint': {
      '@type': 'ContactPoint',
      'email': 'infinitykit24@gmail.com',
      'contactType': 'customer support'
    }
  };

  // Google Search Action Schema
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'InfinityKit',
    'url': 'https://infinitykit.online',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://infinitykit.online/tools?search={search_term_string}',
      'query-input': 'required name=search_term_string'
    }
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||localStorage.getItem('infinityKit_theme');if(!t){var s=localStorage.getItem('infinityKitSettings');if(s)t=JSON.parse(s).theme;}if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`
          }}
        />
        <link rel="shortcut icon" href="/icon-192.png" type="image/png" />
        {/* DNS prefetch for Firebase (used in whatsnew/auth) */}
        <link rel="dns-prefetch" href="https://firestore.googleapis.com" />
        <link rel="dns-prefetch" href="https://identitytoolkit.googleapis.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>
        <ThemeProvider>
          <ClientLayout>{children}</ClientLayout>
        </ThemeProvider>
        <Script
          id="google-adsense"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8795968572402515"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "xemknffgth");
          `}
        </Script>
      </body>
    </html>
  );
}
