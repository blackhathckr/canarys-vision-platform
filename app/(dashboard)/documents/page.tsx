/**
 * Documents Page
 *
 * View and manage documents with Azure Blob Storage integration.
 * Supports filtering by vision and category.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { hasPermission } from '@/lib/auth/permissions';
import { DocumentFilters } from '@/components/documents';
import { DocumentCard } from '@/components/documents/document-card';
import { PageLoader } from '@/components/ui/page-loader';
import { EmptyState } from '@/components/ui/empty-state';
import documentsLottie from '@/assets/lotties/documents.json';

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
        <EmptyState
          lottieData={documentsLottie}
          title="No documents found"
          description={
            params.visionId || params.category || params.search
              ? 'Try adjusting your filters.'
              : 'Upload your first document to get started.'
          }
        />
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
    <PageLoader
      lottieData={documentsLottie}
      text="Loading documents..."
    />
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
