import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Account | InfinityKit',
  robots: {
    index: false,
    follow: true
  }
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
