import React from 'react';
import { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
  title: 'About InfinityKit | Fast, Private & Client-Side Tools Mission',
  description: 'Learn about InfinityKit\'s mission to provide 100% browser-based, client-side digital utilities with absolute zero server tracking and maximum user privacy.',
  alternates: {
    canonical: 'https://infinitykit.online/about'
  },
  openGraph: {
    title: 'About InfinityKit | Fast, Private & Client-Side Tools Mission',
    description: 'Learn about InfinityKit\'s mission to provide 100% browser-based, client-side digital utilities with absolute zero server tracking and maximum user privacy.',
    url: 'https://infinitykit.online/about',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function AboutPage() {
  return <AboutClient />;
}
