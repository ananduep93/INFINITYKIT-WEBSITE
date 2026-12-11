import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from './supabase';

// ─── Shared security helpers for API routes (server-side only) ────────────────

/**
 * Best-effort client IP. On Vercel the platform sets x-forwarded-for itself,
 * so the first entry is the real client address.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

/**
 * Simple sliding-window rate limiter.
 *
 * NOTE: this lives in server memory, so on Vercel each running instance keeps
 * its own count and the count resets on a cold start. It stops casual abuse but
 * not a determined attacker. For a hard limit, move this to a shared store such
 * as Upstash Redis / Vercel KV.
 */
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  let lastCleanup = Date.now();

  return function check(key: string): { limited: boolean; retryAfterSeconds: number } {
    const now = Date.now();

    // Drop stale keys now and then so the map cannot grow forever.
    if (now - lastCleanup > windowMs) {
      for (const [k, stamps] of hits) {
        if (stamps.every((ts) => now - ts >= windowMs)) hits.delete(k);
      }
      lastCleanup = now;
    }

    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      const retryAfterMs = windowMs - (now - recent[0]);
      return { limited: true, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
    }
    recent.push(now);
    hits.set(key, recent);
    return { limited: false, retryAfterSeconds: 0 };
  };
}

export function tooManyRequests(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: 'Too many requests. Please wait a moment and try again.' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}

/**
 * Rejects a request whose declared body size is over the limit, before the
 * body is read into memory. Returns a response to send, or null if it is fine.
 */
export function rejectIfBodyTooLarge(request: Request, maxBytes: number) {
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared && declared > maxBytes) {
    return NextResponse.json(
      { error: `File is too large. The limit is ${Math.round(maxBytes / (1024 * 1024))} MB.` },
      { status: 413 }
    );
  }
  return null;
}

/**
 * Logs the real error on the server and returns a generic message to the
 * visitor, so stack traces and provider errors never reach the browser.
 */
export function serverError(tag: string, error: unknown, message = 'Something went wrong. Please try again.') {
  console.error(`[${tag}]`, error);
  return NextResponse.json({ error: message }, { status: 500 });
}

/**
 * Returns the signed-in Supabase user's id from the request's
 * "Authorization: Bearer <access token>" header, or null if the visitor is not
 * signed in (or the token is invalid/expired).
 */
export async function getSignedInUserId(request: Request): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const { data, error } = await supabase.auth.getUser(match[1].trim());
    if (error || !data?.user) return null;
    // Guest (anonymous) sessions have a valid token but must not unlock server keys.
    if (data.user.is_anonymous) return null;
    return data.user.id;
  } catch (err) {
    console.warn('[apiSecurity] Could not verify access token:', err);
    return null;
  }
}
