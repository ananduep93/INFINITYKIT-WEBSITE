'use client';

import React, { useEffect, useRef } from 'react';

interface AdUnitProps {
  slot?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  responsive?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

export default function AdUnit({
  slot,
  format = 'auto',
  responsive = true,
  style,
  className = ''
}: AdUnitProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Ensure element exists and has non-zero size before pushing
    const timer = setTimeout(() => {
      try {
        if (adRef.current && !pushedRef.current) {
          // Check if ad was already populated
          if (adRef.current.getAttribute('data-adsbygoogle-status')) {
            return;
          }
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          pushedRef.current = true;
        }
      } catch (err) {
        console.warn('AdSense push notice:', err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [slot]);

  return (
    <div
      className={`adsense-wrapper my-6 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 text-center overflow-hidden ${className}`}
      style={{ minHeight: '100px', ...style }}
    >
      <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary, #94a3b8)', marginBottom: '8px', fontWeight: 600 }}>
        Advertisement
      </div>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', minWidth: '250px', minHeight: '90px', ...style }}
        data-ad-client="ca-pub-8795968572402515"
        {...(slot ? { 'data-ad-slot': slot } : {})}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  );
}
