/**
 * File Upload API
 *
 * Handles file uploads to Azure Blob Storage.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { uploadFile, generateUniqueFileName, validateFileType, validateFileSize, ALLOWED_DOCUMENT_TYPES, ALLOWED_GALLERY_TYPES, MAX_DOCUMENT_SIZE_MB, MAX_GALLERY_SIZE_MB } from '@/lib/azure/blob-storage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/upload
 * Upload file to Azure Blob Storage
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = (formData.get('folder') as string) || 'documents';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate folder
    if (folder !== 'documents' && folder !== 'gallery') {
      return NextResponse.json(
        { error: 'Invalid folder. Must be "documents" or "gallery"' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = folder === 'documents' ? ALLOWED_DOCUMENT_TYPES : ALLOWED_GALLERY_TYPES;
    if (!validateFileType(file.type, allowedTypes)) {
      return NextResponse.json(
        { error: `File type ${file.type} is not allowed for ${folder}` },
        { status: 400 }
      );
    }

    // Validate file size
    const maxSize = folder === 'documents' ? MAX_DOCUMENT_SIZE_MB : MAX_GALLERY_SIZE_MB;
    if (!validateFileSize(file.size, maxSize)) {
      return NextResponse.json(
        { error: `File size exceeds ${maxSize}MB limit` },
        { status: 400 }
      );
    }

    // Generate unique file name
    const uniqueFileName = generateUniqueFileName(file.name);

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Azure
    const blobUrl = await uploadFile(buffer, uniqueFileName, file.type, folder);

    return NextResponse.json({
      success: true,
      url: blobUrl,
      fileName: uniqueFileName,
      originalName: file.name,
      size: file.size,
      type: file.type,
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
