import React from 'react';
import { Metadata } from 'next';
import LoginClient from './LoginClient';

export const metadata: Metadata = {
  title: 'Sign In | InfinityKit',
  description: 'Log in to your InfinityKit account.',
  robots: {
    index: false,
    follow: false
  }
};

export default function LoginPage() {
  return <LoginClient />;
}
