'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Download, Eye, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { documentCategoryLabels } from '@/lib/validations/document';

interface DocumentCardProps {
  document: {
    id: string;
    title: string;
    description: string | null;
    fileName: string;
    fileSize: number;
    fileType: string;
    azureBlobUrl: string;
    category: string | null;
    tags: string[];
    uploadedBy: {
      id: string;
      firstName: string | null;
      lastName: string | null;
    };
    vision: {
      id: string;
      title: string;
    } | null;
  };
}

/**
 * Convert Azure Blob URL to proxy URL for viewing (inline)
 */
function getProxyViewUrl(azureBlobUrl: string): string {
  try {
    const url = new URL(azureBlobUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const blobPath = pathParts.slice(1).join('/');
    return `/api/files/${blobPath}`;
  } catch {
    return azureBlobUrl;
  }
}

/**
 * Convert Azure Blob URL to proxy URL for downloads
 */
function getProxyDownloadUrl(azureBlobUrl: string, fileName?: string): string {
  try {
    const url = new URL(azureBlobUrl);
    const pathParts = url.pathname.split('/').filter(Boolean);
    const blobPath = pathParts.slice(1).join('/');
    const params = new URLSearchParams();
    params.set('download', 'true');
    if (fileName) {
      params.set('filename', fileName);
    }
    return `/api/files/${blobPath}?${params.toString()}`;
  } catch {
    return azureBlobUrl;
  }
}

/**
 * Check if file type is previewable
 */
function isPreviewable(fileType: string): boolean {
  const previewableTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'text/plain',
    'text/csv',
  ];
  return previewableTypes.includes(fileType);
}

export function DocumentCard({ document }: DocumentCardProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const categoryLabel = document.category
    ? documentCategoryLabels[document.category]
    : 'Other';
  const downloadUrl = getProxyDownloadUrl(document.azureBlobUrl, document.fileName);
  const viewUrl = getProxyViewUrl(document.azureBlobUrl);
  const canPreview = isPreviewable(document.fileType);
  const isImage = document.fileType.startsWith('image/');
  const isPdf = document.fileType === 'application/pdf';

  return (
    <>
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <FileText className="h-6 w-6 text-primary mt-1" />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold mb-1 truncate">
                {document.title}
              </h3>
              {document.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {document.description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline">{categoryLabel}</Badge>
          <Badge variant="secondary">
            {(document.fileSize / 1024 / 1024).toFixed(2)} MB
          </Badge>
          {document.tags?.map((tag: string) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            Uploaded by {document.uploadedBy.firstName} {document.uploadedBy.lastName}
          </div>
          <div className="flex items-center gap-2">
            {canPreview && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-1 text-primary"
              >
                <Eye className="h-4 w-4" />
                View
              </Button>
            )}
            <a
              href={downloadUrl}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <Download className="h-4 w-4" />
              Download
            </a>
          </div>
        </div>

        {document.vision && (
          <div className="mt-3 pt-3 border-t text-sm">
            <span className="text-muted-foreground">Vision: </span>
            <Link
              href={`/visions/${document.vision.id}`}
              className="text-primary hover:underline"
            >
              {document.vision.title}
            </Link>
          </div>
        )}
      </Card>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-5xl w-[95vw] h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="truncate pr-8">{document.title}</DialogTitle>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-auto p-4 bg-muted/30">
            {isImage ? (
              <div className="flex items-center justify-center h-full">
                <img
                  src={viewUrl}
                  alt={document.title}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                />
              </div>
            ) : isPdf ? (
              <iframe
                src={viewUrl}
                className="w-full h-full rounded-lg border"
                title={document.title}
              />
            ) : (
              <iframe
                src={viewUrl}
                className="w-full h-full rounded-lg border bg-white"
                title={document.title}
              />
            )}
          </div>
          <div className="px-6 py-4 border-t flex-shrink-0 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {document.fileName} ({(document.fileSize / 1024 / 1024).toFixed(2)} MB)
            </div>
            <div className="flex items-center gap-2">
              <a href={downloadUrl}>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </a>
              <Button variant="secondary" size="sm" onClick={() => setIsPreviewOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
