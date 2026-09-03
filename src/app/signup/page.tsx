import React from 'react';
import { Metadata } from 'next';
import SignupClient from './SignupClient';

export const metadata: Metadata = {
  title: 'Create Account | InfinityKit',
  description: 'Create a free InfinityKit account.',
  robots: {
    index: false,
    follow: false
  }
};

export default function SignupPage() {
  return <SignupClient />;
}
