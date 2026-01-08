/**
 * Image Proxy API
 *
 * Proxies images from Azure Blob Storage to solve CORS and access issues.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { getContainerClient } from '@/lib/azure/blob-storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Helper to convert stream to buffer
 */
async function streamToBuffer(readableStream: NodeJS.ReadableStream): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    readableStream.on('data', (data) => {
      chunks.push(Buffer.from(data));
    });
    readableStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on('error', reject);
  });
}

/**
 * GET /api/images/[...path]
 * Proxy images from Azure Blob Storage
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { path } = await params;
    const blobPath = path.join('/');

    if (!blobPath) {
      return NextResponse.json({ error: 'Path required' }, { status: 400 });
    }

    const containerClient = getContainerClient();
    const blobClient = containerClient.getBlobClient(blobPath);

    // Check if blob exists
    const exists = await blobClient.exists();
    if (!exists) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    // Download blob
    const downloadResponse = await blobClient.download();

    if (!downloadResponse.readableStreamBody) {
      return NextResponse.json({ error: 'Failed to read image' }, { status: 500 });
    }

    // Get blob properties for content type
    const properties = await blobClient.getProperties();
    const contentType = properties.contentType || 'application/octet-stream';

    // Convert stream to buffer using event-based approach
    const buffer = await streamToBuffer(downloadResponse.readableStreamBody);

    // Return image with proper headers
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Error proxying image:', error);
    return NextResponse.json(
      { error: 'Failed to load image' },
      { status: 500 }
    );
  }
}
