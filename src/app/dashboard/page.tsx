import React, { Suspense } from 'react';
import { Metadata } from 'next';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
  title: 'User Dashboard | InfinityKit',
  description: 'Manage your InfinityKit user settings and synced tools.',
  robots: {
    index: false,
    follow: false
  }
};

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardClient />
    </Suspense>
  );
}
