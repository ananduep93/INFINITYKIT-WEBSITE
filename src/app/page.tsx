import React from 'react';
import { Metadata } from 'next';
import HomeClient from './HomeClient';

export const metadata: Metadata = {
  title: 'InfinityKit | Free Online Tools & Web Utilities Hub',
  description: 'Access 150+ free, client-side digital tools for PDF editing, image processing, developer utilities, student calculators, and AI assistance. 100% private with zero server uploads.',
  alternates: {
    canonical: 'https://infinitykit.online'
  },
  openGraph: {
    title: 'InfinityKit | Free Online Tools & Web Utilities Hub',
    description: 'Access 150+ free, client-side digital tools for PDF editing, image processing, developer utilities, student calculators, and AI assistance.',
    url: 'https://infinitykit.online',
    siteName: 'InfinityKit',
    type: 'website',
    images: [
      {
        url: 'https://infinitykit.online/icon-512.png',
        width: 512,
        height: 512,
        alt: 'InfinityKit Workspace'
      }
    ]
  }
};

export default function HomePage() {
  return <HomeClient />;
}
