import React from 'react';
import { Metadata } from 'next';
import BlogListClient from './BlogListClient';

export const metadata: Metadata = {
  title: 'Blog & Web Tech Guides | InfinityKit',
  description: 'Explore articles on client-side privacy, productivity guides, document processing techniques, and web application architecture.',
  alternates: {
    canonical: 'https://infinitykit.online/blog'
  },
  openGraph: {
    title: 'Blog & Web Tech Guides | InfinityKit',
    description: 'Explore articles on client-side privacy, productivity guides, document processing techniques, and web application architecture.',
    url: 'https://infinitykit.online/blog',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function BlogPage() {
  return <BlogListClient />;
}
