import React from 'react';
import { Metadata } from 'next';
import WhatsNewClient from './WhatsNewClient';

export const metadata: Metadata = {
  title: 'What\'s New & Release Changelog | InfinityKit Updates',
  description: 'Stay updated with recent product updates, new client-side tools, performance improvements, and feature releases on InfinityKit.',
  alternates: {
    canonical: 'https://infinitykit.online/whatsnew'
  },
  openGraph: {
    title: 'What\'s New & Release Changelog | InfinityKit Updates',
    description: 'Stay updated with recent product updates, new client-side tools, performance improvements, and feature releases on InfinityKit.',
    url: 'https://infinitykit.online/whatsnew',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function WhatsNewPage() {
  return <WhatsNewClient />;
}
