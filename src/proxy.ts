import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { tools, categories, mapCategoryToPath } from './config/tools';

// Legacy tool ID aliases found in old landing pages, llms.txt, and external links
const LEGACY_TOOL_ALIASES: Record<string, string> = {
  'focus-timer': 'timer',
  'focustimer': 'timer',
  'qrcode': 'qrcode-gen',
  'imagecompressor': 'compressimage',
  'esignpdf': 'e-signature',
  'pdfmetadata': 'metadata-stripper',
  'reorderpdf': 'rearrange-pdf',
  'expensetracker': 'expenseadd',
  'noteshredder': 'note-shredder',
  'metadatastripper': 'metadata-stripper',
  'protectpdf': 'protect-pdf',
  'unlockpdf': 'unlock-pdf',
  'blur-background': 'blur-image',
  'code-explainer': 'chatbot',
  'image-generator': 'bg-remover',
  'translator': 'translate-pdf',
  'voice-text': 'texttospeech',
  'bmicalc': 'bmicalculator',
};

// Legacy /folder/* HTML hubs -> canonical Next.js category paths
const LEGACY_FOLDER_TO_PATH: Record<string, string> = {
  'advanced-suite': '/tools',
  'ai-prompts': '/ai-tools',
  'ai-tools': '/ai-tools',
  'convert-from-pdf': '/pdf-tools',
  'convert-to-pdf': '/pdf-tools',
  'daily-essentials': '/utility-tools',
  'data-tools': '/utility-tools',
  'decision-tools': '/utility-tools',
  'expense-tracker': '/expense-tracker',
  'health-utility-hub': '/utility-tools',
  'image': '/image-tools',
  'math-tools': '/student-tools',
  'pdf-management': '/pdf-tools',
  'pdf-toolkit': '/pdf-tools',
  'pdf-tools': '/pdf-tools',
  'planner-tools': '/utility-tools',
  'quick-tools': '/utility-tools',
  'social-tools': '/utility-tools',
  'student-tools': '/student-tools',
  'survey-hub': '/survey-builder',
  'text-tools': '/utility-tools',
  'time-tools': '/utility-tools',
  'utilities': '/utility-tools',
  'web-tools': '/utility-tools',
};

// Legacy category path prefixes -> canonical Next.js category paths
const LEGACY_CATEGORY_PREFIXES: Record<string, string> = {
  utility: 'utility-tools',
  pdf: 'pdf-tools',
  image: 'image-tools',
  ai: 'ai-tools',
  'ai-writing': 'ai-tools',
  'writing-tools': 'ai-tools',
  student: 'student-tools',
  audio: 'audio-tools',
  survey: 'survey-builder',
  expense: 'expense-tracker',
  'developer-tools': 'utility-tools',
  automation: 'utility-tools',
  social: 'utility-tools',
};

function stripHtmlExt(segment: string): string {
  return segment.endsWith('.html') ? segment.slice(0, -5) : segment;
}

function resolveCanonicalToolUrl(rawId: string): string | null {
  const clean = stripHtmlExt(rawId).toLowerCase();
  const resolvedId = LEGACY_TOOL_ALIASES[clean] || clean;
  const tool = tools.find((t) => t.id.toLowerCase() === resolvedId);
  if (!tool) return null;
  return `/${mapCategoryToPath(tool.category)}/${tool.id}`;
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Never interfere with internal Next.js routes, APIs, samples, legacy iframes, or landing pages
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/legacy') ||
    pathname.startsWith('/samples') ||
    pathname.startsWith('/landing') ||
    pathname === '/offline.html'
  ) {
    return NextResponse.next();
  }

  // 1. Signin aliases -> /login
  if (pathname === '/signin' || pathname === '/signin.html') {
    url.pathname = '/login';
    return NextResponse.redirect(url, 301);
  }

  // 2. Deleted video-tools section -> /tools
  if (pathname === '/video-tools' || pathname.startsWith('/video-tools/')) {
    url.pathname = '/tools';
    return NextResponse.redirect(url, 301);
  }

  // 3. Legacy /folder/* HTML hubs -> canonical category hubs in 1 hop
  if (pathname === '/folder' || pathname.startsWith('/folder/')) {
    const slug = stripHtmlExt(pathname.replace(/^\/folder\/?/, '')).toLowerCase();
    url.pathname = LEGACY_FOLDER_TO_PATH[slug] || '/tools';
    return NextResponse.redirect(url, 301);
  }

  // 4. Legacy /tools/[toolId] or /tools/[toolId].html -> single-hop canonical /[category]/[toolId]
  if (pathname.startsWith('/tools/')) {
    const rawToolId = pathname.slice('/tools/'.length);
    const target = resolveCanonicalToolUrl(rawToolId);
    url.pathname = target || '/tools';
    return NextResponse.redirect(url, 301);
  }

  // 5. Legacy /categories/[categoryId] -> canonical /[category]
  if (pathname === '/categories' || pathname.startsWith('/categories/')) {
    const rawCat = stripHtmlExt(pathname.replace(/^\/categories\/?/, '')).toLowerCase();
    const mapped = LEGACY_CATEGORY_PREFIXES[rawCat] || rawCat;
    const validCat = categories.find((c) => c.id === mapped);
    url.pathname = validCat ? `/${mapCategoryToPath(validCat.id)}` : '/tools';
    return NextResponse.redirect(url, 301);
  }

  // 6. Legacy category prefixes (/utility, /pdf, /image, /ai, /ai-writing, /writing-tools, /student, /audio, /survey, /expense, /developer-tools)
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length >= 1) {
    const firstRaw = stripHtmlExt(segments[0]).toLowerCase();
    const mappedCategory = LEGACY_CATEGORY_PREFIXES[firstRaw];
    if (mappedCategory) {
      if (segments.length === 1) {
        url.pathname = `/${mappedCategory}`;
        return NextResponse.redirect(url, 301);
      }
      const target = resolveCanonicalToolUrl(segments[1]);
      url.pathname = target || `/${mappedCategory}`;
      return NextResponse.redirect(url, 301);
    }
  }

  // 7. Canonical category + wrong-category tool, legacy .html, or alias tool ID
  if (segments.length === 2) {
    const [catSeg, toolSeg] = segments;
    const isKnownCat = categories.some((c) => mapCategoryToPath(c.id) === catSeg);
    if (isKnownCat) {
      const target = resolveCanonicalToolUrl(toolSeg);
      if (target && target !== pathname) {
        url.pathname = target;
        return NextResponse.redirect(url, 301);
      }
      if (!target && toolSeg.endsWith('.html')) {
        url.pathname = `/${catSeg}`;
        return NextResponse.redirect(url, 301);
      }
    }
  }

  // 8. Root-level stray .html files (e.g. /bmicalculator.html) -> direct tool or /tools
  if (segments.length === 1 && segments[0].endsWith('.html')) {
    const target = resolveCanonicalToolUrl(segments[0]);
    url.pathname = target || '/tools';
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon-.*\\.png|logo\\.png|manifest\\.json|robots\\.txt|sitemap\\.xml|ads\\.txt|llms\\.txt|samples/|legacy/|api/).*)',
  ],
};
