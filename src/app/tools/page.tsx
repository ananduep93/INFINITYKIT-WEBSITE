import React from 'react';
import { Metadata } from 'next';
import ToolsClient from './ToolsClient';

export const metadata: Metadata = {
  title: 'All Online Tools & Web Utilities Directory | InfinityKit',
  description: 'Browse the complete directory of 150+ online tools for PDF conversion, image editing, student tools, developers, survey creation, and data processing.',
  alternates: {
    canonical: 'https://infinitykit.online/tools'
  },
  openGraph: {
    title: 'All Online Tools & Web Utilities Directory | InfinityKit',
    description: 'Browse the complete directory of 150+ online tools for PDF conversion, image editing, student tools, developers, survey creation, and data processing.',
    url: 'https://infinitykit.online/tools',
    siteName: 'InfinityKit',
    type: 'website'
  }
};

export default function ToolsPage() {
  return <ToolsClient />;
}
