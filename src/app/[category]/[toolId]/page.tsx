import React from 'react';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getToolById, tools, categories, mapCategoryToPath } from '../../../config/tools';
import ToolClient from './ToolClient';

interface ToolPageProps {
  params: Promise<{
    category: string;
    toolId: string;
  }>;
}

const BRAND = 'InfinityKit';

/** Keep <title> within ~60 chars so Google doesn't truncate it. */
function fitTitle(raw: string): string {
  let t = raw.replace(/\s*\|\s*InfinityKit\s*$/i, '').trim();
  // Drop filler suffixes like " — Online Web Utility" before cutting anything meaningful.
  t = t.replace(/\s+[—–-]\s+(Online (Web Utility|Math Calculator)|Accurate Online Math Calculator)$/i, '');
  const suffix = ` | ${BRAND}`;
  if (t.length + suffix.length <= 60) return t + suffix;
  // Prefer the part before the first " — " / " - " separator.
  const head = t.split(/\s+[—–]\s+/)[0].trim();
  if (head.length + suffix.length <= 60) return head + suffix;
  if (head.length <= 60) return head;
  return head.slice(0, 57).replace(/\s+\S*$/, '') + '...';
}

/** Keep meta descriptions within 160 chars, cutting at a sentence or word boundary. */
function fitDescription(raw: string): string {
  const d = raw.replace(/\s+/g, ' ').trim();
  if (d.length <= 160) return d;
  const cut = d.slice(0, 157);
  const sentence = cut.lastIndexOf('. ');
  if (sentence > 100) return cut.slice(0, sentence + 1);
  return cut.replace(/\s+\S*$/, '') + '...';
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return tools.map((t) => ({
    category: mapCategoryToPath(t.category),
    toolId: t.id
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const tool = getToolById(resolvedParams.toolId);
  if (!tool) {
    return {
      title: 'Tool Not Found | InfinityKit',
      description: 'The requested utility could not be found.',
      robots: {
        index: false,
        follow: false
      }
    };
  }

  const correctCategory = mapCategoryToPath(tool.category);
  const title = fitTitle(tool.seoTitle || `${tool.name} | Free Online Tool`);
  const description = fitDescription(tool.seoDescription || `${tool.description} Free, private, browser-based tool.`);
  const url = `https://infinitykit.online/${correctCategory}/${tool.id}`;

  return {
    title,
    description,
    alternates: {
      canonical: url
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'InfinityKit',
      images: [
        {
          url: 'https://infinitykit.online/icon-512.png',
          width: 512,
          height: 512,
          alt: `${tool.name} Interface`
        }
      ],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://infinitykit.online/icon-512.png']
    }
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const resolvedParams = await params;
  const tool = getToolById(resolvedParams.toolId);
  
  if (!tool) {
    notFound();
  }

  const correctCategory = mapCategoryToPath(tool.category);
  if (resolvedParams.category !== correctCategory) {
    permanentRedirect(`/${correctCategory}/${tool.id}`);
  }

  // 1. Google SoftwareApplication JSON-LD Schema
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': tool.name,
    'url': `https://infinitykit.online/${correctCategory}/${tool.id}`,
    'operatingSystem': 'All',
    'applicationCategory': 'UtilityApplication',
    'browserRequirements': 'Requires HTML5 compatible browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': tool.description
  };

  // 2. Google BreadcrumbList JSON-LD Schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': 'https://infinitykit.online'
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': categories.find(c => mapCategoryToPath(c.id) === resolvedParams.category || c.id === tool.category)?.name || resolvedParams.category,
        'item': `https://infinitykit.online/${resolvedParams.category}`
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': tool.name,
        'item': `https://infinitykit.online/${resolvedParams.category}/${tool.id}`
      }
    ]
  };

  // 3. Google FAQPage JSON-LD Schema
  const faqSchema = tool.faq && tool.faq.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': tool.faq.map(item => ({
      '@type': 'Question',
      'name': item.question,
      'acceptedAnswer': {
        '@type': 'Answer',
        'text': item.answer
      }
    }))
  } : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <ToolClient toolId={resolvedParams.toolId} />
    </>
  );
}
