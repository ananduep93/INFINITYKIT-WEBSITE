import React from 'react';
import { Metadata } from 'next';
import PrivacyClient from './PrivacyClient';

export const metadata: Metadata = {
  title: 'Privacy Policy & Zero Server Data Guarantee | InfinityKit',
  description: 'Read the official InfinityKit Privacy Policy. Learn how our client-side architecture ensures your files and data never leave your browser.',
  alternates: {
    canonical: 'https://infinitykit.online/privacy-policy'
  },
  openGraph: {
    title: 'Privacy Policy & Zero Server Data Guarantee | InfinityKit',
    description: 'Read the official InfinityKit Privacy Policy. Learn how our client-side architecture ensures your files and data never leave your browser.',
    url: 'https://infinitykit.online/privacy-policy',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function PrivacyPolicyPage() {
  return <PrivacyClient />;
}
