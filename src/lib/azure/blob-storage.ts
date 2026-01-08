/**
 * Azure Blob Storage Client
 *
 * Handles file uploads and downloads to Azure Blob Storage.
 * Provides utilities for managing documents and gallery items.
 */

import { BlobServiceClient, ContainerClient, StorageSharedKeyCredential } from '@azure/storage-blob';

/**
 * Configuration for Azure Blob Storage
 */
const config = {
  accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME || '',
  accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY || '',
  connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING || '',
  containerName: process.env.AZURE_STORAGE_CONTAINER_NAME || 'vision-platform',
};

/**
 * Get Blob Service Client instance
 * Supports both connection string and account name/key authentication
 */
function getBlobServiceClient(): BlobServiceClient {
  // Try using account name and key first (most reliable)
  if (config.accountName && config.accountKey) {
    const sharedKeyCredential = new StorageSharedKeyCredential(
      config.accountName,
      config.accountKey
    );
    return new BlobServiceClient(
      `https://${config.accountName}.blob.core.windows.net`,
      sharedKeyCredential
    );
  }

  // Fallback to connection string if it looks like a proper connection string
  if (config.connectionString && config.connectionString.includes('AccountName=')) {
    return BlobServiceClient.fromConnectionString(config.connectionString);
  }

  // If connection string is a SAS URL, use it directly
  if (config.connectionString && config.connectionString.startsWith('https://')) {
    return new BlobServiceClient(config.connectionString);
  }

  throw new Error('Azure Storage credentials are not properly configured. Please provide either account name/key or a valid connection string.');
}

/**
 * Get Container Client instance
 */
export function getContainerClient(): ContainerClient {
  const blobServiceClient = getBlobServiceClient();
  return blobServiceClient.getContainerClient(config.containerName);
}

/**
 * Initialize container (create if doesn't exist)
 */
export async function initializeContainer(): Promise<void> {
  try {
    const containerClient = getContainerClient();
    await containerClient.createIfNotExists({
      access: 'blob', // Public read access for blobs
    });
    console.log(`Container "${config.containerName}" initialized successfully`);
  } catch (error) {
    console.error('Error initializing Azure Blob container:', error);
    throw error;
  }
}

/**
 * Upload file to Azure Blob Storage
 *
 * @param file - File buffer to upload
 * @param fileName - Name of the file in blob storage
 * @param contentType - MIME type of the file
 * @param folder - Optional folder path (e.g., 'documents', 'gallery')
 * @returns Promise with blob URL
 */
export async function uploadFile(
  file: Buffer,
  fileName: string,
  contentType: string,
  folder?: string
): Promise<string> {
  try {
    const containerClient = getContainerClient();

    // Construct blob name with folder path
    const blobName = folder ? `${folder}/${fileName}` : fileName;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Upload file
    await blockBlobClient.upload(file, file.length, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    });

    return blockBlobClient.url;
  } catch (error) {
    console.error('Error uploading file to Azure Blob Storage:', error);
    throw new Error('Failed to upload file');
  }
}

/**
 * Upload file from stream
 *
 * @param stream - Readable stream
 * @param fileName - Name of the file
 * @param contentType - MIME type
 * @param fileSize - Size of the file in bytes
 * @param folder - Optional folder path
 * @returns Promise with blob URL
 */
export async function uploadFileFromStream(
  stream: NodeJS.ReadableStream,
  fileName: string,
  contentType: string,
  fileSize: number,
  folder?: string
): Promise<string> {
  try {
    const containerClient = getContainerClient();

    const blobName = folder ? `${folder}/${fileName}` : fileName;
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    await blockBlobClient.uploadStream(stream, fileSize, 5, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    });

    return blockBlobClient.url;
  } catch (error) {
    console.error('Error uploading file stream to Azure Blob Storage:', error);
    throw new Error('Failed to upload file stream');
  }
}

/**
 * Delete file from Azure Blob Storage
 *
 * @param blobUrl - Full URL of the blob
 * @returns Promise<boolean> - true if deleted successfully
 */
export async function deleteFile(blobUrl: string): Promise<boolean> {
  try {
    const containerClient = getContainerClient();

    // Extract blob name from URL
    const url = new URL(blobUrl);
    const blobName = url.pathname.split('/').slice(2).join('/'); // Remove container name from path

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.deleteIfExists();

    return true;
  } catch (error) {
    console.error('Error deleting file from Azure Blob Storage:', error);
    return false;
  }
}

/**
 * Get SAS URL for temporary access to a blob
 *
 * @param blobUrl - Full URL of the blob
 * @param expiresInMinutes - Expiration time in minutes (default: 60)
 * @returns Promise with SAS URL
 */
export async function getBlobSasUrl(
  blobUrl: string,
  expiresInMinutes: number = 60
): Promise<string> {
  try {
    const containerClient = getContainerClient();

    const url = new URL(blobUrl);
    const blobName = url.pathname.split('/').slice(2).join('/');

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Note: SAS token generation requires account key
    // This is a simplified version - you may need to implement full SAS token generation
    return blockBlobClient.url;
  } catch (error) {
    console.error('Error generating SAS URL:', error);
    throw new Error('Failed to generate SAS URL');
  }
}

/**
 * List blobs in a folder
 *
 * @param folder - Folder path to list
 * @returns Promise with array of blob names
 */
export async function listBlobs(folder?: string): Promise<string[]> {
  try {
    const containerClient = getContainerClient();
    const blobs: string[] = [];

    const prefix = folder ? `${folder}/` : '';

    for await (const blob of containerClient.listBlobsFlat({ prefix })) {
      blobs.push(blob.name);
    }

    return blobs;
  } catch (error) {
    console.error('Error listing blobs:', error);
    throw new Error('Failed to list blobs');
  }
}

/**
 * Generate unique file name
 *
 * @param originalFileName - Original file name
 * @returns Unique file name with timestamp
 */
export function generateUniqueFileName(originalFileName: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 8);
  const extension = originalFileName.split('.').pop();
  const nameWithoutExtension = originalFileName
    .split('.')
    .slice(0, -1)
    .join('.');

  return `${nameWithoutExtension}-${timestamp}-${randomString}.${extension}`;
}

/**
 * Validate file type
 *
 * @param contentType - MIME type of the file
 * @param allowedTypes - Array of allowed MIME types
 * @returns boolean
 */
export function validateFileType(
  contentType: string,
  allowedTypes: string[]
): boolean {
  return allowedTypes.some((type) => {
    // Support wildcard matching (e.g., 'image/*')
    if (type.endsWith('/*')) {
      const baseType = type.split('/')[0];
      return contentType.startsWith(baseType + '/');
    }
    return contentType === type;
  });
}

/**
 * Validate file size
 *
 * @param fileSize - Size in bytes
 * @param maxSizeInMB - Maximum size in megabytes
 * @returns boolean
 */
export function validateFileSize(
  fileSize: number,
  maxSizeInMB: number
): boolean {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return fileSize <= maxSizeInBytes;
}

/**
 * Allowed file types for documents
 */
export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
];

/**
 * Allowed file types for gallery (images and videos)
 */
export const ALLOWED_GALLERY_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

/**
 * Maximum file sizes (in MB)
 */
export const MAX_DOCUMENT_SIZE_MB = 50;
export const MAX_GALLERY_SIZE_MB = 100;
