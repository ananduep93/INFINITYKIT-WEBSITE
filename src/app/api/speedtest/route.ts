import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedBytes = Number(searchParams.get('bytes') || 2 * 1024 * 1024);
  const totalBytes = Math.min(Math.max(requestedBytes, 64 * 1024), 5 * 1024 * 1024);

  const chunkSize = 64 * 1024;
  const chunk = new Uint8Array(chunkSize);
  let sent = 0;

  const stream = new ReadableStream({
    pull(controller) {
      if (sent >= totalBytes) {
        controller.close();
        return;
      }
      const remaining = totalBytes - sent;
      const toSend = remaining >= chunkSize ? chunk : chunk.subarray(0, remaining);
      controller.enqueue(toSend);
      sent += toSend.byteLength;
    },
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(totalBytes),
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
