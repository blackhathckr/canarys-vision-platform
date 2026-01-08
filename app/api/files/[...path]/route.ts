/**
 * Files Proxy API
 *
 * Proxies files (documents) from Azure Blob Storage for download.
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
 * GET /api/files/[...path]
 * Proxy files from Azure Blob Storage for download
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

    // Get download query param to force download
    const { searchParams } = new URL(request.url);
    const forceDownload = searchParams.get('download') === 'true';
    const fileName = searchParams.get('filename');

    const containerClient = getContainerClient();
    const blobClient = containerClient.getBlobClient(blobPath);

    // Check if blob exists
    const exists = await blobClient.exists();
    if (!exists) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Download blob
    const downloadResponse = await blobClient.download();

    if (!downloadResponse.readableStreamBody) {
      return NextResponse.json({ error: 'Failed to read file' }, { status: 500 });
    }

    // Get blob properties for content type
    const properties = await blobClient.getProperties();
    const contentType = properties.contentType || 'application/octet-stream';

    // Convert stream to buffer
    const buffer = await streamToBuffer(downloadResponse.readableStreamBody);

    // Build headers
    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Content-Length': buffer.length.toString(),
    };

    // Set content disposition for downloads
    if (forceDownload || contentType.startsWith('application/')) {
      const downloadFileName = fileName || blobPath.split('/').pop() || 'download';
      headers['Content-Disposition'] = `attachment; filename="${encodeURIComponent(downloadFileName)}"`;
    } else {
      headers['Content-Disposition'] = 'inline';
    }

    // Return file with proper headers
    return new NextResponse(buffer, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('Error proxying file:', error);
    return NextResponse.json(
      { error: 'Failed to load file' },
      { status: 500 }
    );
  }
}
