import React from 'react';
import { Metadata } from 'next';
import CookieClient from './CookieClient';

export const metadata: Metadata = {
  title: 'Cookie Policy | InfinityKit Data Storage & Analytics Notice',
  description: 'Understand how InfinityKit utilizes essential local storage, cookies, and privacy-respecting browser preferences.',
  alternates: {
    canonical: 'https://infinitykit.online/cookie-policy'
  },
  openGraph: {
    title: 'Cookie Policy | InfinityKit Data Storage & Analytics Notice',
    description: 'Understand how InfinityKit utilizes essential local storage, cookies, and privacy-respecting browser preferences.',
    url: 'https://infinitykit.online/cookie-policy',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function CookiePolicyPage() {
  return <CookieClient />;
}
