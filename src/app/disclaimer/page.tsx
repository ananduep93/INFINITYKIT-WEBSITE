import React from 'react';
import { Metadata } from 'next';
import DisclaimerClient from './DisclaimerClient';

export const metadata: Metadata = {
  title: 'Legal Disclaimer | InfinityKit Utility Limitations',
  description: 'Read the official legal disclaimer regarding InfinityKit client-side software calculations, tool estimations, and general utility usage.',
  alternates: {
    canonical: 'https://infinitykit.online/disclaimer'
  },
  openGraph: {
    title: 'Legal Disclaimer | InfinityKit Utility Limitations',
    description: 'Read the official legal disclaimer regarding InfinityKit client-side software calculations, tool estimations, and general utility usage.',
    url: 'https://infinitykit.online/disclaimer',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function DisclaimerPage() {
  return <DisclaimerClient />;
}
