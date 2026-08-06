import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { Compass, Home, Search, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Page Not Found | InfinityKit',
  description: 'The page or tool you are looking for does not exist or has been moved.',
  robots: {
    index: false,
    follow: true
  }
};

export default function NotFound() {
  return (
    <div style={{
      minHeight: '70vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '560px',
        width: '100%',
        padding: '2.5rem 2rem',
        borderRadius: '24px',
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        backdropFilter: 'blur(12px)'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'rgba(239, 68, 68, 0.1)',
          color: '#ef4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem auto'
        }}>
          <Compass size={32} />
        </div>

        <span style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '1px',
          color: '#ef4444',
          display: 'block',
          marginBottom: '0.5rem'
        }}>
          Error 404
        </span>

        <h1 style={{
          fontSize: '2rem',
          fontWeight: 800,
          marginBottom: '1rem',
          color: 'var(--text-primary)'
        }}>
          Page Not Found
        </h1>

        <p style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          marginBottom: '2rem'
        }}>
          The page or digital tool you are searching for doesn't exist, was renamed, or has been moved. Explore our suite of 80+ client-side utilities below.
        </p>

        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <Link
            href="/"
            className="tk-btn tk-btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/tools"
            className="tk-btn tk-btn-secondary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            Browse All Tools
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
