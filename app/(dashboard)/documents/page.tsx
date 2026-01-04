/**
 * Documents Page
 *
 * View and manage documents with Azure Blob Storage integration.
 * Supports filtering by vision and category.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus, FileText, Download, Loader2 } from 'lucide-react';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { hasPermission } from '@/lib/auth/permissions';
import { DocumentFilters } from '@/components/documents';
import { documentCategoryLabels } from '@/lib/validations/document';

interface DocumentsPageProps {
  searchParams: Promise<{
    visionId?: string;
    category?: string;
    search?: string;
  }>;
}

async function getDocuments(filters: { visionId?: string; category?: string; search?: string }) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  // Build where clause
  const where: Record<string, unknown> = {};

  if (filters.visionId) {
    where.visionId = filters.visionId;
  }

  if (filters.category) {
    where.category = filters.category;
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const [documents, visions] = await Promise.all([
    prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        uploadedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        vision: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      take: 50,
    }),
    prisma.vision.findMany({
      select: {
        id: true,
        title: true,
      },
      orderBy: { title: 'asc' },
    }),
  ]);

  return { documents, visions, session };
}

function DocumentCard({ document }: { document: any }) {
  const categoryLabel = document.category
    ? documentCategoryLabels[document.category]
    : 'Other';

  return (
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
        <a
          href={document.azureBlobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-primary hover:underline"
        >
          <Download className="h-4 w-4" />
          Download
        </a>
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
  );
}

async function DocumentsContent({ searchParams }: DocumentsPageProps) {
  const params = await searchParams;
  const { documents, visions } = await getDocuments(params);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <DocumentFilters
        visions={visions}
        currentFilters={{
          visionId: params.visionId,
          category: params.category,
          search: params.search,
        }}
      />

      {/* Documents Grid */}
      {documents.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No documents found</h3>
          <p className="text-muted-foreground mb-4">
            {params.visionId || params.category || params.search
              ? 'Try adjusting your filters.'
              : 'Upload your first document to get started.'}
          </p>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {documents.length} document{documents.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function DocumentsLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function DocumentsPage({ searchParams }: DocumentsPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const canCreate = hasPermission(session.user, 'documents', 'create');

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Documents</h1>
          <p className="text-muted-foreground">
            Manage project documents organized by vision
          </p>
        </div>
        {canCreate && (
          <Link href="/documents/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </Link>
        )}
      </div>

      {/* Documents Content */}
      <Suspense fallback={<DocumentsLoading />}>
        <DocumentsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
