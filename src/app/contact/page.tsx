import React from 'react';
import { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  title: 'Contact Us & Support | InfinityKit',
  description: 'Get in touch with the InfinityKit engineering team. Request new tools, report technical bugs, or send feedback regarding our online digital tools suite.',
  alternates: {
    canonical: 'https://infinitykit.online/contact'
  },
  openGraph: {
    title: 'Contact Us & Support | InfinityKit',
    description: 'Get in touch with the InfinityKit engineering team. Request new tools, report technical bugs, or send feedback regarding our online digital tools suite.',
    url: 'https://infinitykit.online/contact',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function ContactPage() {
  return <ContactClient />;
}
