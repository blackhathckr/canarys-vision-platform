/**
 * Gallery Page
 *
 * View and manage images/media with Azure Blob Storage integration.
 * Supports filtering by vision and category.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus, Image as ImageIcon, Loader2, Filter } from 'lucide-react';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { hasPermission } from '@/lib/auth/permissions';
import { GalleryFilters } from '@/components/gallery/gallery-filters';
import { galleryCategoryLabels } from '@/lib/validations/document';

interface GalleryPageProps {
  searchParams: Promise<{
    visionId?: string;
    category?: string;
    search?: string;
  }>;
}

async function getGalleryItems(filters: { visionId?: string; category?: string; search?: string }) {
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

  const [items, visions] = await Promise.all([
    prisma.galleryItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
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

  return { items, visions, session };
}

function GalleryItemCard({ item }: { item: {
  id: string;
  title: string;
  description: string | null;
  azureBlobUrl: string;
  fileSize: number;
  tags: string[];
  category: string | null;
  createdAt: Date;
  vision: { id: string; title: string } | null;
} }) {
  const categoryLabel = item.category ? galleryCategoryLabels[item.category] : null;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
      <div className="aspect-video relative bg-muted">
        <img
          src={item.azureBlobUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {categoryLabel && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-black/60 text-white hover:bg-black/70">
              {categoryLabel}
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold mb-2 truncate">{item.title}</h3>
        {item.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {item.description}
          </p>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.tags.slice(0, 3).map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {item.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{item.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            {new Date(item.createdAt).toLocaleDateString()}
          </div>
          <div>
            {(item.fileSize / 1024 / 1024).toFixed(2)} MB
          </div>
        </div>

        {item.vision && (
          <div className="mt-3 pt-3 border-t text-sm">
            <Link
              href={`/visions/${item.vision.id}`}
              className="text-primary hover:underline"
            >
              {item.vision.title}
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

async function GalleryContent({ searchParams }: GalleryPageProps) {
  const params = await searchParams;
  const { items, visions, session } = await getGalleryItems(params);
  const canCreate = hasPermission(session.user, 'documents', 'create');

  return (
    <div className="space-y-6">
      {/* Filters */}
      <GalleryFilters
        visions={visions}
        currentFilters={{
          visionId: params.visionId,
          category: params.category,
          search: params.search,
        }}
      />

      {/* Gallery Grid */}
      {items.length === 0 ? (
        <Card className="p-12 text-center">
          <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No images found</h3>
          <p className="text-muted-foreground mb-4">
            {params.visionId || params.category || params.search
              ? 'Try adjusting your filters.'
              : 'Upload your first image to get started.'}
          </p>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {items.length} item{items.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <GalleryItemCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function GalleryLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function GalleryPage({ searchParams }: GalleryPageProps) {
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
          <h1 className="text-2xl font-bold tracking-tight">Gallery</h1>
          <p className="text-muted-foreground">
            Manage project images and media organized by vision
          </p>
        </div>
        {canCreate && (
          <Link href="/gallery/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Upload Image
            </Button>
          </Link>
        )}
      </div>

      {/* Gallery Content */}
      <Suspense fallback={<GalleryLoading />}>
        <GalleryContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
