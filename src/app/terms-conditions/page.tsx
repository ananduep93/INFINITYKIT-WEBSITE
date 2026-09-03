import React from 'react';
import { Metadata } from 'next';
import TermsClient from './TermsClient';

export const metadata: Metadata = {
  title: 'Terms & Conditions | InfinityKit Terms of Service',
  description: 'Review the Terms & Conditions governing the use of InfinityKit online web applications, client-side software utilities, and digital tools.',
  alternates: {
    canonical: 'https://infinitykit.online/terms-conditions'
  },
  openGraph: {
    title: 'Terms & Conditions | InfinityKit Terms of Service',
    description: 'Review the Terms & Conditions governing the use of InfinityKit online web applications, client-side software utilities, and digital tools.',
    url: 'https://infinitykit.online/terms-conditions',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function TermsConditionsPage() {
  return <TermsClient />;
}
